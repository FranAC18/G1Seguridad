# 05 — Banco de Preguntas para la Defensa en Vivo (C6)

- **Responsable:** Bryan Andrade (C6 — `@papasfritasdev`)
- **Total de preguntas:** **24 preguntas** (supera el mínimo de ≥ 20 exigido por `C6` y Plan §4.6).
- **Propósito (Guía §9):** Preparar a los **10 integrantes** para responder sobre **cualquier control, norma o modificación en vivo**, no solo sobre su propia célula.
- **Uso en Ensayo 2 (`04_ensayo.md`):** Cada integrante responde al menos **5 preguntas al azar** de controles ajenos a su célula.

> **Nota sobre verificación final (`C4`):** Las preguntas reflejan la arquitectura real (`v0.1`), el diagnóstico real (`v0.2-diagnostico`) y el código real implementado en `main` (`C3`). Las cifras finales de repetición de C4 se confirman al cerrar `v0.4-verificacion`.

---

## Bloque A — Controles IAM y trazabilidad normativa (`T1-C01` a `T1-C06`)

### P01. (`T1-C01`) ¿Por qué SHA-1 en `v0.1` era vulnerable y por qué eligieron `bcryptjs` coste 12 en lugar de Argon2id?
- **Respuesta técnica:** En `v0.1`, `INS-01` demostró que las 12 contraseñas estaban guardadas como SHA-1 de 40 caracteres hexadecimales sin sal, vulnerables a tablas arcoíris y fuerza bruta masiva en GPU. En `D-16` se eligió `bcryptjs` coste 12 (`$2b$12$`, 60 caracteres) porque cumple el mínimo de la guía (`Argon2id` o `bcrypt` coste ≥ 12) sin requerir compilación nativa C++ en `node:22-alpine` ni en Windows, garantizando clon limpio reproducible.
- **Código real:** `software/src/auth/password.js:40-77` (commit `9856ba6`, Omar) y `software/src/config/env.js:65` (`Math.max(12, ...)`).
- **Norma y cumplimiento:**
  - **ISO/IEC 27002:2022 §5.17** (*Información de autenticación*): exige proteger la información secreta de autenticación en almacenamiento contra divulgación no autorizada; `bcrypt` con sal aleatoria por contraseña y factor de trabajo 12 impide la recuperación en texto claro.
  - **NIST SP 800-53 Rev. 5 `IA-5(1)`** (*Autenticación basada en contraseña*): requiere almacenar contraseñas solo en forma criptográficamente protegida con sal y función lenta resistente a ataques fuera de línea.
  - **NCI-CGE `410-13` num. 3**: demanda mecanismos seguros de autenticación y resguardo de credenciales.

### P02. (`T1-C01`) ¿Qué ocurre si un usuario legado todavía tiene un hash SHA-1 en la BD y cuál es el límite técnico de `bcrypt`?
- **Respuesta técnica:** `verificarContrasena()` (`software/src/auth/password.js:56-77`) detecta hashes legados de 40 hex, compara con `crypto.timingSafeEqual` y, solo si el login es válido, `auth.routes.js:87-99` hace **rehash transparente** a `$2b$12$` (si la clave falla, no modifica la BD). Además, `bcrypt` trunca entradas mayores a 72 bytes, por eso `validarPoliticaContrasena()` (`password.js:85-111`) exige mínimo 12 bytes y rechaza explícitamente contraseñas > 72 bytes (alineado a NIST SP 800-63B).
- **Norma:** ISO 5.17 / NIST IA-5(1) / NIST SP 800-63B.

