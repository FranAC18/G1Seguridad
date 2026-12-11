# CTL-T1-C05 — Bloqueo temporal por intentos fallidos

- **Célula:** C3 — endurecimiento IAM (Tema 1)
- **Dueño:** Omar (backend)
- **Revisora:** Landa (UI y contrato 401/423)
- **Rama:** `c3/omar/feat-ctl-t1-c05-bloqueo`
- **Commit de código:** `0852e9fdc9ce1c1962f63d598cf2d1a097cdf263` (merge de `main 7b86b4b`, con C02)
- **Commits C05:** `7f1b1c9` (servidor), `7e16371` (UI, autoría Landa, squash de #34) y `0852e9f` (merge de C02; commits posteriores solo documentación)
- **Base:** `main 7b86b4b` (incluye C01, C2 y C02)
- **Norma:** ISO/IEC 27002:2022 8.5 · NIST SP 800-53 Rev. 5 AC-7 ·
  NCI-CGE 410-13 num. 3
- **Ataques:** ATA-01 (fuerza bruta) y ATA-06 (credential stuffing)

## 1. Línea base

### Código v0.1

- `software/src/auth/bloqueo.js:15-17`: `verificarBloqueo()` devolvía siempre
  `{ bloqueado: false, reintentarEnSegundos: 0 }`.
- `software/src/routes/auth.routes.js:50-64`: mensajes distintos
  `Usuario no encontrado`, `Cuenta inactiva` (403) y `Contrasena incorrecta`;
  la cuenta inactiva no registraba el intento.
- El login llamaba al bloqueo pero no enviaba `Retry-After`.

### Evidencia C2 (diagnóstico)

Fuente: PR #33, fusionado en `main 5d7c3ab`.

- ATA-01: 50 intentos, **0 respuestas 423/429**; 49×401 y 1×200 con la
  contraseña válida en la posición 50; 2062.4 intentos/minuto.
  Enumeración confirmada: `Usuario no encontrado` frente a
  `Contrasena incorrecta`.
  Evidencia: `GRUPO_2_DIAGNOSTICO/04_ataques/ATA-01_fuerza_bruta/raw/`
  (`EV-C2-DIAG-ATA-01-ANTES-02_powershell.log`,
  `...-03_peticiones.csv`, `...-05_metricas.csv`).
- ATA-06: 3 de 12 cuentas comprometidas con la contraseña compartida
  (docente3, estudiante2, estudiante3); 3×200 y 9×401.
  Evidencia: `GRUPO_2_DIAGNOSTICO/04_ataques/ATA-06_credenciales/raw/`.
- INS-01: 12 hashes de 40 caracteres hexadecimales; el código revisado usa
  SHA-1 sin sal. Evidencia: `GRUPO_2_DIAGNOSTICO/07_inspeccion_bd.md` y
  `evidencias/EV-C2-INS-0*.png`.

## 2. Cambio implementado

### Configuración

`software/src/config/env.js:20-26` normaliza enteros y
`software/src/config/env.js:43-48` define:

| Variable | Default | Mínimo |
|---|---:|---:|
| `BLOQUEO_UMBRAL` | 5 | 5 |
| `BLOQUEO_VENTANA_MIN` | 15 | 1 |
| `BLOQUEO_DURACION_MIN` | 15 | 1 |

Un valor ausente usa el default; `0`, negativo o texto se acota al mínimo.
Ninguna variable desactiva el control.

### Núcleo

`software/src/auth/bloqueo.js`:

- `:14-18` lista blanca de motivos de contraseña:
  `usuario_no_existe`, `cuenta_inactiva`, `contrasena_invalida`.
- `:20-45` consulta única con CTE `fallos` y `grupos`:
  - ventana `NOW() - ventanaMin`;
  - cuenta por `correo` y por `ip_origen`;
  - `CEIL(EXTRACT(EPOCH ...))` para los segundos restantes;
  - si ambos grupos superan el umbral, se toma el mayor tiempo restante.
- `:51-53` normaliza IPv4 mapeada (`::ffff:x.x.x.x`).
- `:55-78` devuelve `{ bloqueado, reintentarEnSegundos }`; si la ventana
  venció, no bloquea.
- `:80-86` registra el intento con correo e IP normalizados.

### Login

`software/src/routes/auth.routes.js`:

- `:22-32` auditoría `BLOQUEO_LOGIN`; un fallo de auditoría no convierte el
  423 en 500.
- `:45-56` evalúa el bloqueo antes de buscar al usuario; responde
  `423` + `Retry-After` y no inserta un intento nuevo.
- `:66-72` usuario inexistente: verifica contra `HASH_SENUELO` para igualar
  el coste y responde `401 { "error": "Credenciales invalidas" }`.
- `:74-78` cuenta inactiva: registra `cuenta_inactiva` y responde el mismo
  401 (antes 403 y sin registro).
- `:80-84` contraseña incorrecta: mismo 401 genérico.
- El rehash de C01 se conserva después de validar la contraseña.

### Pruebas

`software/tests/c05.test.js` (nuevo, `npm run c05`):

- configuración: defaults 5/15/15, valores válidos y mínimos 5/1/1;
- matriz V2: 4/5 fallos, bloqueo por correo, por IP, `totp_invalido`,
  motivo desconocido, ventana vencida, login exitoso que no borra historial,
  normalización de correo e IPv4 mapeada;
- HTTP: 401 idéntico en tres casos, 423 + `Retry-After`, intento bloqueado
  que no se inserta ni extiende, desbloqueo tras ventana y 50 intentos.

`software/tests/smoke.test.js:176-177` actualiza el contrato de cuenta
inactiva de 403 a 401 genérico.

## 3. Contrato HTTP

- Credenciales inválidas: `401 { "error": "Credenciales invalidas" }` para
  correo inexistente, cuenta inactiva y contraseña incorrecta.
- Bloqueo: `423`, `Retry-After: <segundos>` y
  `{ "error": "Cuenta temporalmente bloqueada", "reintentarEnSegundos": <segundos> }`.
- Una contraseña correcta durante el bloqueo recibe 423 y no emite tokens.
- Un intento bloqueado no se registra ni extiende la ventana.
- Tras 15 minutos desde el último fallo, el login se evalúa normalmente.
- No se usa 429; se reserva para un rate limit general del Tema 4.

## 4. Resultados

Commit probado: `0852e9f`, árbol limpio, Node v24.22.1, PostgreSQL 16.

| Prueba | Comando | Resultado |
|---|---|---|
| Suite C05 | `npm run c05` | **16/16 pass, 0 fail** |
| Regresión C01 | `npm run c01` | **8/8 pass, 0 fail** |
| Regresión C02 | `npm run iam` | **9/9 pass, 0 fail** |
| Smoke | `npm run smoke` | **7/7 pass, 0 fail** |
| Sintaxis | `npm run check` | exit 0 |
| 50 intentos | cliente HTTP local | 1-5 → 401; 6-50 → 423; `Retry-After` 899-900 |
| Filas tras bloqueo | `intentos_login` | 5 (el intento bloqueado no se inserta) |
| Auditoría | `auditoria_iam` | `BLOQUEO_LOGIN`, `denegado`, detalle sin correo ni clave |

## 5. Evidencias

- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C05-01_tests.log`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C05-02_http_423.log`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C05-03_smoke.log`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C05-04_50_intentos.log`
- `04_pruebas/capturas/EV-C3-ENDURE-CTL-T1-C05-UI-06_estudiante1_423.png`
- `04_pruebas/capturas/EV-C3-ENDURE-CTL-T1-C05-UI-07_inexistente_423.png`
- `04_pruebas/capturas/EV-C3-ENDURE-CTL-T1-C05-UI-08_inactiva_401.png`
- `04_pruebas/capturas/EV-C3-ENDURE-CTL-T1-C05-UI-10_fix_423_con_segundos.png`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C05-UI-09_http_423_retry_after.log`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C05-UI-11_final_423_retry_after.log`
- `04_pruebas/raw/EV-C3-ENDURE-CTL-T1-C05-UI-README.md` (SHA256 6/6 OK)

SHA256 en `04_pruebas/resultados.md`.

## 6. Riesgos y límites

- **R-C05-01 — DoS por bloqueo de cuenta.** Cinco fallos bloquean la cuenta
  durante 15 minutos. Un atacante puede provocarlo conociendo el correo. Es
  el comportamiento AC-7 acordado; se documenta como límite.
- **R-C05-02 — IP compartida/NAT.** En el laboratorio todo llega desde
  `127.0.0.1`: cinco fallos bloquean también a las demás cuentas. Las pruebas
  deben reiniciar la base (`npm run reset`) entre secuencias.
- **R-C05-03 — Proxy.** No se confía en `X-Forwarded-For` ni se habilita
  `trust proxy`; `req.ip` es la dirección de socket.
- **R-C05-04 — Índice por IP.** No existe índice por `ip_origen`; la consulta
  es aceptable en el volumen del laboratorio y se documenta como límite.
- **R-C05-05 — UI sin segundos (resuelto).** `software/public/js/app.js:586-596`
  muestra `HTTP 423 · Cuenta temporalmente bloqueada. Reintenta en N s` desde
  el PR #34 (`7e16371`, autoría Landa). La evidencia UI se incorporó en el
  PR #37 (`431141f`); SHA256 6/6 verificado.

## 7. Trazabilidad

- Issue: #21
- Plan: `Documentacion/DesarrolloTareasOmar/PlanC05/PlanImplementacionC05.txt`
  y `PlanGeneralGrupo3_Reformulado_V1.txt`
- Decisión: D-C3-11 (5/15 min, 423 + Retry-After, TOTP no cuenta)
- Orden de integración: D-C3-14 (C01 → C05 → C03 → C04 → C02 → C06)
- Evidencia C2: PR #33, `main 5d7c3ab`
- Gate 2: cerrado; `v0.2-diagnostico` creado
- C05: fusionado en `main` #36 (`61c1b3b`); hashes UI #40 (`7aeeb65`)
