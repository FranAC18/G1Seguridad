# Resultados de pruebas — C3 (F0)

- **Fecha:** 2026-12-09
- **Estación:** Omar (Windows 10 x64)
- **Rama:** `c3/omar/docs-plan-controles`
- **SHA de referencia:** `b5043f5` (software idéntico a `main 270b7b2`)
- **Entorno:** Node v24.22.1 · npm 11.19.1 · Docker 29.4.1 (Linux) · PostgreSQL 16-alpine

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

## CTL-T1-C05 — Bloqueo temporal por intentos fallidos

- **Fecha:** 2026-12-11
- **Estación:** Omar (Windows 10 x64)
- **Rama:** `c3/omar/feat-ctl-t1-c05-bloqueo`
- **SHA de referencia:** `7f1b1c92a57d81ead4038542c42f7f052a1f78df`
- **Base:** `main 17532a1` (incluye C01 y el diagnóstico C2)

| Prueba | Comando | Resultado |
|---|---|---|
| Suite C05 | `cd software && npm run c05` | **16/16 pass, 0 fail** |
| Regresión C01 | `cd software && npm run c01` | **8/8 pass, 0 fail** |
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
UI: pendiente `L-C05-03` (Landa); el formulario muestra el 423 pero aún no
los segundos de reintento (`public/js/app.js:474-476`), requiere PR UI
separado.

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

## Estado del checklist F0 (issue #19)

| Ítem | Estado | Nota |
|---|---|---|
| F0-01 Omar: identidad | Hecho | `@OmarFProg`, correo real; PR #27 |
| F0-02 Landa: identidad | Hecho | `@Angellanda10`; correo registrado en #31 |
| F0-03 Contrato de módulos 4.2 | Hecho | Aprobado por Landa en #19 |
| F0-04 Issues C01–C06 | Hecho | #20–#25 (+ #19 F0) |
| F0-05 Entorno 7/7 | Hecho | Este documento |
| F0-06 Revisión de diseño | Hecho | Firmada por Omar en #19 |
| F0-07 Decisiones D-C3 | Hecho | D-16–D-20; PR #27 fusionado |
| F0-08 App TOTP | Pendiente | Sin confirmación física escrita |
| F0-09 Plan, README y evidencias | Hecho en rama | PR #26; evidencias en `04_pruebas/raw/` |

## Bloqueos vigentes

1. **Gate 2 abierto:** no se fusiona nada a `main`.
2. **CODEOWNERS:** solo `@FranAC18` en C3 y `software/`; falta el usuario de Landa.
3. **C2:** ATA-01/06 e INS-01 publicados en `main 5d7c3ab` (PR #33).

## SHA256 de evidencias

```text
acf0842c40102b2531b53c019e8a2c5f0dabc82fe76b780dec40c1756631c535  raw/EV-C3-ENDURE-F0-01_git.log
9152da84cea5242e8947c18c655951683354c3604e471a68d40eb8fb16608afb  raw/EV-C3-ENDURE-F0-02_smoke.log
991b1dff6b43a003e319af4ee8aeaee939bd0349a1eafa3cdfdab5c6172d6ee1  raw/EV-C3-ENDURE-F0-03_entorno.log
d7be913d2881cb9b50502e49fee7ddacf033cf492faa4059d6e797da817dbc93  raw/EV-C3-ENDURE-CTL-T1-C01-01_tests.log
39325e43456ca2ba6f15ce634c9646c9e31a9bba0b8c3d0cf58ea531238e9386  raw/EV-C3-ENDURE-CTL-T1-C01-02_ins01.log
473ee64f44802f6b3a99943f6267971fd03a326e6f760f0ba33b8903eed0744b  raw/EV-C3-ENDURE-CTL-T1-C01-03_smoke.log
57b4dc9ad63910076dbd8866fbea4d288e3eec63feafe918e5202759af15cdfb  raw/EV-C3-ENDURE-CTL-T1-C05-01_tests.log
b6b0f47a4f6e9c7d94d87a26a70a21e042dfb380b5344b908779b5a8c1695440  raw/EV-C3-ENDURE-CTL-T1-C05-02_http_423.log
7bf63bc9ddc41031266e590bc0c8828dec63cfbc303b068554f8583a7bd59f67  raw/EV-C3-ENDURE-CTL-T1-C05-03_smoke.log
3bbac6f4b642ade7ae86fb85df0ac2b9eb7ca8017e94186256e38cc7450118be  raw/EV-C3-ENDURE-CTL-T1-C05-04_50_intentos.log
```