### P03. (`T1-C02`) ¿Cómo garantiza el SGA que nadie pueda saltarse el segundo factor TOTP ni reutilizar un código OTP?
- **Respuesta técnica:** Tras validar usuario y contraseña, `/api/auth/login` (`auth.routes.js:108-125`) **no entrega `accessToken`**, sino un `desafioToken` JWT temporal (5 min) con `proposito: 'mfa'` (`totp.js:114-124`). Si un atacante intenta usar ese `desafioToken` como `Bearer` en `/api/notas` o `/api/auth/perfil`, `autenticacion.js` lo rechaza con **HTTP 401**. Al validar el código de 6 dígitos (RFC 6238, 30 s, ventana ±1), `totp.js` verifica y guarda el último `timeStep` consumido (`totp_ultimo_paso`), rechazando cualquier reenvío del mismo código con **HTTP 401** (anti-replay).
- **Código real:** `software/src/auth/totp.js:26-281`, `software/src/routes/totp.routes.js:38-153` (commit `7b86b4b`, Angel Landazuri).
- **Norma y cumplimiento:**
  - **ISO/IEC 27002:2022 §8.5** (*Autenticación segura*): exige autenticación robusta proporcional al riesgo, implementando factores independientes.
  - **NIST SP 800-53 Rev. 5 `IA-2(1)` e `IA-2(2)`** (*Autenticación multifactor*): requiere MFA resistente a reutilización para acceso a cuentas privilegiadas y no privilegiadas.
  - **NCI-CGE `410-13` num. 3**: exige controles reforzados de verificación de identidad.

### P04. (`T1-C02`) ¿Cómo se protege el secreto TOTP en PostgreSQL para que un volcado de BD no permita clonar el autenticador?
- **Respuesta técnica:** El secreto base32 nunca se almacena en texto plano; se cifra con **AES-256-GCM** usando la clave de servidor (`TOTP_ENC_KEY`) y se guarda con prefijo de versión `v1:` en la columna `totp_secreto_cifrado`. Al mostrar el QR de enrolamiento (`totp.routes.js`), solo se entrega durante el flujo inicial controlado y no se expone en consultas posteriores de perfil.
- **Norma:** ISO 8.5 / NIST IA-2(1),(2) / NCI 410-13 num. 3.

### P05. (`T1-C03`) ¿Por qué un JWT *stateless* puro no basta para cumplir `T1-C03` y cómo resolvieron el logout real y la rotación de refresh?
- **Respuesta técnica:** Un JWT *stateless* no puede revocarse antes de vencer: en `v0.1` (`ATA-03`), el access token duraba 86 400 s (24 h) y seguía respondiendo HTTP 200 tras `/logout`. En `CTL-T1-C03` (`412cb0c`, Omar):
  1. El access JWT tiene tope estricto **≤ 15 min** (`env.js:30-46`, cualquier valor > 900 s cae a `15m`) y lleva `jti` y `tipo: 'access'` (`tokens.js:15-32`).
  2. El refresh token es **opaco de 48 bytes aleatorios** (384 bits ≥ 256 bits) y en PostgreSQL (`refresh_tokens`) solo se guarda su **SHA-256** (`tokens.js:34-40`).
  3. En cada `/refresh` (`sesiones.js:181-316`), el token anterior se marca `usado = TRUE` en una transacción y se emite uno nuevo en la misma `familia_id`. Si un atacante reutiliza un refresh ya consumido, el servidor **revoca toda la familia y cierra la sesión**.
  4. `/logout` marca la sesión `activa = FALSE` y revoca los refresh tokens, por lo que `verificarSesionActiva()` rechaza el access de inmediato con **HTTP 401**.
- **Norma y cumplimiento:**
  - **ISO/IEC 27002:2022 §8.5**: controla el ciclo de vida de la autenticación.
  - **NIST SP 800-53 Rev. 5 `AC-12`** (*Terminación de sesión*) y **`SC-23`** (*Autenticidad de la sesión*): exige terminar sesiones tras inactividad/logout y proteger los identificadores contra secuestro y replay.
  - **NCI-CGE `410-13` num. 12**: exige expiración y cierre efectivo de sesiones activas.

