================================================================================
PLAN GENERAL DE ENDURECIMIENTO — CÉLULA C3 (GRUPO 3)
Auditoría y endurecimiento IAM del SGA — Tema 1
================================================================================
Archivo      : PlanGeneralGrupo3.txt
Versión      : 1.0
Fecha        : 2026-12-09
Célula       : C3 — GRUPO_3_ENDURECIMIENTO
Integrantes  : Omar  — backend, subdelegado de integraciones
               Landa — frontend, dueña del control CTL-T1-C02
Repositorio  : https://github.com/FranAC18/G1Seguridad.git
Ruta local   : C:\Users\User\Desktop\COMPARTIDA\SEGURIDAD INFORMATICA 2\
               TAREAS\GRUPAL FIN CICLO\G1Seguridad
Base actual  : main = 270b7b2 (2026-12-09); tag v0.1-repo = 2c33c82
Normas       : ISO/IEC 27002:2022 · NIST SP 800-53 Rev. 5 · NCI-CGE grupo 410
Fuentes      : instruccion.txt
               planEjecucionGrupalAuditoriaEndurecimiento.txt (v2.0)
               GRUPO_1_DEFINICION_SOFTWARE/07_mapa_iam.md
               GRUPO_1_DEFINICION_SOFTWARE/matriz_roles.csv
               00_GOBIERNO/REGLAS_INTEGRACION.md
               AGENTS.md · ESTADO_PROYECTO.md
Aprobación   : Omar (C3 / subdelegado) + Landa (C3). El DIR (Franklin) fusiona.
Subplanes    : PlanEndurecimento_Grupo_3_Omar.txt
               PlanEndurecimiento_Grupo_3_Landa.txt

CONTENIDO
  0.  Control del documento
  1.  Resumen ejecutivo
  2.  Estado de entrada verificado
  3.  Objetivo, alcance y límites
  4.  Arquitectura de la solución y decisiones técnicas
  5.  Fases F0 a F6
  6.  Matriz de controles y fichas CTL-T1-C01..C06
  7.  Asignación, RACI y control de las tareas de Landa
  8.  Ramas, commits, PR y orden de fusión
  9.  Pruebas y verificación
  10. Evidencias y documentación de C3
  11. Riesgos y mitigaciones
  12. Gate 3 y handoff a C4
  13. Calendario y compuertas
  14. Anexos


================================================================================
0. CONTROL DEL DOCUMENTO
================================================================================

0.1 Precedencia de fuentes

  instruccion.txt > planEjecucionGrupalAuditoriaEndurecimiento.txt >
  REGLAS_INTEGRACION.md > este plan. Si el docente o el coordinador exigen un
  criterio distinto, se registra en 00_GOBIERNO/DECISIONES.md y se ajusta la
  sección afectada; no se improvisa en el repositorio.

0.2 Convenciones

  C3          célula interna GRUPO_3_ENDURECIMIENTO (Omar y Landa).
  Grupo 3     nombre usado por el equipo para referirse a C3. No confundir con
              "Grupo 1", que es el equipo completo del curso.
  CTL-T1-Cnn  implementación concreta de un control mínimo del Tema 1.
  ATA-nn      ataque del diagnóstico (C2) / verificación (C4).
  INS-01      inspección del hash de contraseña en base de datos.
  EV          evidencia. Formato EV-C3-ENDURE-<ID>-<nn>.<ext>.
  SHA         commit exacto sobre el que se ejecuta una prueba.
  [OBLIG]     tarea mínima; su ausencia bloquea Gate 3.
  [COMPL]     tarea complementaria; no bloquea Gate 3.
  Gate        compuerta con checklist y firma.

0.3 Regla de oro

  Ninguna afirmación del informe se escribe sin evidencia reproducible:
  commit real, archivo:línea real, comando exacto y salida real. Prohibido
  inventar capturas, logs, códigos HTTP, hashes o resultados de ataques.
  Las pruebas se ejecutan solo contra 127.0.0.1 con datos @example.test.
  Todo uso de IA en código o documentación de C3 se registra en
  00_GOBIERNO/REGISTRO_IA.md (PR al DIR); la IA no se usa para fabricar
  capturas, logs, resultados ni commits.

0.4 Ubicación de este plan

  Este archivo vive junto a instruccion.txt y al plan general del curso. Al
  iniciar la fase F0, su contenido operativo se copia a
  GRUPO_3_ENDURECIMIENTO/01_plan_controles.md mediante PR de C3; main no se
  edita directamente (R-02). Los subplanes son de uso personal de Omar y Landa.


================================================================================
1. RESUMEN EJECUTIVO
================================================================================

C3 debe implementar, en el código del SGA, los seis controles mínimos del Tema 1
(IAM) y demostrar que quedan activos por defecto:

  CTL-T1-C01  Hash lento de contraseñas (bcrypt coste 12) + rehash + política.
  CTL-T1-C02  TOTP obligatorio (RFC 6238), enrolamiento QR, anti-replay.
  CTL-T1-C03  Access token <= 15 min + refresh opaco rotativo con detección
              de reutilización y revocación de familia.
  CTL-T1-C04  Sesión única por usuario; el token desplazado recibe 401.
  CTL-T1-C05  Bloqueo temporal tras 5 fallos en 15 min; 423 + Retry-After;
              mensaje genérico sin enumeración de usuarios.
  CTL-T1-C06  RBAC + autorización por objeto; denegar por defecto; 403 sin
              filtrar datos.

Resultado verificable al cerrar Gate 3 (v0.3-endurecimiento):

  1. Los seis controles están implementados y activos, sin flags de "modo
     laboratorio" que los desactiven.
  2. Cada control tiene al menos un commit con autor real, pie CTL y norma,
     un archivo:línea documentado, una prueba y una evidencia.
  3. La regresión funcional pasa: login, CRUD, API y SPA siguen operando.
  4. Un clon limpio levanta, migra, siembra y ejecuta las pruebas en <= 15 min.
  5. La matriz de trazabilidad de C3 enlaza CTL -> SHA -> archivo:línea ->
     ATA/INS -> resultado -> norma.
  6. C4 recibe un paquete de handoff con credenciales ficticias, secretos TOTP
     de laboratorio, comandos y resultados esperados.

No se implementan controles de los Temas 2, 3, 4 o 5 como sustituto de un
mínimo IAM. Las observaciones fuera de alcance se documentan como limitación.


================================================================================
2. ESTADO DE ENTRADA VERIFICADO (2026-12-09)
================================================================================

2.1 Repositorio

  | Elemento                  | Estado verificado                                  |
  |---------------------------|----------------------------------------------------|
  | Clon local                | G1Seguridad, working tree limpio                   |
  | Rama                      | main                                               |
  | HEAD                      | 270b7b2 (docs de C1/C4; sin cambios en software/)  |
  | Tag de línea base         | v0.1-repo = 2c33c82                                |
  | C2 / Gate 2               | Sin entregables en GRUPO_2_DIAGNOSTICO; ABIERTO    |
  | C3                        | Solo README; sin controles ni documentos           |
  | Dependencias del software | dotenv, express, jsonwebtoken, morgan, pg          |
  | Dependencias IAM          | Sin bcrypt/argon2, sin otplib/qrcode               |
  | Esquema BD                | usuarios con columnas TOTP; sesiones con jti,      |
  |                           | familia_id y refresh_hash; no existe tabla         |
  |                           | refresh_tokens                                     |
  | Seed                      | GRUPO_1.../seed.sql inserta SHA-1 sin sal          |
  | Dockerfile                | node:22-alpine (evitar módulos nativos)            |
  | CI                        | Solo valida .env, tamaño, CODEOWNERS y sintaxis;   |
  |                           | no ejecuta smoke ni pruebas IAM                    |

2.2 Entorno de la estación de Omar

  | Herramienta | Versión / estado                                      |
  |-------------|-------------------------------------------------------|
  | Node.js     | v24.22.1                                              |
  | npm         | 11.19.1                                               |
  | Git         | 2.53.0.windows.1                                      |
  | Docker      | 29.4.1 + Compose v5.1.3                               |
  | Python      | 3.11.9                                                |
  | gh CLI      | No instalado; Issues y PR se crean desde la web       |
  | Identidad   | OmarFProg <omar.figueroa@espoch.edu.ec>               |
  | Remoto      | HTTPS; lectura verificada con git ls-remote           |
  | .env        | No existe; iniciar.ps1 lo crea desde .env.example     |

2.3 Bloqueos de entrada y acciones inmediatas

  B-01 [CRÍTICO] Gate 2 (v0.2-diagnostico) no está cerrado. C3 puede desarrollar
       en ramas, pero NO puede fusionar a main hasta que C2 congele v0.2.
       Acción: Omar coordina con Patricio/Miguel y Jefferson; fecha límite
       interna 2026-12-12 12:00. Si no cierra, se escala y se activa el
       calendario comprimido de 13.3.

  B-02 [CRÍTICO] Omar y Landa no están registrados como colaboradores activos:
       IDENTIDADES_GIT.md marca a Omar con "@pendiente" y a Landa con
       "@pendiente"; CODEOWNERS solo incluye @FranAC18 para C3 y software/.
       Sin esto, los PR de C3 no tienen code owner y Omar no puede aprobar.
       Acción F0: aceptar invitación, completar usuario/correo, PR de
       actualización de CODEOWNERS (Franklin) manteniendo idénticos
       .github/CODEOWNERS y 00_GOBIERNO/CODEOWNERS (CI lo exige).

  B-03 [ALTO] C2 aún no produce ATA-01..06 ni INS-01. C3 conoce la línea base
       por 07_mapa_iam.md, pero las fichas CTL deben citar los ATA/INS y, en el
       informe, el "antes" real de C2. Acción: C3 avanza en ramas y deja los
       campos "Antes" para completar con la evidencia de C2 antes de Gate 3.

  B-04 [MEDIO] No hay `gh` CLI. Los issues y PR se crean en la web de GitHub.
       Acción: no instalar herramientas no aprobadas; usar la interfaz web.

  B-05 [MEDIO] Las credenciales del seed son ficticias y algunas tienen menos
       de 12 caracteres (Verano2026!, Campus2026!). No se cambian porque C4
       debe repetir ATA-06 con el mismo payload (D-10). La política de longitud
       se aplica a altas/cambios nuevos y la excepción se documenta.

