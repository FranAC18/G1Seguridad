# Resultados de pruebas — C3 (F0)

- **Fecha:** 2026-12-09
- **Estación:** Omar (Windows 10 x64)
- **Rama:** `c3/omar/docs-plan-controles`
- **SHA de referencia:** `b5043f5` (software idéntico a `main 270b7b2`)
- **Entorno:** Node v24.22.1 · npm 11.19.1 · Docker 29.4.1 (Linux) · PostgreSQL 16-alpine

## Gate 3 — verificación sobre `main d4eaef8`

- **Fecha:** 2026-12-12
- **Base:** `main d4eaef8` (seis controles fusionados)
- **Flujo:** clon limpio desde GitHub, `cp .env.example .env`, `npm ci`,
  `npm run reset`, suites y smoke.

| Suite | Comando | Resultado |
|---|---|---|
| C01 | `npm run c01` | 8/8 pass |
| C03 | `npm run c03` | 7/7 pass |
| C04 | `npm run c04` | 7/7 pass |
| C02 / IAM | `npm run iam` | 9/9 pass |
| C05 | `npm run c05` | 16/16 pass |
| C06 | `npm run c06` | 15/15 pass |
| Smoke | `npm run smoke` | 7/7 pass |
| Sintaxis | `npm run check` | exit 0 |

Evidencia: `raw/EV-C3-ENDURE-GATE3-01_clon_limpio.log` y checklist
`06_gate3_checklist.md`.

## CTL-T1-C01 — bcrypt, rehash y política de contraseñas

- **Fecha:** 2026-12-10
- **Estación:** Omar (Windows 10 x64)
- **Rama:** `c3/omar/feat-ctl-t1-c01-bcrypt`
- **SHA de referencia:** `39494f4` (base `main`; árbol de trabajo C01 antes del commit)
- **Entorno:** Node v24.22.1 · npm 11.19.1 · PostgreSQL 16-alpine (`127.0.0.1:5433`)

| Prueba | Comando | Resultado |
|---|---|---|
| Suite C01 (8 casos) | `cd software && npm run c01` | **8/8 pass, 0 fail** |
| Smoke base | `cd software && npm run smoke` | **7/7 pass, 0 fail** |
| INS-01 | `docker exec sga_iam_postgres psql ...` | **12 filas** con prefijo `$2b$12$` y largo 60 |
| Rehash de semilla | incluido en `npm run c01` | 12 migrados; segunda ejecución **0** cambios |
| Rehash al login | incluido en `npm run c01` | SHA-1 legado migra a `$2b$12$`; clave incorrecta no modifica |

Evidencia cruda: `raw/EV-C3-ENDURE-CTL-T1-C01-01_tests.log`,
`raw/EV-C3-ENDURE-CTL-T1-C01-02_ins01.log`,
`raw/EV-C3-ENDURE-CTL-T1-C01-03_smoke.log`.

Ficha: `02_controles/CTL-T1-C01.md`.

## CTL-T1-C03 — Access corto, refresh rotativo y logout real

- **Fecha:** 2026-12-11
- **Estación:** Omar (Windows 10 x64)
- **Rama:** `c3/omar/feat-ctl-t1-c03-tokens-refresh`
- **SHA de referencia:** `6a94dfd066221bdce40698ea4bd1efff9810f51c` (fix TTL; base funcional `bdee487`)
- **Base:** `main cea2b18` (C01, C05 y C02 integrados)

| Prueba | Comando | Resultado |
|---|---|---|
| Suite C03 | `cd software && npm run c03` | **7/7 pass, 0 fail** |
| Regresión C01 | `cd software && npm run c01` | **8/8 pass, 0 fail** |
| Regresión C02 | `cd software && npm run iam` | **9/9 pass, 0 fail** |
| Regresión C05 | `cd software && npm run c05` | **16/16 pass, 0 fail** |
| Smoke base | `cd software && npm run smoke` | **7/7 pass, 0 fail** |
| Script de verificación | `cd software && npm run verificar-tokens` | **resultado=OK** |
| Tope TTL | prueba de configuración | 901s/30m/1h → `15m` |
| Sintaxis | `cd software && npm run check` | exit 0 |

Casos: access vencido, rotación con access anterior inválido, reutilización
con familia revocada, logout real, hash SHA-256 en BD y refresh inexistente.