### P06. (`T1-C04`) ¿Cómo evita el SGA dos sesiones activas simultáneas incluso si dos peticiones de login llegan al mismo milisegundo?
- **Respuesta técnica:** `crearSesionUnica()` (`software/src/auth/sesiones.js:80-147`, commit `d4eaef8`, Omar) abre una transacción SQL y ejecuta `SELECT id FROM usuarios WHERE id = $1 FOR UPDATE` (línea 101). Ese bloqueo a nivel de fila serializa logins concurrentes (probado con 5 logins paralelos → 1 sesión activa y 4 refresh revocados). Luego revoca toda sesión previa (`activa = FALSE`) y sus refresh tokens antes de insertar la nueva sesión. El token desplazado falla en `autenticacion.js:33-40` con **HTTP 401** (`codigo: "sesion_invalida"`).
- **Norma y cumplimiento:**
  - **ISO/IEC 27002:2022 §5.15** (*Control de acceso*): restringe accesos según política de negocio.
  - **NIST SP 800-53 Rev. 5 `AC-10`** (*Control de sesiones concurrentes*): limita el número máximo de sesiones concurrentes permitidas por cuenta (en nuestro caso, **1**).
  - **NCI-CGE `410-13` num. 2**: exige control sobre cuentas y sesiones simultáneas para asegurar atribución individual.

### P07. (`T1-C05`) ¿Cómo funciona el bloqueo temporal ante fuerza bruta sin permitir enumeración de usuarios ni DoS con fallos TOTP?
- **Respuesta técnica:** `bloqueo.js:14-86` (commit `61c1b3b`, Omar) consulta `intentos_login` en una ventana móvil de **15 minutos** filtrando únicamente por lista blanca de fallos de contraseña (`usuario_no_existe`, `cuenta_inactiva`, `contrasena_invalida`) — los fallos TOTP no contaminan este contador. Al llegar a **5 fallos** por cuenta o por IP, `auth.routes.js:45-56` responde **HTTP 423 Locked** con cabecera `Retry-After` en segundos y un **mensaje genérico** que no distingue si el correo existe o si la cuenta está inactiva. Además, `env.js:67-71` impide desactivar el bloqueo por variable de entorno.
- **Norma y cumplimiento:**
  - **ISO/IEC 27002:2022 §8.5**: exige limitar intentos fallidos consecutivos de autenticación.
  - **NIST SP 800-53 Rev. 5 `AC-7`** (*Intentos de inicio de sesión fallidos*): exige imponer un límite de intentos consecutivos inválidos en un intervalo y bloquear temporalmente la cuenta durante un período definido.
  - **NCI-CGE `410-13` num. 3**: requiere bloqueo ante accesos fallidos reiterados y registro del evento (`BLOQUEO_LOGIN` en `auditoria_iam` sin guardar contraseñas ni correos sensibles).

### P08. (`T1-C06`) ¿Cuál es la diferencia entre RBAC (rol) y autorización por objeto (anti-IDOR/BOLA), y cómo se implementa en el SGA?
- **Respuesta técnica:** RBAC verifica *qué rol* puede invocar un endpoint (ej. `requerirRoles(['administrador'])` en `autorizacion.js:40-55`), pero no basta para evitar IDOR: un `estudiante` autorizado a leer `/api/notas/:id` podría cambiar `:id` por la nota de otro compañero (`ATA-02`, donde 7/7 casos dieron HTTP 200 en `v0.1`). Por eso `autorizacion.js:57-243` (commit `6644403`, Omar) aplica **autorización por objeto**: lee el rol y `usuario.id` **desde la sesión validada en PostgreSQL** (nunca desde `req.body`), consulta el dueño del recurso en BD (`estudiante_id`, `docente_id`) y **deniega por defecto con HTTP 403** (`{"error":"Acceso denegado"}` sin filtrar datos) registrando `ACCESO_DENEGADO` en `auditoria_iam`.
- **Norma y cumplimiento:**
  - **ISO/IEC 27002:2022 §5.15, §5.18 y §8.3**: control de acceso, derechos de acceso y restricción de acceso a la información según necesidad de conocer.
  - **NIST SP 800-53 Rev. 5 `AC-3`** (*Aplicación del acceso*) y **`AC-6`** (*Mínimo privilegio*): hace cumplir autorizaciones aprobadas por objeto y restringe cada sujeto al mínimo necesario.
  - **NCI-CGE `410-13` num. 3-4 y `410-08` num. 5**: exige segregación de funciones, mínimo privilegio y pistas de auditoría ante accesos denegados.

---

## Bloque B — Arquitectura, STRIDE, diagnóstico y herramientas