2.4 Fuera de alcance de C3 (se documenta, no se implementa)

  - Cookie HttpOnly/Secure/SameSite, CSP, SRI, anti-clickjacking, ofuscación:
    Tema 2.
  - CORS, HSTS, validación de esquemas, CSRF, lista blanca de IP: Tema 3.
  - Rate limiting general, JMeter, respaldos, plan de contingencia: Tema 4.
  - Consultas preparadas, cifrado de campos, auditoría encadenada, errores
    internos: Tema 5.
  - El token sigue en localStorage en v0.3; es una debilidad del Tema 2 y se
    declara como riesgo residual en el informe. No se "arregla" en C3.


================================================================================
3. OBJETIVO, ALCANCE Y LÍMITES
================================================================================

3.1 Objetivo

  Implementar y documentar los seis controles mínimos IAM en `software/`, con
  trazabilidad normativa y evidencia reproducible, sin romper la aplicación ni
  invadir directorios de otras células.

3.2 Superficie de cambio autorizada

  C3 puede escribir en:
    software/                         (código del SGA)
    GRUPO_3_ENDURECIMIENTO/           (documentos y evidencias de C3)

  C3 NO escribe en:
    GRUPO_1_DEFINICION_SOFTWARE/      (C1; incluye seed.sql y matriz_roles.csv)
    GRUPO_2_DIAGNOSTICO/              (C2)
    GRUPO_4_VERIFICACION/             (C4)
    GRUPO_5_DOCUMENTO/                (C5)
    GRUPO_6_DIFUSION/                 (C6)
    00_GOBIERNO/                      (DIR/coordinador)
    plantilla/                        (C5)
    evidencias/                       (C4)

  Cambios en `.env.example` (raíz) o en `00_GOBIERNO/` requieren PR aparte con
  aprobación del DIR. Para no bloquear, `config/env.js` define valores por
  defecto seguros y C3 documenta las variables en su propio `config/`.

3.3 Definición de terminado de C3 (DoD)

  Un control está terminado cuando:
    1. Está implementado y activo por defecto.
    2. Tiene commit con autor real y pie Control/Norma/Evidencia/Ataque.
    3. Tiene archivo:línea exacto en 02_controles/CTL-T1-Cnn.md.
    4. Tiene prueba automatizada o procedimiento reproducible que pasa.
    5. Tiene evidencia EV-C3-ENDURE-... enlazada.
    6. Está en 03_commits.md y en matriz_trazabilidad.csv.
    7. No rompe `npm run smoke` ni el arranque desde clon limpio.
    8. Fue revisado por el otro integrante de C3 y aprobado por el DIR.


================================================================================
4. ARQUITECTURA DE LA SOLUCIÓN Y DECISIONES TÉCNICAS
================================================================================

4.1 Decisiones (D-C3)

  | ID      | Decisión                                              | Motivo / tradeoff |
  |---------|-------------------------------------------------------|-------------------|
  | D-C3-01 | Hash con `bcryptjs` (JS puro), coste 12               | Cumple "bcrypt >= 12". Evita módulos nativos en      |
  |         |                                                       | node:22-alpine y en Windows. Limitación: bcrypt      |
  |         |                                                       | trunca a 72 bytes; se valida máximo 72 bytes.        |
  |         |                                                       | Alternativa Argon2id: cambiar Dockerfile a bookworm   |
  |         |                                                       | o usar @node-rs/argon2; requiere decisión del DIR.   |
  | D-C3-02 | Rehash al login y rehash del seed en `db/seed.js`     | INS-01 debe mostrar $2b$12$ sin esperar 12 logins.  |
  |         |                                                       | No se edita seed.sql (C1): se post-procesa en C3.    |
  | D-C3-03 | TOTP obligatorio para todos los usuarios              | "Activo por defecto". Si no hay secreto, el login    |
  |         |                                                       | exige enrolamiento antes de emitir sesión.           |
  | D-C3-04 | Secreto TOTP cifrado AES-256-GCM en BD                | `totp_secreto_cifrado` = v1:iv:tag:ct. Clave        |
  |         |                                                       | TOTP_ENC_KEY o derivación scrypt de JWT_SECRET.      |
  | D-C3-05 | Anti-replay con `totp_ultimo_paso` atómico            | UPDATE condicional; dos usos del mismo paso: uno     |
  |         |                                                       | gana, el otro recibe 401.                            |
  | D-C3-06 | Access token JWT <= 15 min con jti                    | Vida corta; estado de sesión en BD para revocar.     |
  | D-C3-07 | Refresh opaco >= 256 bits (48 bytes base64url)        | No es JWT; se guarda SHA-256, nunca el valor claro.  |
  | D-C3-08 | Tabla `refresh_tokens` + familia en `sesiones`        | Permite rotación de un solo uso y detección de      |
  |         |                                                       | reutilización con revocación de familia.             |
  | D-C3-09 | `sesiones.jti` se actualiza al rotar                  | El access token anterior queda inválido de inmediato.|
  | D-C3-10 | Middleware consulta sesión + usuario en cada request  | Rol y estado `activo` desde BD, no desde el token.   |
  | D-C3-11 | Bloqueo 5 fallos / 15 min -> 423 + Retry-After        | Por cuenta y por IP; mensaje genérico. Los fallos   |
  |         |                                                       | de TOTP no cuentan para el bloqueo de contraseña.    |
  | D-C3-12 | Autorización explícita por endpoint y por objeto      | Denegar por defecto; 403 sin datos; auditoría del    |
  |         |                                                       | intento denegado.                                    |
  | D-C3-13 | Pruebas con `node:test` en `software/tests/iam.test.js`| Sin frameworks nuevos; `npm run iam`.               |
  | D-C3-14 | Orden de fusión C01 -> C05 -> C03 -> C04 -> C02 -> C06| Minimiza conflictos en auth.routes.js y app.js.      |

4.2 Contrato de módulos (interfaz compartida Omar/Landa)

  password.js
    generarHashContrasena(plano)            -> Promise<string>
    verificarContrasena(plano, hash)        -> Promise<boolean>
    necesitaRehash(hash)                    -> boolean
    validarPoliticaContrasena(plano)        -> { ok, motivo }
    HASH_SENUELO                            -> string (hash bcrypt de relleno)

  tokens.js
    emitirAccessToken(usuario, jti)         -> string (JWT HS256, <= 15 min)
    generarRefreshToken()                   -> string (opaco, >= 256 bits)
    hashRefreshToken(token)                 -> string (SHA-256 hex)
    verificarAccessToken(token)             -> payload (lanza si inválido)

  sesiones.js
    revocarSesionesPrevias(usuarioId)       -> Promise<void>
    crearSesion({ usuarioId, jti, familiaId, ip, ua, expiraEn })
                                            -> Promise<number> (sesion_id)
    guardarRefreshToken({ sesionId, familiaId, token, expiraEn })
                                            -> Promise<void>
    verificarSesionActiva(jti, usuarioId)   -> Promise<usuario|null>
    rotarRefresh({ tokenHash, ip, ua })     -> Promise<{ accessToken, refreshToken,
                                                         expiraEn } | { error }>
    revocarPorLogout(jti)                   -> Promise<void>
    revocarFamilia(familiaId)               -> Promise<void>
    contarSesionesActivas(usuarioId)        -> Promise<number>

  bloqueo.js
    verificarBloqueo(correo, ip)            -> Promise<{ bloqueado,
                                                         reintentarEnSegundos }>
    registrarIntentoLogin({ correo, ip, exitoso, motivo }) -> Promise<void>

  totp.js
    generarSecreto()                        -> string base32 (160 bits)
    cifrarSecreto(secreto)                  -> string v1:iv:tag:ct
    descifrarSecreto(texto)                 -> string base32
    construirOtpauthUri(correo, secreto)    -> string otpauth://
    evaluarSegundoFactor(usuario, { codigoTotp, desafioToken, ip })
                                            -> Promise<{ estado, desafioToken?,
                                                         qrDataUrl?, otpauthUri?,
                                                         paso? }>
    verificarYConsumirCodigo(usuario, codigo)
                                            -> Promise<{ ok, paso?, motivo? }>

  autorizacion.js
    requerirRoles(...roles)                 -> middleware 403
    autorizarUsuario(accion)                -> middleware (leer|editar|estado)
    autorizarNota(accion)                   -> middleware (leer|editar|crear)
    autorizarMatricula(accion)              -> middleware (leer|crear|borrar)
    autorizarMateria(accion)                -> middleware (leer|detalle)