Evidencia cruda: `raw/EV-C3-ENDURE-CTL-T1-C03-01_refresh_rotado.log`,
`raw/EV-C3-ENDURE-CTL-T1-C03-02_reutilizacion.log`,
`raw/EV-C3-ENDURE-CTL-T1-C03-03_logout.log`,
`raw/EV-C3-ENDURE-CTL-T1-C03-04_bd_hash.log`,
`raw/EV-C3-ENDURE-CTL-T1-C03-05_verificar_tokens.log`,
`raw/EV-C3-ENDURE-CTL-T1-C03-07_ttl_cap.log`.

Ficha: `02_controles/CTL-T1-C03.md`.
UI: single-flight implementado en la rama `c3/landa/feat-ctl-t1-c03-ui-refresh`
(`13f3f95`). Con `ACCESS_TOKEN_TTL=1s`: 4 requests concurrentes → 4×401,
**1** refresh 200 y 4 reintentos con datos; logout con access vencido →
refresh 200 → logout 200; refresh revocado → 401, tokens limpiados y vuelta
al login. Evidencia: `raw/EV-C3-ENDURE-CTL-T1-C03-06_ui_singleflight.log`.

## CTL-T1-C06 — RBAC y autorización por objeto

- **Fecha:** 2026-12-11
- **Estación:** Omar (Windows 10 x64)
- **Rama:** `c3/omar/feat-ctl-t1-c06-autorizacion-objeto`
- **SHA de referencia:** `36775ec` (base `main 96c2735`)
- **Entorno:** Node v24.22.1 · npm 11.19.1 · PostgreSQL 16-alpine (`127.0.0.1:5433`)

| Prueba | Comando | Resultado |
|---|---|---|
| Suite C06 (15 casos) | `cd software && npm run c06` | **15/15 pass, 0 fail** |
| Regresión C01 | `cd software && npm run c01` | **8/8 pass, 0 fail** |
| Regresión C03 | `cd software && npm run c03` | **7/7 pass, 0 fail** |
| Regresión C02 | `cd software && npm run iam` | **9/9 pass, 0 fail** |
| Regresión C05 | `cd software && npm run c05` | **16/16 pass, 0 fail** |
| Smoke base | `cd software && npm run smoke` | **7/7 pass, 0 fail** |
| Sintaxis | `cd software && npm run check` | exit 0 |
| Matriz HTTP | `node .tmp/c06_matrix.js` | 403/200/404 según rol y objeto |
| UI por rol | Chromium headless: estudiante, docente, admin | navegación/acciones correctas; 0 errores de consola; 0 llamadas a `/api/usuarios` desde estudiante |
| Auditoría | `SELECT ... WHERE evento='ACCESO_DENEGADO'` | 12 filas revisadas, sin datos del recurso |

Casos: notas propias/ajenas, perfiles propios/ajenos, matrículas,
materias y notas de compañeros, auditoría solo admin, body con
`rol`/`correo`/`activo`/`docente_id` inyectado, alta de nota por materia,
404 sin datos y auditoría de cada 403.

Evidencia cruda: `raw/EV-C3-ENDURE-CTL-T1-C06-01_tests.log`,
`raw/EV-C3-ENDURE-CTL-T1-C06-02_regresion.log`,
`raw/EV-C3-ENDURE-CTL-T1-C06-03_matriz_http.log`,
`raw/EV-C3-ENDURE-CTL-T1-C06-04_auditoria.log`.

Ficha: `02_controles/CTL-T1-C06.md`. Matriz de permisos:
`config/matriz_permisos.md`.
UI: navegación y acciones por rol verificadas en Chromium headless
(estudiante, docente y admin) sin errores de consola. El estudiante no
solicita `/api/usuarios`, no ve filtros de personas, no edita notas y no ve
acciones de escritura; el docente edita sus notas y no ve Personas/Auditoría.
Evidencias: `raw/EV-C3-ENDURE-CTL-T1-C06-05_ui_roles.log`,
`raw/EV-C3-ENDURE-CTL-T1-C06-08_ui_permisos.log`,
`capturas/EV-C3-ENDURE-CTL-T1-C06-05_ui_estudiante.png`,
`capturas/EV-C3-ENDURE-CTL-T1-C06-06_ui_admin.png` y
`capturas/EV-C3-ENDURE-CTL-T1-C06-07_ui_docente.png`.

## CTL-T1-C04 — Sesión única por usuario