### P09. ¿Cuáles son las tres fronteras de confianza del SGA y qué riesgos críticos emergieron del modelo STRIDE?
- **Respuesta:** Las 3 fronteras documentadas en `GRUPO_2_DIAGNOSTICO/01_stride.md` son: (1) **Navegador ↔ API Express** (credenciales, tokens y peticiones HTTP), (2) **API ↔ PostgreSQL** (consultas de usuarios, notas, sesiones y hashes), y (3) **Separación entre usuarios/roles** (propiedad de recursos). El riesgo de mayor severidad en `02_matriz_riesgos.csv` fue **`R03` (severidad 20 = 4×5)** por hashes SHA-1 sin sal, seguido de 9 riesgos con severidad 16 (fuerza bruta, sin MFA, tokens tras logout, refresh reutilizable, IDOR en notas/perfiles/listados, cuentas inactivas).

### P10. ¿Por qué el diagnóstico se realizó con scripts PowerShell en lugar de OWASP ZAP o Hydra? ¿Eso invalida las pruebas?
- **Respuesta:** No las invalida y es transparente en el informe (Plan §9 `R-03` autoriza scripts reproducibles cuando las herramientas gráficas no aportan a la lógica de negocio IAM). Los scripts PowerShell en `GRUPO_2_DIAGNOSTICO/scripts/ATA-01..06` automatizan los mismos vectores exactos de la guía (50 intentos de login, 7 casos IDOR, replay post-logout, bypass TOTP, 2 logins concurrentes y stuffing de 12 cuentas), restringen el destino a `127.0.0.1`, generan logs crudos + CSV + métricas reproducibles y permiten que C4 repita **exactamente el mismo comando y payload** sobre `v0.3-endurecimiento`.

### P11. ¿Qué pasó con `ATA-04` (bypass y replay de TOTP) en el diagnóstico inicial `v0.1-repo`?
- **Respuesta:** En `v0.1-repo` no existía ningún mecanismo TOTP, por lo que C2 demostró el primer vector del ataque: acceso completo (HTTP 200) ingresando solo contraseña. El segundo vector (replay de un código OTP ya usado) no podía ejecutarse sobre un código inexistente y se declaró honestamente como parcial en `GRUPO_2_DIAGNOSTICO/06_linea_base_metricas.csv`, verificándose luego en C3 (`npm run iam` 9/9, log `EV-C3-ENDURE-CTL-T1-C02-02_replay_401.log`) y C4 (`ATA-04_bypass_totp.ps1 -CodigoTotp`).

### P12. ¿Por qué `ATA-01` y `ATA-06` tuvieron una corrida previa fallida (HTTP 500) en C2 y cómo se resolvió?
- **Respuesta:** En la primera ejecución de C2, `Get-Content` en PowerShell incluyó metadatos de objeto al serializar el cuerpo JSON, inflando el payload y causando HTTP 500. C2 corrigió el defecto en `GRUPO_2_DIAGNOSTICO/scripts/comun.ps1`, registró el ajuste en `00_GOBIERNO/REGISTRO_IA.md` y repitió los ataques reales contra `127.0.0.1`, obteniendo los resultados válidos de línea base (49×401 + 1×200 en `ATA-01`; 3/12 cuentas comprometidas en `ATA-06`).

### P13. ¿Cómo se protege la API contra asignación masiva (*mass assignment*) de roles al editar un usuario?
- **Respuesta:** En `CTL-T1-C06` (`D-20`), si un usuario no administrador intenta actualizar su perfil (`PUT /api/usuarios/:id`), solo se le permite editar `nombre_completo`; cualquier campo inyectado en el JSON como `rol: "administrador"`, `activo` o `correo` es ignorado/rechazado, y el rol siempre se consulta desde la tabla `usuarios` en PostgreSQL al validar la sesión.

### P14. ¿Qué ocurre en el frontend cuando 4 peticiones simultáneas chocan con un access token vencido?
- **Respuesta:** Para evitar condiciones de carrera con la rotación de un solo uso de `T1-C03` (donde 2 refreshes paralelos dispararían falsa detección de reutilización y revocarían la familia), la UI implementó un mecanismo **single-flight** (`PR #44`, Landa): las 4 peticiones reciben `401`, el cliente dispara **un único `/api/auth/refresh`**, obtiene el nuevo par de tokens y reintenta las 4 peticiones con éxito (`EV-C3-ENDURE-CTL-T1-C03-06_ui_singleflight.log`).