4.3 Contrato de respuestas HTTP

  200  login completo: { accessToken, refreshToken, expiraEn, sesionesActivas,
                          usuario: { id, nombreCompleto, correo, rol } }
  200  segundo factor pendiente:
       { mfa_required: true, desafioToken }
  200  enrolamiento pendiente:
       { mfa_enrolamiento_requerido: true, desafioToken, otpauthUri, qrDataUrl }
  400  entrada inválida.
  401  { error: "Credenciales invalidas" } para fallo de contraseña o usuario
       inexistente o cuenta inactiva (no enumerar).
  401  { error: "Sesion invalida o expirada", codigo: "sesion_invalida" }
       para token revocado, expirado o desplazado.
  401  { error: "Sesion invalida o expirada", codigo: "refresh_reutilizado" }
       para refresh ya usado; además revoca la familia.
  403  { error: "Acceso denegado" } sin datos del recurso.
  404  { error: "Recurso no encontrado" } solo si el recurso no existe.
  423  { error: "Cuenta temporalmente bloqueada", reintentarEnSegundos: N }
       + cabecera Retry-After: N.
  Nunca se devuelve password_hash, totp_secreto_cifrado, refreshToken ajeno,
  jti de otro usuario ni detalles internos.

4.4 Cambios de esquema (aditivos e idempotentes)

  En `software/db/schema.sql` agregar, sin tocar columnas existentes:

    CREATE TABLE IF NOT EXISTS refresh_tokens (
        id SERIAL PRIMARY KEY,
        sesion_id INTEGER NOT NULL REFERENCES sesiones(id) ON DELETE CASCADE,
        token_hash CHAR(64) NOT NULL UNIQUE,
        familia_id VARCHAR(64) NOT NULL,  -- igual que sesiones.familia_id
        usado BOOLEAN NOT NULL DEFAULT FALSE,
        reemplazado_por INTEGER,
        creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        expira_en TIMESTAMPTZ NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_refresh_tokens_sesion ON refresh_tokens (sesion_id);
    CREATE INDEX IF NOT EXISTS idx_refresh_tokens_familia ON refresh_tokens (familia_id);

  `seed.sql` hace TRUNCATE ... CASCADE, por lo que refresh_tokens se limpia sin
  editar el archivo de C1. No se agregan columnas destructivas ni se renombran
  las existentes. `migrate.js` ya aplica schema.sql completo en cada arranque.

4.5 Rehash y provisión del seed (sin editar C1)

  `software/db/seed.js` seguirá leyendo el seed.sql de C1 y, después de cargarlo,
  ejecutará dos pasos idempotentes de C3:
    1. rehash de las 12 contraseñas ficticias conocidas a bcrypt coste 12;
    2. provisión TOTP: 11 usuarios con secreto cifrado y totp_habilitado=true;
       estudiante6 (id 12) queda sin TOTP para demostrar el enrolamiento.
  Los mapas de contraseñas y secretos ficticios viven en `software/db/` y se
  documentan en GRUPO_3_ENDURECIMIENTO/config/. Son datos de laboratorio, no
  secretos reales. En producción este archivo y el helper de códigos no deben
  existir.

4.6 Archivos calientes y dueño de conflicto

  | Archivo                                      | Dueño funcional | Nota            |
  |----------------------------------------------|-----------------|-----------------|
  | software/src/routes/auth.routes.js           | Omar            | Landa edita solo el bloque TOTP y el import; |
  |                                              |                 | rebase después de C05 y C04.                |
  | software/src/middleware/autenticacion.js     | Omar            | C03/C04.                                     |
  | software/src/middleware/autorizacion.js      | Omar            | C06.                                         |
  | software/src/auth/tokens.js / sesiones.js    | Omar            | C03/C04.                                     |
  | software/src/auth/password.js / bloqueo.js   | Omar            | C01/C05.                                     |
  | software/src/auth/totp.js                    | Landa           | C02.                                         |
  | software/src/routes/totp.routes.js           | Landa           | Nuevo; se monta en app.js (línea de Omar).   |
  | software/public/js/api.js / app.js / views.js| Landa           | C02/C03/C04/C06 UI.                          |
  | software/public/index.html                   | Landa           | Formulario TOTP, navegación por rol.         |
  | software/db/schema.sql / seed.js             | Omar            | C03/C01/C02; Landa revisa.                   |
  | software/package.json / package-lock.json    | Omar            | Dependencias; una sola actualización.        |


================================================================================
5. FASES F0 A F6
================================================================================

Regla común: cada fase termina con un checkpoint firmado en el issue fijo de C3
y, si aplica, con la rama rebasada sobre main. No se avanza con pendientes
[OBLIG] abiertos.

--------------------------------------------------------------------------------
FASE F0 — Habilitación, gobierno y diseño (D2: 2026-12-09)
--------------------------------------------------------------------------------
Objetivo: dejar a C3 en condiciones de trabajar sin bloqueos administrativos y
con el diseño técnico acordado.

Tareas:
  F0-01 [OBLIG] Omar acepta invitación de GitHub, confirma usuario y correo en
         IDENTIDADES_GIT.md y solicita a Franklin el PR de CODEOWNERS para C3
         (el usuario GitHub que confirme Omar; la identidad Git local es
         OmarFProg) y el usuario de Landa en software/.
  F0-02 [OBLIG] Landa acepta invitación, configura git con su identidad real y
         confirma su usuario. Sin esto no puede firmar commits ni PR.
  F0-03 [OBLIG] Ambos leen: instruccion.txt, plan v2.0, 07_mapa_iam.md,
         matriz_roles.csv, REGLAS_INTEGRACION.md y AGENTS.md.
  F0-04 [OBLIG] Crear los issues de C01, C02, C03, C04, C05 y C06 con la
         plantilla .github/ISSUE_TEMPLATE/tarea_celula.md (web de GitHub).
  F0-05 [OBLIG] Verificar el entorno: `.\iniciar.ps1 -Dev`, `npm ci`,
         `npm run smoke` (7/7) y `npm run reset`; registrar salida como línea
         base de C3 (no sustituye la de C2).
  F0-06 [OBLIG] Revisión de diseño Omar/Landa: aprobar el contrato de 4.2, el
         orden de fusión de 4.1 y la asignación de 6.x. Registrar en el issue.
  F0-07 [OBLIG] Decidir y registrar en DECISIONES.md (vía PR al DIR):
         bcryptjs coste 12, TOTP obligatorio, refresh opaco, 423/429.
  F0-08 [COMPL] Instalar en la estación una app TOTP (Aegis, Google
         Authenticator o similar) y probar el reloj del equipo.
  F0-09 [OBLIG] Crear `GRUPO_3_ENDURECIMIENTO/01_plan_controles.md` (copia
         operativa de este plan) y actualizar el README de C3 en una rama
         c3/omar/docs-plan-controles (se fusiona cuando Gate 2 lo permita).

Salida: issues abiertos, identidades resueltas, entorno verde, diseño aprobado.
Criterio de salida: ningún bloqueo B-01/B-02 sin responsable y fecha; smoke 7/7.

--------------------------------------------------------------------------------
FASE F1 — C01 + C05: núcleo de autenticación (D3: 2026-12-10)
--------------------------------------------------------------------------------
Objetivo: que la contraseña se almacene con hash lento y que el login resista
fuerza bruta sin enumeración.

Tareas:
  F1-01 [OBLIG] Omar: instalar bcryptjs, otplib@13 y qrcode en una sola
         actualización de lockfile; `config/env.js`
         con BCRYPT_COST=12, umbral/ventana/duración de bloqueo.
  F1-02 [OBLIG] Omar: implementar password.js (hash, verify, rehash, política,
         hash señuelo) y pruebas unitarias.
  F1-03 [OBLIG] Omar: implementar rehash del seed en db/seed.js y verificar
         INS-01 con psql: $2b$12$ y largo 60.
  F1-04 [OBLIG] Omar: implementar bloqueo.js (cuenta + IP, ventana, 423,
         Retry-After) y ajustar auth.routes.js: mensaje genérico, registro,
         no revelar usuario inactivo.
  F1-05 [OBLIG] Omar: pruebas de C01/C05; evidencia; commits; PR.
  F1-06 [COMPL] Landa: prueba manual del formulario con mensajes genéricos y
         capturas de UI antes/después; reporta regresiones.

Salida: CTL-T1-C01 y CTL-T1-C05 en ramas, con pruebas y evidencia.
Criterio de salida: 6.º intento -> 423; INS-01 con bcrypt; login válido funciona.

--------------------------------------------------------------------------------
FASE F2 — C03 + C04: ciclo de vida de la sesión (D4: 2026-12-11)
--------------------------------------------------------------------------------
Objetivo: access corto, refresh rotativo con revocación real y sesión única.

Tareas:
  F2-01 [OBLIG] Omar: schema refresh_tokens; tokens.js (access JWT <= 15 min,
         refresh opaco, hash); sesiones.js (crear, verificar, rotar, revocar
         familia, logout).
  F2-02 [OBLIG] Omar: auth.routes.js refresh/logout; middleware autenticacion.js
         con consulta a sesiones + usuario (rol/activo desde BD).
  F2-03 [OBLIG] Omar: sesión única en login; 401 al token desplazado; pruebas
         de expiración, rotación, reutilización, logout y concurrencia.
  F2-04 [OBLIG] Landa: api.js con refresh single-flight, reintento único y
         manejo de 401; app.js logout con refreshToken; mensajes de sesión
         desplazada. Sin tocar el servidor en esta fase.
  F2-05 [OBLIG] Omar/Landa: PRs separados por control; revisión cruzada.
  F2-06 [COMPL] Omar: script de verificación de códigos HTTP y tiempos.

Salida: CTL-T1-C03 y CTL-T1-C04 en ramas, UI tolerante a tokens cortos.
Criterio de salida: access vencido 401; refresh usado dos veces revoca familia;
segundo login invalida el primero; logout invalida access y refresh.

--------------------------------------------------------------------------------
FASE F3 — C02: segundo factor TOTP (D5-D6: 2026-12-12/13)
--------------------------------------------------------------------------------
Objetivo: TOTP obligatorio, enrolamiento con QR y anti-replay.

Tareas:
  F3-01 [OBLIG] Landa: totp.js (secreto 160 bits, cifrado AES-GCM, otpauth URI,
         ventana ±1, anti-replay atómico, verificación de formato).
  F3-02 [OBLIG] Landa: routes/totp.routes.js y bloque TOTP del login; montaje
         en app.js coordinado con Omar.
  F3-03 [OBLIG] Landa: UI de segundo paso y enrolamiento QR en index.html,
         app.js y estilos; accesible, sin CDNs ni estilos inline.
  F3-04 [OBLIG] Omar: revisión de criptografía y de manejo de clave; prueba de
         que el secreto no se devuelve ni se guarda en claro.
  F3-05 [OBLIG] Landa: pruebas C02 (sin código, código válido, replay, ventana,
         enrolamiento) y evidencia; commits; PR.
  F3-06 [COMPL] Ambos: códigos de recuperación hasheados (solo si Gate 3 ya
         está asegurado; no bloquea).

Salida: CTL-T1-C02 en rama y UI; 11 usuarios con TOTP, 1 para enrolamiento.
Criterio de salida: sin código no hay sesión; código reutilizado 401; QR y
secreto cifrado verificados.

--------------------------------------------------------------------------------
FASE F4 — C06: autorización por rol y por objeto (D6: 2026-12-13)
--------------------------------------------------------------------------------
Objetivo: cerrar IDOR/BOLA y aplicar la matriz de roles sin romper la UI.

Tareas:
  F4-01 [OBLIG] Omar: autorizacion.js con requerirRoles real y middlewares de
         propiedad para usuarios, notas, matrículas y materias.
  F4-02 [OBLIG] Omar: aplicar en rutas; filtrar listados por rol; 403 sin datos;
         auditoría de accesos denegados; cubrir GET /api/materias/:id (hallazgo
         adicional: un estudiante no debe ver notas de compañeros).
  F4-03 [OBLIG] Omar: pruebas C06 con estudiante1/2, docente1/2 y admin1;
         matriz endpoint x rol x objeto.
  F4-04 [OBLIG] Landa: ocultar navegación y acciones no permitidas; manejar 403
         sin romper la carga; no implementar autorización solo en cliente.
  F4-05 [OBLIG] Ambos: regresión funcional completa y revisión cruzada.

Salida: CTL-T1-C06 en rama; matriz de permisos documentada.
Criterio de salida: A no lee ni modifica recursos de B (403); admin conserva
acceso; docente solo sus materias; estudiante solo lo propio.

--------------------------------------------------------------------------------
FASE F5 — Integración, regresión y Gate 3 (D7: 2026-12-14)
--------------------------------------------------------------------------------
Objetivo: fusionar en orden, congelar v0.3-endurecimiento y entregar a C4.

Tareas:
  F5-01 [OBLIG] Rebase final de cada rama sobre main; resolver conflictos con
         revisión cruzada; CI en verde.
  F5-02 [OBLIG] Fusión en orden C01 -> C05 -> C03 -> C04 -> C02 -> C06, solo
         por el DIR, squash merge y borrado de rama.
  F5-03 [OBLIG] `npm run reset`, `npm run smoke`, `npm run iam` sobre main;
         clon limpio en carpeta nueva y arranque con `iniciar.ps1`.
  F5-04 [OBLIG] Completar 02_controles/CTL-T1-C01..C06.md, 03_commits.md,
         matriz_trazabilidad.csv, README de C3 y 05_handoff_c4.md.
  F5-05 [OBLIG] Revisar secretos, debug, TODOs, archivos > 5 MB, .env y
         `npm audit --omit=dev`; registrar excepciones.
  F5-06 [OBLIG] Firma de Gate 3: C3 + subdelegado; el DIR crea el tag
         v0.3-endurecimiento y publica release notes.
  F5-07 [COMPL] Grabar video corto de la demo IAM (login TOTP, bloqueo, IDOR,
         replay) para C4/C6; subirlo a Drive, no al repo.

Salida: v0.3-endurecimiento congelado y handoff.
Criterio de salida: checklist de 12 completo; C4 puede repetir ATA-01..06 e
INS-01 con el mismo comando y payload.

--------------------------------------------------------------------------------
FASE F6 — Soporte a C4 y cierre (D8-D9)
--------------------------------------------------------------------------------
Objetivo: resolver dudas de verificación sin cambiar el comportamiento congelado.

Tareas:
  F6-01 [OBLIG] Omar/Landa atienden issues de C4 en <= 24 h.
  F6-02 [OBLIG] Si C4 encuentra una regresión, se corrige en rama nueva y se
         vuelve a congelar v0.3.1; no se reescribe el tag.
  F6-03 [OBLIG] Aportar preguntas y respuestas de defensa a C6.
  F6-04 [COMPL] Revisar que el informe de C5 cite archivo:línea y SHA reales.


================================================================================
6. MATRIZ DE CONTROLES Y FICHAS
================================================================================

6.1 Matriz resumen

  | CTL      | Control                              | Dueño | ATA/INS | Norma base                     |
  |----------|--------------------------------------|-------|---------|--------------------------------|
  | T1-C01   | Hash lento + rehash + política       | Omar  | INS-01, ATA-06 | ISO 5.17 / IA-5(1) / 410-13.3 |
  | T1-C02   | TOTP obligatorio + anti-replay       | Landa | ATA-04  | ISO 8.5 / IA-2(1)(2) / 410-13.3 |
  | T1-C03   | Access corto + refresh rotativo      | Omar  | ATA-03  | ISO 8.5 / AC-12, SC-23 / 410-13.12 |
  | T1-C04   | Sesión única                         | Omar  | ATA-05  | ISO 5.15 / AC-10 / 410-13.2 |
  | T1-C05   | Bloqueo por intentos                 | Omar  | ATA-01, ATA-06 | ISO 8.5 / AC-7 / 410-13.3 |
  | T1-C06   | RBAC + autorización por objeto       | Omar  | ATA-02  | ISO 5.15, 5.18, 8.3 / AC-3, AC-6 |
  |          |                                      |       |         | 410-13.3-4; 410-08.5           |

6.2 Ficha CTL-T1-C01 — Hash lento de contraseñas

  Línea base: software/src/auth/password.js:14-21 (SHA-1 sin sal);
              GRUPO_1.../datos_ficticios/seed.sql:21-33 (40 hex).
  Cambio: bcryptjs coste 12; comparación timing-safe; rehash al login si el hash
          no es bcrypt; hash señuelo para usuarios inexistentes; política de
          longitud 12..72 bytes sin composición forzada.
  Archivos: password.js, config/env.js, db/seed.js (+ nuevo db/credenciales_lab.js),
            package.json/lock.
  Aceptación: SELECT LEFT(password_hash,7) = '$2b$12$' en los 12 usuarios;
              login válido funciona; contraseña incorrecta y usuario inexistente
              devuelven el mismo 401; el seed no queda en SHA-1.
  Prueba: tests/iam.test.js C01 + consulta psql INS-01.
  Evidencia: EV-C3-ENDURE-CTL-T1-C01-01 (consulta), -02 (test), -03 (ficha).
  Commit: feat(c3-omar): migrar almacenamiento de contrasenas a bcrypt coste 12
  Riesgo: coste 12 alarga pruebas; no bajar el coste en producción; documentar
          el límite de 72 bytes de bcrypt.

6.3 Ficha CTL-T1-C02 — TOTP obligatorio

  Línea base: totp.js:13-19 (requiereTotp=false); auth.routes.js:63-72;
              login sin segundo factor.
  Cambio: secreto 160 bits (otplib v13: generateSecret); cifrado AES-256-GCM;
          otpauth URI con generateURI + QR; verify({window:1}) y anti-replay
          atómico con totp_ultimo_paso; TOTP obligatorio; 11 usuarios
          sembrados con TOTP y estudiante6 para enrolamiento; nunca devolver el
          secreto ni el hash.
  Archivos: auth/totp.js, routes/totp.routes.js, routes/auth.routes.js (bloque
            TOTP), app.js (montaje), public/index.html, public/js/app.js,
            public/css/*, db/seed.js (+ db/totp_lab.js).
  Aceptación: solo contraseña -> mfa_required; código válido -> sesión; código
              reutilizado -> 401; usuario sin secreto -> enrolamiento con QR;
              BD muestra secreto cifrado (prefijo v1:), no base32.
  Prueba: C02 en iam.test.js (incluye replay y ventana).
  Evidencia: EV-C3-ENDURE-CTL-T1-C02-01..04 (QR, BD, replay, test).
  Commit: feat(c3-landa): implementar TOTP obligatorio con enrolamiento y anti-replay
  Riesgo: reloj desincronizado; dependencia de otplib/qrcode; enrolamiento en el
          primer login es un punto de confianza; no hay límite específico de
          intentos TOTP (se documenta como límite; rate limiting es Tema 4).

6.4 Ficha CTL-T1-C03 — Tokens y refresh rotativo

  Línea base: tokens.js:18-49 (JWT 24h, refresh JWT reutilizable);
              sesiones.js:34-37 (logout no revoca); auth.routes.js:103-147.
  Cambio: access JWT HS256 <= 15 min con jti; refresh opaco 48 bytes base64url;
          SHA-256 en refresh_tokens; rotación de un solo uso; detección de
          reutilización con revocación de familia; logout revoca sesión y
          refresh; middleware valida sesión activa en BD.
  Archivos: tokens.js, sesiones.js, middleware/autenticacion.js,
            routes/auth.routes.js, db/schema.sql, config/env.js.
  Aceptación: access vencido -> 401; refresh válido -> par nuevo; refresh usado
              dos veces -> 401 y familia revocada; logout -> access y refresh
              401; en BD solo hash SHA-256 del refresh.
  Prueba: C03 en iam.test.js (TTL 1 s en test; rotación; reutilización; logout).
  Evidencia: EV-C3-ENDURE-CTL-T1-C03-01..04.
  Commit: feat(c3-omar): rotar refresh tokens y revocar familia ante reutilizacion
  Riesgo: refresh concurrente legítimo revoca familia; la UI debe hacer
          single-flight; documentar el tradeoff.

6.5 Ficha CTL-T1-C04 — Sesión única

  Línea base: sesiones.js:15-22 (inserta sin revocar); autenticacion.js:12-32
              (no consulta estado).
  Cambio: al completar login, revocar sesiones activas previas del usuario y sus
          refresh; middleware compara jti con sesión activa; token desplazado 401.
  Archivos: sesiones.js, routes/auth.routes.js, middleware/autenticacion.js.
  Aceptación: dos logins -> una sola sesión activa; el primer access 401;
              sesionesActivas = 1; logout deja 0.
  Prueba: C04 en iam.test.js (dos logins con pasos TOTP distintos).
  Evidencia: EV-C3-ENDURE-CTL-T1-C04-01..03.
  Commit: feat(c3-omar): invalidar sesion previa al iniciar una nueva
  Riesgo: la prueba TOTP requiere códigos de pasos distintos; usar TOTP_PERIOD=1
          solo en test o esperar 30 s en la demo.

6.6 Ficha CTL-T1-C05 — Bloqueo temporal

  Línea base: bloqueo.js:15-17 (siempre false); auth.routes.js:30-60 (mensajes
              que enumeran usuarios).
  Cambio: 5 fallos de contraseña en 15 min por cuenta o IP -> 423 + Retry-After
          durante 15 min; mensaje genérico; registrar intento; no contar fallos
          TOTP para el bloqueo de contraseña; auditar el bloqueo.
  Archivos: bloqueo.js, routes/auth.routes.js, config/env.js, auditoria.
  Aceptación: intento 6 -> 423; contraseña correcta durante bloqueo -> 423;
              usuario inexistente se comporta igual; desbloqueo tras la ventana;
              no se revela si el usuario existe.
  Prueba: C05 en iam.test.js (truncar intentos_login; mover timestamps).
  Evidencia: EV-C3-ENDURE-CTL-T1-C05-01..04 (50 intentos, 423, Retry-After,
              desbloqueo).
  Commit: feat(c3-omar): bloquear temporalmente la cuenta tras 5 intentos fallidos
  Riesgo: bloqueo como DoS; contador por cuenta + IP, ventana corta; documentar.

6.7 Ficha CTL-T1-C06 — RBAC y autorización por objeto

  Línea base: autorizacion.js:13-25 (permisivo); notas.routes.js:12-160;
              usuarios.routes.js; matriculas.routes.js; auditoria.routes.js;
              materias.routes.js:33-63.
  Cambio: requerirRoles real; autorización por objeto en lectura y escritura;
          rol desde BD; 403 sin datos; listados filtrados; denegar por defecto;
          auditar accesos denegados; cubrir materias/:id.
  Archivos: middleware/autorizacion.js, middleware/autenticacion.js,
            routes/notas.routes.js, routes/usuarios.routes.js,
            routes/matriculas.routes.js, routes/materias.routes.js,
            routes/auditoria.routes.js.
  Aceptación: estudiante1 no lee ni edita notas de estudiante2 (403); no ve
              perfiles ajenos; no accede a auditoría; docente solo sus materias;
              admin conserva CRUD; el cuerpo no puede imponer rol/propietario.
              Excepción documentada: PATCH /api/usuarios/:id permite al propio
              usuario cambiar solo nombre_completo (Mi perfil); no puede cambiar
              rol, correo, activo ni el nombre de otro. Se registra en la ficha.
  Prueba: C06 en iam.test.js con 5 usuarios; matriz endpoint x rol.
  Evidencia: EV-C3-ENDURE-CTL-T1-C06-01..05.
  Commit: feat(c3-omar): aplicar RBAC y autorizacion por objeto en la API
  Riesgo: romper la UI de estudiante/docente; probar los tres roles y ajustar
          la navegación en la misma fase.

6.8 Trazabilidad normativa (para las fichas y el informe)

  | CTL | ISO/IEC 27002:2022            | NIST SP 800-53 Rev. 5       | NCI CGE        |
  |-----|-------------------------------|-----------------------------|----------------|
  | C01 | 5.17 Información de autenticación | IA-5(1)                 | 410-13 num. 3  |
  | C02 | 8.5 Autenticación segura      | IA-2(1), IA-2(2)            | 410-13 num. 3  |
  | C03 | 8.5 Autenticación segura      | AC-12, SC-23                | 410-13 num. 12 |
  | C04 | 5.15 Control de acceso        | AC-10                       | 410-13 num. 2  |
  | C05 | 8.5 Autenticación segura      | AC-7                        | 410-13 num. 3  |
  | C06 | 5.15, 5.18, 8.3               | AC-3, AC-6                  | 410-13 num. 3-4; 410-08 num. 5 |

  Cada ficha debe explicar con palabras propias por qué la implementación cumple
  el control. Prohibido copiar el texto de la norma sin análisis.


================================================================================
7. ASIGNACIÓN, RACI Y CONTROL DE LAS TAREAS DE LANDA
================================================================================

7.1 RACI de C3

  | Actividad                         | R (hace)      | A (responde) | C (consulta) | I (informado) |
  |-----------------------------------|---------------|--------------|--------------|---------------|
  | Plan de controles y CTL           | Omar          | Omar         | Landa        | DIR           |
  | C01, C03, C04, C05, C06 (servidor) | Omar         | Omar         | Landa        | DIR           |
  | C02 (TOTP servidor + UI)          | Landa         | Landa        | Omar         | DIR           |
  | UI de sesión y permisos           | Landa         | Landa        | Omar         | DIR           |
  | Pruebas automatizadas             | Omar + Landa  | Omar         | —            | DIR           |
  | Evidencias y fichas               | Omar + Landa  | Omar         | —            | C4            |
  | Revisión cruzada de PR            | El otro       | Omar         | DIR          | —             |
  | Fusión y tag                      | DIR (Franklin)| DIR          | Omar         | Todos         |

7.2 Reparto nominal

  Omar:
    - Implementación servidor de C01, C03, C04, C05 y C06.
    - Dependencias, schema, seed seguro, configuración.
    - Revisión de todos los PR de Landa; aprobación como subdelegado.
    - Coordinación con DIR, C2 y C4; Gate 3; handoff.

  Landa:
    - C02: totp.js, routes/totp.routes.js, UI de enrolamiento y verificación.
    - UI de C03/C04: refresh single-flight, 401, logout, sesión desplazada.
    - UI de C06: navegación y acciones por rol, manejo de 403.
    - Pruebas manuales de UI, capturas y evidencias de su parte.
    - Revisión cruzada de los PR de Omar.

7.3 Puntos de control de Landa (CHK-L)

  | ID    | Momento            | Artefacto que entrega Landa            | Criterio de aceptación de Omar |
  |-------|--------------------|----------------------------------------|--------------------------------|
  | CHK-L0| Fin de F0          | Usuario GitHub, identidad git, entorno | Commit de prueba con autor real; app levanta |
  | CHK-L1| Diseño C02         | Contrato de totp.js + flujo UI         | Cubre enrolamiento, replay, ventana, cifrado |
  | CHK-L2| C02 código         | Rama + PR + tests + ficha              | Tests verdes; secreto no se filtra; QR legible |
  | CHK-L3| UI C03/C04         | Rama + PR + evidencia manual           | Refresh single-flight; 401 no entra en loop |
  | CHK-L4| UI C06             | Rama + PR + matriz UI                  | No hay autorización solo en cliente; 403 se maneja |
  | CHK-L5| Pre-Gate 3         | Paquete de evidencias y docs           | Todo enlazado; sin TODOs; capturas con SHA |

  Regla: ningún CHK se cierra por mensaje verbal. Se cierra con enlace al commit,
  al issue o a la evidencia.

7.4 Checklist de revisión de un PR de Landa (Omar)

  [ ] Autor real y correo correctos; commit con pie CTL/Norma/Evidencia/Ataque.
  [ ] Rama c3/landa/...; una tarea = una rama = un PR; sin cambios fuera de
      software/ y GRUPO_3_ENDURECIMIENTO/.
  [ ] El PR describe control, ataque, archivos, antes/después y SHA de prueba.
  [ ] `npm ci` y `npm run smoke` pasan en local; `node --check` sin errores.
  [ ] `npm run iam` pasa (si la rama incluye pruebas).
  [ ] No hay secretos, .env, datos reales, binarios > 5 MB ni TODOs.
  [ ] No se debilita un control para "hacer que la demo funcione".
  [ ] No se implementan controles de Tema 2/3/4/5.
  [ ] Documentación y evidencia actualizadas; archivo:línea real.
  [ ] Rebase sobre main; CI en verde; sin conflictos sin resolver.
  [ ] Aprobación: Omar (subdelegado) + revisión de Landa cuando el PR es de Omar.

7.5 Informe de estado diario (formato obligatorio)

  Comentario en el issue fijo "Seguimiento diario C3", antes de las 21:00:
    Hecho: ...
    Siguiente: ...
    Bloqueo: ... (o "ninguno")
    Evidencia: EV-... / enlace
    SHA: ...
    Riesgo: ...

7.6 Escalamiento

  - Bloqueo > 4 h: se avisa a Omar; se documenta en el issue.
  - Bloqueo > 24 h: se escala a Jefferson (coordinador) y al DIR.
  - Si Landa no está disponible: Omar asume su tarea con handoff escrito; no se
    inventa autoría; el commit lo firma quien lo hizo.
  - Si Omar no está disponible: Landa cubre la revisión; el DIR aprueba.
  - Si Gate 2 no cierra: no se fusiona nada; se mantienen ramas rebasadas y se
    activa el calendario comprimido (13.3).


================================================================================
8. RAMAS, COMMITS, PR Y ORDEN DE FUSIÓN
================================================================================

8.1 Ramas (vida máxima 48 h; rebase diario)

  | CTL | Rama propuesta                                   | Autor  |
  |-----|--------------------------------------------------|--------|
  | C01 | c3/omar/feat-ctl-t1-c01-bcrypt                   | Omar   |
  | C05 | c3/omar/feat-ctl-t1-c05-bloqueo                  | Omar   |
  | C03 | c3/omar/feat-ctl-t1-c03-tokens-refresh           | Omar   |
  | C04 | c3/omar/feat-ctl-t1-c04-sesion-unica             | Omar   |
  | C06 | c3/omar/feat-ctl-t1-c06-autorizacion-objeto      | Omar   |
  | C02 | c3/landa/feat-ctl-t1-c02-totp                    | Landa  |
  | UI3 | c3/landa/feat-ctl-t1-c03-ui-refresh              | Landa  |
  | UI4 | c3/landa/feat-ctl-t1-c04-ui-sesion-unica         | Landa  |
  | UI6 | c3/landa/feat-ctl-t1-c06-ui-permisos             | Landa  |
  | DOC | c3/omar/docs-plan-controles                      | Omar   |

  Las ramas UI3/UI4/UI6 pueden agruparse por fase si el DIR lo autoriza, pero
  nunca mezclan dos controles en un mismo commit.

8.2 Commits

  Formato:
    <tipo>(c3-<nombre>): <descripción imperativa, <= 72 caracteres>

  Pie obligatorio cuando aplica:
    Control: CTL-T1-C<nn>
    Norma: ISO <x> / NIST <x> / NCI <x>
    Evidencia: EV-C3-ENDURE-CTL-T1-C<nn>-<nn>
    Ataque: ATA-<nn> | INS-01
    SHA de referencia: <sha de v0.1-repo o del commit base>

  Reglas:
    - Un commit no mezcla dos controles.
    - No se versiona código comentado, debug, prints temporales ni TODOs.
    - Correcciones hacia adelante (R-15); no se reescribe historia.
    - El commit CTL lo firma el implementador principal del control.

8.3 PR

  Título: [C3] <verbo> <objeto>. Ejemplos:
    [C3] Implementar bloqueo temporal por intentos fallidos
    [C3] Implementar TOTP obligatorio con enrolamiento
    [C3] Aplicar autorización por objeto en la API

  Contenido: plantilla .github/pull_request_template.md completa; issue
  enlazado; control; ataque; archivos; antes/después; norma; SHA; checklist.

8.4 Orden de fusión (cuando Gate 2 esté cerrado)

  1. C01  base del login y del seed seguro.
  2. C05  misma zona de login; depende de C01.
  3. C03  tokens/sesiones; depende de C01/C05.
  4. C04  sesión única; depende de C03.
  5. C02  TOTP; depende de C01/C05/C04; rebase obligatorio sobre C04.
  6. C06  autorización; depende del middleware de C03/C04.
  7. DOC  documentación final y matriz.

  Protocolo de rebase:
    - Antes de pedir revisión: git fetch origin && git rebase origin/main.
    - Después de cada fusión ajena: rebasar la rama propia y volver a correr
      las pruebas.
    - Conflictos en auth.routes.js: conservar ambos cambios; el autor de la
      rama resuelve y el otro revisa. No se borra trabajo ajeno.
    - Si un PR rompe main, el DIR revierte el merge (R-16) y se reabre la rama.

8.5 Prohibiciones

  - Push directo a main (R-02).
  - Force push sobre main o ramas ajenas (R-13).
  - Fusionar sin aprobación del code owner y sin CI en verde.
  - Mezclar células o controles en un PR.
  - Cambiar el tema o agregar controles de otros temas antes de Gate 3.
  - Subir .env, secretos, datos reales, videos o archivos > 5 MB.


================================================================================
9. PRUEBAS Y VERIFICACIÓN
================================================================================

9.1 Pirámide de pruebas de C3

  1. Unitarias: password, tokens, bloqueo, totp, autorización (node:test).
  2. Integración: `software/tests/iam.test.js` contra PostgreSQL real.
  3. Regresión: `software/tests/smoke.test.js` actualizado a MFA y 401.
  4. Manual UI: login TOTP, enrolamiento QR, refresh, logout, roles, 403.
  5. Clon limpio: carpeta nueva + iniciar.ps1 + reset + smoke + iam.

9.2 Comandos

  cd software
  npm ci
  npm run reset          # migra + siembra + rehash + TOTP
  npm run smoke          # regresión funcional
  npm run iam            # pruebas IAM de C3
  node --check src/app.js
  node --check src/server.js
  git diff --check
  npm audit --omit=dev

  Si se usa Docker:
  docker compose up -d --build
  docker exec -it sga_iam_postgres psql -U postgres -d sga_iam_lab

9.3 Variables de prueba (solo en test)

  ACCESS_TOKEN_TTL=1s        para probar expiración sin esperar 15 min.
  TOTP_PERIOD=1                para obtener pasos distintos sin esperar 30 s.
  TOTP_VENTANA=1             ventana estándar.
  BLOQUEO_UMBRAL=5
  BLOQUEO_VENTANA_MIN=15
  BLOQUEO_DURACION_MIN=15
  BCRYPT_COST=12             no reducir en la implementación.

  Las pruebas no deben depender de estas variables para aprobar la seguridad;
  solo aceleran escenarios. La configuración por defecto es la de producción
  de laboratorio.

9.4 Matriz de pruebas (resumen)

  | Caso | Usuario(s)              | Acción / entrada                     | Resultado esperado |
  |------|-------------------------|--------------------------------------|--------------------|
  | C01-1| admin1                  | login correcto + TOTP                | 200; hash $2b$12$ |
  | C01-2| admin1                  | contraseña incorrecta                | 401 genérico       |
  | C01-3| inexistente             | login                               | 401 genérico; sin enumeración |
  | C02-1| estudiante6 (sin TOTP)  | login + enrolamiento QR + código     | 200; totp_habilitado=true |
  | C02-2| admin1                  | login sin código                     | 200 mfa_required   |
  | C02-3| admin1                  | mismo código dos veces               | 401 replay         |
  | C03-1| estudiante3             | access vencido (1 s en test)         | 401                |
  | C03-2| estudiante3             | refresh válido                       | 200 par nuevo      |
  | C03-3| estudiante3             | reutilizar refresh viejo             | 401 + familia revocada |
  | C03-4| estudiante3             | logout y replay de access            | 401                |
  | C04-1| estudiante4             | dos logins con pasos TOTP distintos  | 1 sesión; primer token 401 |
  | C05-1| estudiante5             | 5 fallos + intento 6                 | 423 + Retry-After  |
  | C05-2| estudiante5             | contraseña correcta durante bloqueo  | 423                |
  | C05-3| estudiante5             | ventana vencida                      | login normal       |
  | C06-1| estudiante1             | GET /api/notas/2                     | 403 sin datos      |
  | C06-2| estudiante1             | GET /api/notas/1                     | 200                |
  | C06-3| estudiante1             | PUT /api/notas/2                     | 403                |
  | C06-4| docente1                | GET /api/notas/4 (docente2)          | 403                |
  | C06-5| docente1                | GET /api/notas/2 (propia)            | 200                |
  | C06-6| estudiante1             | GET /api/usuarios/1                  | 403                |
  | C06-7| estudiante1             | GET /api/auditoria                   | 403                |
  | C06-8| estudiante1             | GET /api/materias/2 (no inscrito)    | 403                |
  | C06-8b| estudiante1            | GET /api/materias/1 (inscrito)       | 200; solo sus notas |
  | C06-9| admin1                  | GET /api/auditoria, /api/usuarios    | 200                |

9.5 Aislamiento de pruebas

  - `before`: reset completo (migrate + seed seguro) una sola vez.
  - `beforeEach` de C05: truncar intentos_login para que el contador por IP no
    contamine otros casos.
  - C04 y C02 usan usuarios distintos para no invalidar tokens de C06.
  - C03/C04 usan TOTP_PERIOD=1 y esperan el paso siguiente cuando haga falta.
  - No se ejecutan pruebas en paralelo contra la misma BD.
  - Al terminar: `npm run reset` para dejar la BD limpia para C4.

9.6 Regresión funcional mínima

  - Login con TOTP para admin1 y estudiante1.
  - CRUD de matrículas/notas con admin (smoke actualizado).
  - Listados y detalle de materias, notas, matrículas y usuarios según rol.
  - Logout y refresh desde la UI.
  - Arranque desde clon limpio con Docker y con Node local.

9.7 Criterios de aceptación de pruebas

  - 0 fallos en `npm run smoke` y `npm run iam`.
  - Cada caso de 9.4 tiene evidencia (log o captura) y SHA.
  - Las pruebas no dependen de estado manual previo; `reset` las prepara.
  - Una persona ajena a C3 puede repetirlas con los comandos de 9.2.


================================================================================
10. EVIDENCIAS Y DOCUMENTACIÓN DE C3
================================================================================

10.1 Árbol de entrega

  GRUPO_3_ENDURECIMIENTO/
    README.md                       índice, estado, enlaces
    01_plan_controles.md            este plan, versión operativa
    02_controles/
      CTL-T1-C01.md ... CTL-T1-C06.md
    03_commits.md                   CTL -> SHA -> autor -> PR -> archivo:línea
    04_pruebas/
      EV-C3-ENDURE-...              logs, capturas, salidas psql
      resultados.md                 resumen de ejecución y SHA
    05_handoff_c4.md                credenciales ficticias, secretos TOTP,
                                    comandos y resultados esperados
    config/
      politicas_iam.md              umbrales, TTL, ventana TOTP, coste bcrypt
      matriz_permisos.md            endpoint x rol x objeto
      variables_entorno.md          variables y valores por defecto
      totp_lab.csv                  secretos ficticios para C4/demo
    matriz_trazabilidad.csv         versión de C3

10.2 Contenido mínimo de cada ficha CTL

  1. Identificación: CTL, control, dueño, estado, normas.
  2. Línea base: archivo:línea y comportamiento vulnerable (v0.1).
  3. Cambio: explicación técnica y por qué cumple la norma con palabras propias.
  4. Diff o fragmento de código con archivo:línea final.
  5. Prueba: comando, entrada, salida esperada, evidencia.
  6. Resultado antes/después (se completa con C2/C4).
  7. Commit y PR.
  8. Riesgos y límites del control.

10.3 Nombres de evidencia

  EV-C3-ENDURE-CTL-T1-C01-01_hash_bd.png
  EV-C3-ENDURE-CTL-T1-C02-01_qr_enrolamiento.png
  EV-C3-ENDURE-CTL-T1-C02-02_replay_401.log
  EV-C3-ENDURE-CTL-T1-C03-01_refresh_rotado.log
  EV-C3-ENDURE-CTL-T1-C04-01_sesion_unica.log
  EV-C3-ENDURE-CTL-T1-C05-01_bloqueo_423.png
  EV-C3-ENDURE-CTL-T1-C06-01_idor_403.png

  Reglas: sin espacios, sin tildes, sin "final"; SHA256 en el README de la
  carpeta; videos y archivos > 5 MB van a Drive, no al repo.

10.4 Matriz de trazabilidad (columnas)

  id_control, control, tema, archivo, linea, commit, iso, nist, nci,
  id_ataque, herramienta, resultado_antes, resultado_despues, metrica,
  responsable, evidencia

  C3 llena las filas con datos reales; C4 las valida y C5 las transcribe sin
  reescribir. Si un archivo se mueve, se actualiza la fila; no se deja obsoleta.

10.5 Regla de evidencia

  - Contemporánea: se captura durante la ejecución.
  - Reproducible: comando, payload, usuario, dataset y SHA.
  - Atribuible: autor y fecha.
  - Verificable: otra persona obtiene el mismo resultado.
  - Íntegra: si se reemplaza un archivo, se registra el cambio y su SHA256.


================================================================================
11. RIESGOS Y MITIGACIONES
================================================================================

  | ID       | Riesgo                                             | P | I | Mitigación |
  |----------|----------------------------------------------------|---|---|------------|
  | R-C3-01  | Gate 2 no cierra y bloquea fusiones                | 4 | 5 | Ramas listas y rebasadas; escalar el 2026-12-12; calendario comprimido |
  | R-C3-02  | Conflictos en auth.routes.js / app.js              | 4 | 3 | Orden de fusión C01->C05->C03->C04->C02->C06; rebase diario; revisión cruzada |
  | R-C3-03  | Coste bcrypt 12 alarga pruebas y demo              | 3 | 2 | Medir p95; no bajar el coste; pruebas con TTL/paso cortos, no con coste menor |
  | R-C3-04  | Reloj/TOTP desincronizado en la defensa            | 3 | 3 | NTP; ventana ±1; app TOTP probada; helper de códigos de laboratorio |
  | R-C3-05  | Refresh concurrente revoca la familia              | 3 | 3 | Single-flight en api.js; documentar; probar dos pestañas |
  | R-C3-06  | Bloqueo usado como DoS                             | 3 | 3 | Contador por cuenta + IP; ventana 15 min; mensaje genérico; documentar límite |
  | R-C3-07  | Clave TOTP mal gestionada                          | 2 | 4 | TOTP_ENC_KEY o derivación scrypt; no commitear; rotación documentada |
  | R-C3-08  | Seed seguro rompe la reproducibilidad de C4        | 3 | 4 | Handoff con credenciales/secretos ficticios; mismo reset; documentar |
  | R-C3-09  | Scope creep hacia Tema 2/3/4/5                     | 3 | 3 | Lista de fuera de alcance; rechazo en revisión; registrar como limitación |
  | R-C3-10  | Autorización rompe la UI de estudiante/docente     | 4 | 3 | Probar los tres roles; ocultar acciones; manejar 403; smoke |
  | R-C3-11  | Omar/Landa sin CODEOWNERS ni invitación            | 4 | 4 | F0-01/F0-02; PR de CODEOWNERS con el DIR; verificar CI |
  | R-C3-12  | `npm ci` falla por lockfile desactualizado         | 2 | 3 | Commit de package-lock; CI; npm ci en clon limpio |
  | R-C3-13  | Módulo nativo incompatible con alpine/Windows      | 2 | 4 | bcryptjs/otplib/qrcode puros; evitar argon2 nativo |
  | R-C3-14  | Pruebas contaminadas por el contador de IP         | 3 | 2 | Truncar intentos_login; usuarios distintos por caso |
  | R-C3-15  | Token en localStorage (Tema 2)                     | 5 | 3 | Fuera de alcance; declarar riesgo residual en el informe |
  | R-C3-16  | Fuga de notas de compañeros en materias/:id        | 3 | 4 | Incluir en C06; probar estudiante no inscrito |
  | R-C3-17  | Evidencias insuficientes para el informe           | 3 | 4 | Checklist por CTL; revisión CHK-L5; matriz completa |
  | R-C3-18  | Cambios de esquema no idempotentes                 | 2 | 4 | CREATE TABLE IF NOT EXISTS; probar migrate dos veces |
  | R-C3-19  | Dependencia de una sola persona                    | 3 | 3 | Revisión cruzada; handoff; ambos explican los seis controles |
  | R-C3-20  | Prueba de C04 bloqueada por anti-replay TOTP       | 3 | 2 | TOTP_PERIOD=1 en test o esperar el siguiente paso; documentar |

  Disparadores:
  - Gate 2 > 24 h de retraso: sync con Jefferson y DIR; evaluar plan comprimido.
  - main rota: el DIR revierte; C3 no fusiona hasta restaurar.
  - Se detecta un secreto real o un dato personal: rotar, limpiar, registrar.
  - Un control no pasa su prueba: no se declara cumplido; se corrige o se
    declara el límite con evidencia.


================================================================================
12. GATE 3 Y HANDOFF A C4
================================================================================

12.1 Checklist de Gate 3 (firma C3 + subdelegado; tag del DIR)

  [ ] T1-C01..C06 implementados y activos por defecto.
  [ ] Un commit mínimo por control, autor real, pie CTL y norma.
  [ ] Archivo:línea documentado por control en 02_controles/.
  [ ] Pruebas de cada control y regresión funcional aprobadas.
  [ ] Clon limpio ejecuta tras los cambios (Docker y Node local).
  [ ] Sin secretos, .env, debug, TODOs ni dependencias críticas abiertas.
  [ ] `npm audit --omit=dev` sin altas/críticas sin justificación.
  [ ] Matriz de trazabilidad de C3 completa y coherente con los commits.
  [ ] README de C3 actualizado; 01_plan_controles.md y 03_commits.md listos.
  [ ] 04_pruebas/ con logs/capturas y SHA256.
  [ ] 05_handoff_c4.md con credenciales ficticias, secretos TOTP y comandos.
  [ ] SHA v0.3-endurecimiento congelado y publicado por el DIR.

12.2 Handoff a C4 (contenido mínimo)

  1. Tag y SHA exactos; enlace al release.
  2. Cómo levantar: `iniciar.ps1`, `npm ci`, `npm run reset`.
  3. Usuarios de prueba y contraseñas ficticias (las del README, sin cambios).
  4. Secretos TOTP de laboratorio y helper para generar códigos.
  5. Comandos de los seis controles y resultados esperados.
  6. Tabla ATA/INS -> control -> resultado esperado después.
  7. Riesgos residuales y límites conocidos (localStorage, sin CSP, etc.).
  8. Contacto y SLA de soporte (Omar/Landa, <= 24 h).

12.3 Resultado esperado para C4 (antes/después)

  | ATA/INS | Antes v0.1                              | Después v0.3 |
  |---------|------------------------------------------|--------------|
  | ATA-01  | 50/50 HTTP 200; sin bloqueo              | 423 desde el intento 6; Retry-After |
  | ATA-02  | 200 con datos de otro usuario            | 403 sin datos |
  | ATA-03  | Token válido tras logout; refresh reutilizable | 401; refresh revocado; familia invalidada |
  | ATA-04  | Sesión solo con contraseña; OTP reutilizable | mfa_required; replay 401 |
  | ATA-05  | 2 sesiones activas                       | 1 activa; la primera 401 |
  | ATA-06  | Varias cuentas con Verano2026! comprometidas | Bloqueo + TOTP impiden acceso |
  | INS-01  | SHA-1 40 hex                             | $2b$12$; sin texto claro |


================================================================================
13. CALENDARIO Y COMPUERTAS
================================================================================

13.1 Supuestos

  - D0 = 2026-12-07 (fecha del plan v2.0); hoy 2026-12-09 = D2.
  - Gate 2 nominal: D5 = 2026-12-12; Gate 3 nominal: D7 = 2026-12-14.
  - Si el aula virtual fija otra fecha, Jefferson ajusta el calendario; no se
    recortan controles mínimos ni verificación.
  - C3 puede desarrollar en ramas desde hoy; no fusiona hasta Gate 2.

13.2 Calendario nominal

  | Fecha       | Fase | Entregable / hito                              |
  |-------------|------|------------------------------------------------|
  | 2026-12-09  | F0   | Identidades, issues, entorno, diseño aprobado  |
  | 2026-12-10  | F1   | C01 + C05 en ramas, pruebas y evidencias       |
  | 2026-12-11  | F2   | C03 + C04 en ramas; UI de sesión               |
  | 2026-12-12  | F3   | C02 TOTP en rama; Gate 2 (C2)                  |
  | 2026-12-13  | F4   | C06 autorización; regresión; rebases          |
  | 2026-12-14  | F5   | Fusión ordenada, Gate 3, tag v0.3, handoff     |
  | 2026-12-15+ | F6   | Soporte a C4; correcciones v0.3.1 si aplica    |

13.3 Calendario comprimido (si Gate 2 no cierra el 2026-12-12 12:00)

  - Día 0: F0 + F1 en paralelo (C01/C05); Landa prepara totp.js aislado.
  - Día 1: C03/C04; Landa UI de sesión; C02 servidor.
  - Día 2: C02 UI + C06; pruebas; rebases.
  - Día 3: fusión, Gate 3, tag; handoff.
  - Se recortan tareas [COMPL] y videos; no se recortan controles, pruebas,
    evidencias ni matriz.

13.4 Compuertas internas de C3

  | Compuerta | Criterio                                              | Firma |
  |-----------|-------------------------------------------------------|-------|
  | G-C3-0    | Identidades, issues, entorno y diseño                 | Omar + Landa |
  | G-C3-1    | C01/C05 con pruebas verdes                            | Omar + Landa |
  | G-C3-2    | C03/C04 con pruebas verdes y UI tolerante             | Omar + Landa |
  | G-C3-3    | C02 con TOTP y anti-replay probados                   | Omar + Landa |
  | G-C3-4    | C06 con matriz de permisos y pruebas por rol          | Omar + Landa |
  | G-C3-5    | Regresión + clon limpio + documentación               | Omar + Landa + DIR |


================================================================================
14. ANEXOS
================================================================================

A.1 Línea base exacta (v0.1-repo) para citar en las fichas

  C01  software/src/auth/password.js:14-21
       GRUPO_1_DEFINICION_SOFTWARE/datos_ficticios/seed.sql:21-33
  C02  software/src/auth/totp.js:13-19
       software/src/routes/auth.routes.js:63-72
  C03  software/src/auth/tokens.js:18-49
       software/src/auth/sesiones.js:34-37
       software/src/middleware/autenticacion.js:12-32
       software/src/routes/auth.routes.js:103-147
  C04  software/src/auth/sesiones.js:15-22
       software/src/middleware/autenticacion.js:12-32
  C05  software/src/auth/bloqueo.js:15-17
       software/src/routes/auth.routes.js:30-60
  C06  software/src/middleware/autorizacion.js:13-25
       software/src/routes/notas.routes.js:12-160
       software/src/routes/usuarios.routes.js:12-98
       software/src/routes/matriculas.routes.js:12-96
       software/src/routes/materias.routes.js:33-63
       software/src/routes/auditoria.routes.js:12-24
  Esquema  software/db/schema.sql:6-17 (usuarios), 50-62 (sesiones)
  Seed     software/db/seed.js:7-15; software/db/seed-if-empty.js:7-12
  UI       software/public/js/api.js:1-46; app.js:464-492; 557-570;
           index.html:97-114

  Nota: las líneas pueden desplazarse después de las ediciones; cada ficha debe
  actualizar el archivo:línea final y la matriz debe apuntar al valor vigente.

A.2 Comandos de referencia

  # Clonar y entrar
  git clone https://github.com/FranAC18/G1Seguridad.git
  cd G1Seguridad

  # Identidad (solo si no está configurada)
  git config --global user.name "Omar Figueroa"
  git config --global user.email "omar.figueroa@espoch.edu.ec"

  # Rama
  git switch main
  git pull --rebase
  git switch -c c3/omar/feat-ctl-t1-c01-bcrypt

  # Entorno de desarrollo
  .\iniciar.ps1 -Dev
  cd software
  npm ci
  npm run reset
  npm run smoke

  # Pruebas IAM
  npm run iam

  # Commit con pie
  git add software/src/auth/password.js
  git commit -m "feat(c3-omar): migrar contrasenas a bcrypt coste 12" `
              -m "Control: CTL-T1-C01" `
              -m "Norma: ISO 5.17 / NIST IA-5(1) / NCI 410-13 num. 3" `
              -m "Evidencia: EV-C3-ENDURE-CTL-T1-C01-01" `
              -m "Ataque: INS-01"

  # Push y PR (web de GitHub; gh no está instalado)
  git push -u origin c3/omar/feat-ctl-t1-c01-bcrypt

  # Verificaciones
  git log --format='%an <%ae>' | sort -u
  git diff --check
  git status

A.3 Variables de entorno nuevas (documentar en config/, no en .env real)

  BCRYPT_COST=12
  ACCESS_TOKEN_TTL=15m
  REFRESH_TOKEN_TTL_DIAS=7
  BLOQUEO_UMBRAL=5
  BLOQUEO_VENTANA_MIN=15
  BLOQUEO_DURACION_MIN=15
  TOTP_ISSUER=SGA-IAM-Lab
  TOTP_VENTANA=1
  TOTP_PERIOD=30
  TOTP_ENC_KEY=<32 bytes base64; opcional, si falta se deriva de JWT_SECRET>

  Valores por defecto en software/src/config/env.js para no romper iniciar.ps1.
  Si se agregan a .env.example, hacerlo en PR separado con el DIR.

A.4 Matriz de aceptación rápida (para C4)

  | Control | Prueba mínima |
  |---------|---------------|
  | C01     | SELECT: $2b$12$; login válido funciona; sin texto claro |
  | C02     | Sin OTP no hay sesión; OTP reutilizado 401; secreto cifrado |
  | C03     | Access vencido 401; refresh usado dos veces revoca familia |
  | C04     | Dos logins: el primero 401; una sesión activa |
  | C05     | Intento 6 -> 423; Retry-After; desbloqueo tras ventana |
  | C06     | A sobre recurso de B -> 403; admin según matriz |

A.5 Preguntas de defensa (mínimas)

  1. ¿Por qué bcryptjs y no Argon2id? (restricción alpine/Windows; bcrypt >= 12;
     límite de 72 bytes; Argon2id como alternativa documentada).
  2. ¿Cómo se detecta la reutilización de un refresh token y qué se revoca?
  3. ¿Por qué el refresh es opaco y no un JWT?
  4. ¿Cómo se evita que dos pestañas revoquen la familia? (single-flight).
  5. ¿Cómo funciona el anti-replay de TOTP y qué pasa con el reloj?
  6. ¿Dónde se guarda el secreto TOTP y cómo se cifra?
  7. ¿Por qué 423 y no 429? ¿Qué cabecera se envía?
  8. ¿Cómo se evita la enumeración de usuarios?
  9. ¿Cómo se aplica la autorización por objeto en notas, matrículas, usuarios
     y materias?
  10. ¿Qué sigue siendo vulnerable después de C3? (localStorage/XSS, CSP,
      CORS, rate limiting general, etc.).

A.6 Enlaces internos

  - 07_mapa_iam.md
  - matriz_roles.csv
  - REGLAS_INTEGRACION.md
  - AGENTS.md
  - ESTADO_PROYECTO.md
  - .github/pull_request_template.md
  - .github/ISSUE_TEMPLATE/tarea_celula.md

================================================================================
FIN DEL PLAN GENERAL DE C3
================================================================================