- **Fecha:** 2026-12-11
- **Estación:** Omar (Windows 10 x64)
- **Rama:** `c3/omar/feat-ctl-t1-c04-sesion-unica`
- **SHA de referencia:** `3b7e3a0` (rebase de `c969f97` sobre main)
- **Base:** `main 6644403` (C03 + UI #44 + C06 integrados)

| Prueba | Comando | Resultado |
|---|---|---|
| Suite C04 | `cd software && npm run c04` | **7/7 pass, 0 fail** |
| Revalidación del head `3a6571c` | `npm run reset && npm run c04` | **6/6 pass, 0 fail** |
| Regresión C01 | `cd software && npm run c01` | **8/8 pass, 0 fail** |
| Regresión C03 | `cd software && npm run c03` | **7/7 pass, 0 fail** |
| Regresión C02 | `cd software && npm run iam` | **9/9 pass, 0 fail** |
| Regresión C05 | `cd software && npm run c05` | **16/16 pass, 0 fail** |
| Smoke base | `cd software && npm run smoke` | **7/7 pass, 0 fail** |
| Sintaxis | `cd software && npm run check` | exit 0 |

Casos: segundo login TOTP desplaza al anterior, access previo 401,
sesionesActivas=1, logout=0, TOTP inválido/reutilizado no revoca, rollback
atómico sin huérfana y refresh desplazado 401.

Evidencia cruda (pre-rebase; árbol C04 idéntico):
`raw/EV-C3-ENDURE-CTL-T1-C04-01_sesion_unica.log`,
`raw/EV-C3-ENDURE-CTL-T1-C04-02_bd_sesiones.log`,
`raw/EV-C3-ENDURE-CTL-T1-C04-03_atomicidad.log`,
`capturas/EV-C3-ENDURE-CTL-T1-C04-04_ui_dos_navegadores.png`,
`raw/EV-C3-ENDURE-CTL-T1-C04-04_ui_dos_navegadores.log`.

Revalidación sobre el head rebasado `3a6571c` (2026-12-11): `c04` 6/6,
`c01` 8/8, `c03` 7/7, `iam` 9/9, `c05` 16/16 y `smoke` 7/7; log
`raw/EV-C3-ENDURE-CTL-T1-C04-05_rerun.log`.

Ficha: `02_controles/CTL-T1-C04.md`.
UI: dos navegadores ejecutada por Landa sobre `7be9a27`; sesión única OK.
Hallazgo: el clic SPA no redirigía tras 401; lo corrige el PR UI #44.
Evidencia: `capturas/EV-C3-ENDURE-CTL-T1-C04-04_ui_dos_navegadores.png` y
`raw/EV-C3-ENDURE-CTL-T1-C04-04_ui_dos_navegadores.log`.

## CTL-T1-C05 — Bloqueo temporal por intentos fallidos

- **Fecha:** 2026-12-11
- **Estación:** Omar (Windows 10 x64)
- **Rama:** `c3/omar/feat-ctl-t1-c05-bloqueo`
- **SHA de referencia:** `0852e9fdc9ce1c1962f63d598cf2d1a097cdf263`
- **Base:** `main 7b86b4b` (incluye C01, C2 y C02)

| Prueba | Comando | Resultado |
|---|---|---|
| Suite C05 | `cd software && npm run c05` | **16/16 pass, 0 fail** |
| Regresión C01 | `cd software && npm run c01` | **8/8 pass, 0 fail** |
| Regresión C02 | `cd software && npm run iam` | **9/9 pass, 0 fail** |
| Smoke base | `cd software && npm run smoke` | **7/7 pass, 0 fail** |
| Sintaxis | `cd software && npm run check` | exit 0 |
| 50 intentos | cliente HTTP local | 1-5 → 401; 6-50 → 423; `Retry-After` 899-900 |
| Intento bloqueado | `intentos_login` | 5 filas; el intento bloqueado no se inserta |
| Auditoría | `auditoria_iam` | `BLOQUEO_LOGIN`, `denegado`, sin correo ni clave |

Evidencia cruda: `raw/EV-C3-ENDURE-CTL-T1-C05-01_tests.log`,
`raw/EV-C3-ENDURE-CTL-T1-C05-02_http_423.log`,
`raw/EV-C3-ENDURE-CTL-T1-C05-03_smoke.log`,
`raw/EV-C3-ENDURE-CTL-T1-C05-04_50_intentos.log`.

Ficha: `02_controles/CTL-T1-C05.md`.
UI: `L-C05-03` ejecutado por Landa sobre `b4ad8a9`; R-C05-05 corregido en
el PR #34 (`7e16371`), que muestra `Reintenta en N s` en
`public/js/app.js:586-596`. Evidencia incorporada en el PR #37 (`431141f`);
SHA256 6/6 verificado en `raw/EV-C3-ENDURE-CTL-T1-C05-UI-README.md`.

## F0-05 / O-02 — Entorno y línea base

| Comando | Resultado |
|---|---|
| `docker compose --env-file .env -f software/docker-compose.yml up -d postgres` | Contenedor `sga_iam_postgres` healthy |
| `npm ci` | 101 paquetes, exit 0 |
| `npm run reset` | Esquema + seed ficticio, exit 0 |
| `npm run smoke` | **7/7 pass, 0 fail** |
| `node src/server.js` + `GET /api/health` | `200 {"estado":"ok","bd":"conectada"}` |

Evidencia cruda: `raw/EV-C3-ENDURE-F0-02_smoke.log`.

## F0-06 / O-06 — Herramientas

`docker compose config` exit 0; Node, npm, Docker y Compose operativos.
Evidencia cruda: `raw/EV-C3-ENDURE-F0-03_entorno.log`.

## F0-01 / O-01 — Base y remoto

`main = 270b7b2`, tag `v0.1-repo`, árbol versionado limpio, remoto HTTPS.
Evidencia cruda: `raw/EV-C3-ENDURE-F0-01_git.log`.

## CTL-T1-C02 — TOTP obligatorio (rama `c3/landa/feat-ctl-t1-c02-totp`)

| Prueba | Comando | Resultado |
|---|---|---|
| Suite C02 | `cd software && npm run iam` | **9/9 pass, 0 fail** |
| Repetición de Landa sobre `e657981` | `npm run reset`, `npm run iam`, `npm run smoke` en worktree limpio y base aislada | **iam 9/9 · smoke 7/7**, 0 fail (log `-08`) |
| Aislamiento de secretos | subproceso con `NODE_ENV=production` que requiere `db/totp_lab.js` | **falla como se espera** |
| Regresión PR #30 (Bearer desafío MFA) | `node --test --test-name-pattern='desafioToken MFA\|proposito mfa' tests/iam.test.js` | **2/2 pass**: `desafioToken` -> `401` en `/api/auth/perfil`, `/api/notas`, `/api/usuarios` |
| Smoke base | `cd software && npm run smoke` | **7/7 pass, 0 fail** |
| Flujo real (servidor `127.0.0.1:3000`) | login → TOTP → perfil | `200` con tokens; replay `401`; código alterado `401` |
| Cifrado en BD | `totp_secreto_cifrado` | prefijo `v1:` = `true`; base32 legible = `false` |
| Interfaz | Chrome headless contra el servidor local | QR de enrolamiento y campo TOTP renderizados |
| UI E2E | Chrome CDP: código inválido, código válido y desafío vencido | error sin perder el desafío; panel tras código válido; vuelta al login al vencer |

Ficha: `02_controles/CTL-T1-C02.md`. Evidencias crudas:
`raw/EV-C3-ENDURE-CTL-T1-C02-02_replay_401.log`,
`raw/EV-C3-ENDURE-CTL-T1-C02-03_iam_tests.log`,
`raw/EV-C3-ENDURE-CTL-T1-C02-05_smoke.log`,
`raw/EV-C3-ENDURE-CTL-T1-C02-06_ui_e2e.log`,
`raw/EV-C3-ENDURE-CTL-T1-C02-07_regresion_bearer_401.log`,
`raw/EV-C3-ENDURE-CTL-T1-C02-08_landa_e657981.log`;
capturas `capturas/EV-C3-ENDURE-CTL-T1-C02-01_qr_enrolamiento.png` y
`capturas/EV-C3-ENDURE-CTL-T1-C02-04_login_dos_pasos.png`.

Nota: las suites `iam` y `smoke` comparten la misma base; se ejecutan en serie, no en paralelo.
Última ejecución de Landa sobre `e65798109a263064ef0a84998daf1def350f1488`
(árbol limpio) tras retirar el parámetro `ipOrigen` sin consumidor de
`evaluarSegundoFactor()` (F-03 de la revisión de Omar); iam 9/9 y smoke 7/7.

## Rebase de C02 sobre main (2026-12-11)

- **Base:** `17532a1` (`main` con C01 #32, C2 #33 y #31).
- **HEAD rebasado:** `7179052` (commits sobre `main`, autoría original conservada).
- **Conflictos resueltos:** `auth.routes.js` (rehash de C01 antes de evaluar el
  segundo factor), `env.js` (`bcryptCost` + `totp`), `seed.js` (rehash + provisión
  TOTP con guardia de producción), `package.json` (scripts `c01` + `iam`) y
  `resultados.md` (secciones y hashes de ambos controles).
- **Ajuste de prueba:** `tests/c01.test.js` ya no espera `accessToken` en el
  login válido; espera `mfa_enrolamiento_requerido` porque C02 exige TOTP.
- **Verificación** en worktree limpio, base `sga_iam_lab_landa_rebase`:
  `c01` 8/8, `iam` 9/9, `smoke` 7/7, 0 fail.
- **Log:** `raw/EV-C3-ENDURE-CTL-T1-C02-09_rebase_landa_7179052.log`.

## Estado del checklist F0 (issue #19)

| Ítem | Estado | Nota |
|---|---|---|
| F0-01 Omar: identidad | Hecho | `@OmarFProg`, correo real; PR #27 |
| F0-02 Landa: identidad | Hecho | `@Angellanda10`; correo `206247599+Angellanda10@users.noreply.github.com`; `push=true` verificado por API |
| F0-03 Contrato de módulos 4.2 | Hecho (Landa) | Contrato 4.2/4.3 leído y aprobado; observación: C02 usa las firmas de v0.1 hasta que C03/C04 estén en `main` |
| F0-04 Issues C01–C06 | Hecho | #20–#25 (+ #19 F0) |
| F0-05 Entorno 7/7 | Hecho | Este documento |
| F0-06 Revisión de diseño | Hecho | Firmado por Omar el 2026-12-10 (issue #19); condiciones: no merge hasta Gate 2, rebase sobre C03/C04 y re-revisión |
| F0-07 Decisiones D-C3 | Hecho | D-16–D-20; PR #27 fusionado |
| F0-08 App TOTP | Parcial | Reloj validado contra `time.windows.com` (+0.55 s); app en teléfono pendiente de confirmación física |
| F0-09 Plan, README y evidencias | Hecho en rama | PR #26; evidencias en `04_pruebas/raw/` |

## Bloqueos vigentes

1. **Gate 2:** cerrado; tag `v0.2-diagnostico` creado. C05 fusionado en `main` (#36, `61c1b3b`); la corrección de hashes UI entró en #40 (`7aeeb65`).
2. **CODEOWNERS:** resuelto en #29 (`@OmarFProg` y `@Angellanda10` en C3 y `software/`).
3. **C2:** `ATA-01`, `ATA-06` e `INS-01` ya están en `main` (`5d7c3ab`, PR #33). Los campos "Antes" se citan con ruta y SHA.
4. **C03/C04/C06:** C03 (`412cb0c`, #43), C04 (`d4eaef8`, #46) y C06
   (`6644403`, #48) están fusionados en `main`. Gate 3 queda pendiente solo del
   tag `v0.3-endurecimiento` y del cierre de #23/#25 por el DIR.

## SHA256 de evidencias

```text
acf0842c40102b2531b53c019e8a2c5f0dabc82fe76b780dec40c1756631c535  raw/EV-C3-ENDURE-F0-01_git.log
9152da84cea5242e8947c18c655951683354c3604e471a68d40eb8fb16608afb  raw/EV-C3-ENDURE-F0-02_smoke.log
991b1dff6b43a003e319af4ee8aeaee939bd0349a1eafa3cdfdab5c6172d6ee1  raw/EV-C3-ENDURE-F0-03_entorno.log
d7be913d2881cb9b50502e49fee7ddacf033cf492faa4059d6e797da817dbc93  raw/EV-C3-ENDURE-CTL-T1-C01-01_tests.log
39325e43456ca2ba6f15ce634c9646c9e31a9bba0b8c3d0cf58ea531238e9386  raw/EV-C3-ENDURE-CTL-T1-C01-02_ins01.log
473ee64f44802f6b3a99943f6267971fd03a326e6f760f0ba33b8903eed0744b  raw/EV-C3-ENDURE-CTL-T1-C01-03_smoke.log
94c31998307114d42703965a4ffa68717e117d35515813bdd67f9770203fbeb8  raw/EV-C3-ENDURE-CTL-T1-C02-02_replay_401.log
c158048e323c0f372931c35e75323dfd9954501b9d69360ddf13f96be3def1b7  raw/EV-C3-ENDURE-CTL-T1-C02-03_iam_tests.log
942f178b0e2ac8ae121f51e6687b5ac885915c88a17bfcf1724977a203f50aa4  raw/EV-C3-ENDURE-CTL-T1-C02-05_smoke.log
711226e499f91feb105c9cb59f84096ba90e78d7cbbdff9268e53b290163d8ea  raw/EV-C3-ENDURE-CTL-T1-C02-06_ui_e2e.log
ed95c494cf6f9c3c3edbe22ba2ccadd9d0d64031245c15b55dc2896afe1473a7  raw/EV-C3-ENDURE-CTL-T1-C02-07_regresion_bearer_401.log
0e507e97c90026dbfb65034de8997fcb771f959a899ff4a5179fe2a31ea80096  raw/EV-C3-ENDURE-CTL-T1-C02-08_landa_e657981.log
b35623e7155adb05e2bf99924c9b3f7b6407e4f62a3426f048bc90843e689bd8  raw/EV-C3-ENDURE-CTL-T1-C02-09_rebase_landa_7179052.log
eb4e6cabcdf56b9cf698c75dda1678757ca293d88ee34978edfdebcc83bc05af  capturas/EV-C3-ENDURE-CTL-T1-C02-01_qr_enrolamiento.png
f310446b424c423a3da2a3a96f85d06b8f88e138f0b92d8eac152d869f459b11  capturas/EV-C3-ENDURE-CTL-T1-C02-04_login_dos_pasos.png
e8830b6608fd4d453e84962ce47f3831e44633622ee47f17eb185e7187f5947c  raw/EV-C3-ENDURE-CTL-T1-C05-01_tests.log
ee8a314c79cd979b16a418fb2d4d0c9e93b861e447b25e770e053bdf9f663098  raw/EV-C3-ENDURE-CTL-T1-C05-02_http_423.log
650f1a97fb1310cb820b8afd083f2fa7931fe1b4f505a8265ecb15735c4daf2e  raw/EV-C3-ENDURE-CTL-T1-C05-03_smoke.log
f5d9487fef2af9a36d3f0c96c6728d0a5749411a9a0be9971261ca0e43e441e9  raw/EV-C3-ENDURE-CTL-T1-C05-04_50_intentos.log
6e3a80facdb2e9226c92266cb920a08c71b46f3fde597764fef3b4a082f9665d  raw/EV-C3-ENDURE-CTL-T1-C03-01_refresh_rotado.log
a9a5ae51b5bae534aa4c821e65cecd6201dca7f008fd92eaa94f90df13e3eff1  raw/EV-C3-ENDURE-CTL-T1-C03-02_reutilizacion.log
5981e78547509028fb5da06e4f40d5d18e3a87c7519663865c4328923088a50d  raw/EV-C3-ENDURE-CTL-T1-C03-03_logout.log
9a7289555854fbc841ba26ff2ffbfed388e52b23e382a278605b06e1060b067e  raw/EV-C3-ENDURE-CTL-T1-C03-04_bd_hash.log
43cd0cb9c9eb46b04b152bdf1f330fc2e4f95175d4973ba31f57ae85bd1c3357  raw/EV-C3-ENDURE-CTL-T1-C03-05_verificar_tokens.log
b9798f3d7f2ccca5633af68e77dfbc07676f401cd2e17977786b50d709c7708c  raw/EV-C3-ENDURE-CTL-T1-C03-07_ttl_cap.log
a5f0e7223336dcb4cdb8cad59ef02335f198f7376ffacdf87eceb1d4a7d9eb95  raw/EV-C3-ENDURE-CTL-T1-C06-01_tests.log
2ff440d8a8502a3e64cdd245f684970f64b875500a0c8860512225d6453cabfe  raw/EV-C3-ENDURE-CTL-T1-C06-02_regresion.log
575de987e6fc7673de7cb2744f972e998a0cdba843975d05701fc159f9599fd3  raw/EV-C3-ENDURE-CTL-T1-C06-03_matriz_http.log
cb164a24459532f0819b72fc4486dbf8fe3a8364a2bc94cdec723a4d412cb5fc  raw/EV-C3-ENDURE-CTL-T1-C06-04_auditoria.log
a2998fda9f065cf13b4655f4772a6e4cdf7550f2329cb55a255aeb875342e140  raw/EV-C3-ENDURE-CTL-T1-C06-05_ui_roles.log
321b93a22702e06d699c34953e8101288ed99ed62b9311a18f54708ec3de2d8c  capturas/EV-C3-ENDURE-CTL-T1-C06-05_ui_estudiante.png
b89b04a07142053f3120db0e85df0396f09abd9ffbab4878f00994f35d5b8e3d  capturas/EV-C3-ENDURE-CTL-T1-C06-06_ui_admin.png
727bb1d2dce1a21c0622f9bd976e660299983c1c25efebb816273e499e08a5c0  capturas/EV-C3-ENDURE-CTL-T1-C06-07_ui_docente.png
0c26adfde56a5713eee3b54849135f04b5143d0d665ce9375d74348decfc11c5  raw/EV-C3-ENDURE-CTL-T1-C06-08_ui_permisos.log
213b14681399cdee454c722aeb5300a1eba4f678b0046871cd0d30b0f69d2a22  raw/EV-C3-ENDURE-CTL-T1-C04-01_sesion_unica.log
1acc782eabebaf174d4008457ddea587f7db6a9590c2d55c48d980682214f760  raw/EV-C3-ENDURE-CTL-T1-C04-02_bd_sesiones.log
0aa904a71206c3d6a240c06f56bf7bd86f9817ab4d5afdb52e80ae0bb4f297c3  raw/EV-C3-ENDURE-CTL-T1-C04-03_atomicidad.log
f1812cfd18c0bf09907fd078386d03b0f0519072339dc09da45c9d394b9ccd1e  capturas/EV-C3-ENDURE-CTL-T1-C04-04_ui_dos_navegadores.png
e5630b8e0341ac478f39d60e6c1bf0d23e45a77f07499dae2b792c1a568520e8  raw/EV-C3-ENDURE-CTL-T1-C04-04_ui_dos_navegadores.log
cc46e2de18d24d66fac292bdb846ea382e3493a27b404639c7b57774d0f8a5e4  raw/EV-C3-ENDURE-CTL-T1-C04-05_rerun.log
c1355eeecf4c1a5717071460b2ddaa75d59be669760991d282627d1db897ab81  raw/EV-C3-ENDURE-CTL-T1-C04-06_concurrencia.log
1f553e68c67966fd4929bcf87019d519da207a81f74920782566af420a46db01  raw/EV-C3-ENDURE-GATE3-01_clon_limpio.log
68c75178c0bbdeae2028a5be2ece4393629cd80e9b783ad91dec2f46b05b38f8  raw/EV-C3-ENDURE-GATE3-02_higiene.log
```

## C06 — permisos de UI y rebase final (2026-12-11)

- **Fusionado:** #48 (`6644403`); rama `e9d5b63`.
- **UI:** un no administrador ya no pide `/api/usuarios`; los filtros por
  estudiante/docente se ocultan; el estudiante ve las notas en solo lectura y
  sin acciones; el docente conserva edición de sus notas, sin borrar.
- **Verificación:** tres roles en Chromium headless, 0 errores de consola,
  0 peticiones a `/api/usuarios` desde estudiante.
- **Resultados:** `c06` 15/15; `c01` 8/8; `c03` 7/7; `c05` 16/16; `iam` 9/9;
  `smoke` 7/7; `check` exit 0.

## C04 — concurrencia y rebase final (2026-12-11)

- **HEAD:** `3b7e3a0` sobre `main 6644403`.
- **Corrección:** `crearSesionUnica` bloquea la fila del usuario con
  `SELECT ... FOR UPDATE` antes de revocar. Sin el bloqueo, 5 logins
  simultáneos reproducían 5 sesiones activas.
- **Prueba concurrente:** 5 llamadas en paralelo -> 1 sesión activa, 1 refresh
  sin usar, 4 refresh marcados como usados (caso C04-11).
- **Resultados:** `c04` 7/7; `c01` 8/8; `c03` 7/7; `c05` 16/16; `iam` 9/9;
  `smoke` 7/7; `check` exit 0.
- **Evidencia:** `raw/EV-C3-ENDURE-CTL-T1-C04-06_concurrencia.log`.