---

## Bloque C — Riesgo residual, límites y decisiones técnicas

### P15. ¿Qué riesgos residuales quedan abiertos después de implementar `T1-C01..C06` y por qué no se corrigieron?
- **Respuesta:** Documentados honestamente en `GRUPO_3_ENDURECIMIENTO/05_handoff_c4.md` §6 (y a completar con `GRUPO_4_VERIFICACION/05_riesgo_residual.md`):
  1. Los tokens se guardan en `localStorage` y no hay `CSP` (corresponden al **Tema 2**; un XSS podría robar tokens).
  2. No hay *rate limiting* global por infraestructura/proxy (corresponde al **Tema 4**).
  3. El enrolamiento TOTP ocurre en el primer login de cuentas sin MFA (se acepta en laboratorio) y depende de la sincronización del reloj del servidor (±1 paso de 30 s).
  4. Por regla `D-05`, no se mezclaron controles de otros temas para no diluir el foco del Tema 1 (IAM).

### P16. Si un atacante logra hacer XSS en el navegador del usuario, ¿qué controles nuestros siguen limitando el daño y cuáles fallan?
- **Respuesta:** Con XSS, el atacante podría leer el token de `localStorage` (riesgo residual Tema 2). Sin embargo, el daño queda acotado: (a) el access token expira en ≤ 15 min (`C03`), (b) si el atacante intenta usar el refresh token y la víctima también lo usa, se detecta la reutilización y se revoca toda la familia (`C03`), (c) un nuevo login legítimo invalida la sesión robada (`C04`), y (d) el atacante nunca puede escalar a recursos de otros usuarios por `C06`.

### P17. ¿Por qué `T1-C05` devuelve HTTP `423 Locked` en lugar de `429 Too Many Requests`?
- **Respuesta:** La decisión `D-19` adopta **HTTP 423 (Locked)** con cabecera estándar `Retry-After` (segundos restantes) porque representa con mayor precisión semántica el bloqueo temporal de un recurso/cuenta por intentos fallidos (`NIST AC-7`), diferenciándolo de un límite genérico de tráfico HTTP (`429`, propio de Tema 4). La interfaz (`software/public/js/app.js:586-596`) lee `Retry-After` y muestra al usuario `Reintenta en N s`.

### P18. ¿Qué pasa si el servidor pierde conexión con PostgreSQL durante una comprobación de autorización o autenticación?
- **Respuesta:** El middleware sigue el principio de **fallar cerrado** (*fail-closed*): al lanzar excepción el pool de `pg`, `autenticacion.js` y `autorizacion.js` no llaman a `next()`, propagan el error al manejador global (HTTP 500/503) y **nunca conceden acceso por defecto**. Asimismo, si falla el registro en `auditoria_iam` al emitir un `403`, `denegar()` captura el error de auditoría y mantiene la respuesta `403 Acceso denegado` (`autorizacion.js:35-37`).

---

## Bloque D — Escenarios de modificación en vivo (Guía §9 — 1,0 punto de la rúbrica)

### P19. *[Modificación en vivo]* El docente pide cambiar el umbral de bloqueo de 5 intentos a **3 intentos**. ¿Basta con editar `.env`?
- **Respuesta práctica:** **NO.** En `software/src/config/env.js:68` está programado `umbral: enteroConMinimo(process.env.BLOQUEO_UMBRAL, 5, 5)`, que fija un mínimo duro de `5` para evitar que una variable mal puesta desactive el bloqueo. Para bajarlo a `3` en vivo hay que:
  1. Cambiar el tercer argumento en `software/src/config/env.js:68` de `5` a `3` (y opcionalmente el default a `3`).
  2. Ajustar `BLOQUEO_UMBRAL=3` en `.env`, reiniciar el servidor y comprobar que el **intento 4** devuelve `HTTP 423` + `Retry-After`.

### P20. *[Modificación en vivo]* El docente pide reducir la vida del `accessToken` a **10 segundos** y demostrar que expira. ¿Dónde se cambia y cómo se prueba?
- **Respuesta práctica:** Como `10s <= 900s` (tope de 15 min), `normalizarAccessTokenTtl()` (`software/src/config/env.js:30-46`) **sí lo permite vía `.env`** sin tocar código: poner `ACCESS_TOKEN_TTL=10s`, reiniciar el servidor, iniciar sesión con TOTP, llamar a `GET /api/auth/perfil` (devuelve `200`), esperar 11 segundos y repetir la llamada (devuelve `401`). *(Si el docente pide subirlo a `30m`, hay que explicar que `env.js:41` lo recorta a `15m` por seguridad y solo subiría modificando el límite `900`.)*

### P21. *[Modificación en vivo]* El docente comenta el middleware `autorizarNota('leer')` en `notas.routes.js` y pide diagnosticar qué falló. ¿Cómo lo detectan?
- **Respuesta práctica:** Al ejecutar `.\GRUPO_2_DIAGNOSTICO\scripts\ATA-02_idor_bola.ps1` (o `cd software && npm run c06`), el caso de lectura de nota ajena (`estudiante1` consultando `/api/notas/2`) pasa de `HTTP 403` a `HTTP 200`, y desaparece el registro `ACCESO_DENEGADO` en `auditoria_iam`. Al inspeccionar `software/src/routes/notas.routes.js` con `git diff`, se identifica la ruta sin el middleware `autorizarNota('leer')` de `software/src/middleware/autorizacion.js`.

### P22. *[Modificación en vivo]* El docente pide aumentar el coste de `bcrypt` de 12 a **13** y verificar el rehash automático. ¿Qué sucede al iniciar sesión?
- **Respuesta práctica:** Cambiar `BCRYPT_COST=13` en `.env` (permitido porque `env.js:65` exige `>= 12`), reiniciar el servidor e iniciar sesión con una cuenta que tenía `$2b$12$`. `necesitaRehash()` (`software/src/auth/password.js:79-83`) detecta `12 < 13`, genera un nuevo hash `$2b$13$` al validar la contraseña correcta y actualiza `usuarios.password_hash` en PostgreSQL; se verifica con `SELECT correo, LEFT(password_hash, 7) FROM usuarios;`.

---

## Bloque E — Ética, gobernanza Git, trazabilidad y política de IA

### P23. ¿Qué marco legal y ético restringe estas pruebas de ataque y cómo se garantiza en el repositorio?
- **Respuesta:** El **COIP art. 234** tipifica como delito el acceso no consentido a sistemas informáticos. Por eso: (1) solo se ataca el SGA propio en `127.0.0.1` (`D-13`), (2) los scripts de C2 rechazan cualquier URL que no sea `127.0.0.1`, (3) las 12 cuentas son ficticias (`@example.test`), (4) los 10 integrantes firmaron la carta de compromiso ético, y (5) el CI `Guardia del Repositorio` bloquea `.env`, llaves privadas y archivos > 5 MB (`R-08`, `R-09`).

### P24. ¿Cómo demuestran en el repositorio que cada control tiene autor real y cómo explican que 4 commits de `main` no muestren el pie `Control/Norma`?
- **Respuesta:** El repositorio mantiene historial lineal con 10 identidades individuales (`git log --format='%an <%ae>' | sort -u`) y cada control entró en su propio PR (`#32`, `#30`, `#43`, `#46`, `#36`, `#48`). En `03_commits.md` y `GRUPO_5_DOCUMENTO/02_trazabilidad.md` se auditaron los 6 SHAs en `main` (`9856ba6`, `7b86b4b`, `412cb0c`, `d4eaef8`, `61c1b3b`, `6644403`) y se dejó constancia transparente de que al usar *Squash merge*, `#30` y `#36` conservaron el pie `Control/Norma/Evidencia/Ataque` en `main`, mientras que en `#32`, `#43`, `#46` y `#48` el pie completo se conserva en los commits de rama (`refs/pull/<n>/head`) y está documentado para verificación del docente.
