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
| Suite C02 | `cd software && npm run iam` | **8/8 pass, 0 fail** |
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
`raw/EV-C3-ENDURE-CTL-T1-C02-07_regresion_bearer_401.log`;
capturas `capturas/EV-C3-ENDURE-CTL-T1-C02-01_qr_enrolamiento.png` y
`capturas/EV-C3-ENDURE-CTL-T1-C02-04_login_dos_pasos.png`.

Nota: las suites `iam` y `smoke` comparten la misma base; se ejecutan en serie, no en paralelo.

## Estado del checklist F0 (issue #19)

| Ítem | Estado | Nota |
|---|---|---|
| F0-01 Omar: identidad | Hecho | `@OmarFProg`, correo real; PR #27 |
| F0-02 Landa: identidad | Hecho | `@Angellanda10`; correo `206247599+Angellanda10@users.noreply.github.com`; `push=true` verificado por API |
| F0-03 Contrato de módulos 4.2 | Hecho (Landa) | Contrato 4.2/4.3 leído y aprobado; observación: C02 usa las firmas de v0.1 hasta que C03/C04 estén en `main` |
| F0-04 Issues C01–C06 | Hecho | #20–#25 (+ #19 F0) |
| F0-05 Entorno 7/7 | Hecho | Este documento |
| F0-06 Revisión de diseño | Parcial | Aprobado por Landa; falta firma de Omar |
| F0-07 Decisiones D-C3 | Hecho | D-16–D-20; PR #27 abierto |
| F0-08 App TOTP | Parcial | Reloj validado contra `time.windows.com` (+0.55 s); app en teléfono pendiente de confirmación física |
| F0-09 Plan, README y evidencias | Hecho en rama | PR #26; evidencias en `04_pruebas/raw/` |

## Bloqueos vigentes

1. **Gate 2 abierto:** no se fusiona nada a `main`.
2. **CODEOWNERS:** `@OmarFProg` y `@Angellanda10` ya figuran en C3 y `software/` (verificado en `.github/CODEOWNERS`); el README de C3 conserva la nota antigua.
3. **C2:** sin `ATA-01..06` / `INS-01`; los campos "Antes" de las fichas quedan pendientes.
4. **C03/C04:** al no estar publicados en `origin` (`git branch -r` solo lista
   `main` y la rama C02 a la fecha de este informe), C02 registra la sesión con
   `registrarSesion()` de v0.1. El rebase y el cambio a las firmas del contrato 4.2
   quedan pendientes de que Omar fusione C03/C04.

## SHA256 de evidencias

```text
acf0842c40102b2531b53c019e8a2c5f0dabc82fe76b780dec40c1756631c535  raw/EV-C3-ENDURE-F0-01_git.log
9152da84cea5242e8947c18c655951683354c3604e471a68d40eb8fb16608afb  raw/EV-C3-ENDURE-F0-02_smoke.log
991b1dff6b43a003e319af4ee8aeaee939bd0349a1eafa3cdfdab5c6172d6ee1  raw/EV-C3-ENDURE-F0-03_entorno.log
d7be913d2881cb9b50502e49fee7ddacf033cf492faa4059d6e797da817dbc93  raw/EV-C3-ENDURE-CTL-T1-C01-01_tests.log
39325e43456ca2ba6f15ce634c9646c9e31a9bba0b8c3d0cf58ea531238e9386  raw/EV-C3-ENDURE-CTL-T1-C01-02_ins01.log
473ee64f44802f6b3a99943f6267971fd03a326e6f760f0ba33b8903eed0744b  raw/EV-C3-ENDURE-CTL-T1-C01-03_smoke.log
94c31998307114d42703965a4ffa68717e117d35515813bdd67f9770203fbeb8  raw/EV-C3-ENDURE-CTL-T1-C02-02_replay_401.log
119ca0d6efdcde1d024abe8d0cddb3c39dec7bed9383fc957f439bb96ce2e552  raw/EV-C3-ENDURE-CTL-T1-C02-03_iam_tests.log
fdc6b66feb8db53d82a148275402f15a5483272c7b25480495a1c077648af9f9  raw/EV-C3-ENDURE-CTL-T1-C02-05_smoke.log
711226e499f91feb105c9cb59f84096ba90e78d7cbbdff9268e53b290163d8ea  raw/EV-C3-ENDURE-CTL-T1-C02-06_ui_e2e.log
908638ef310f6c6dad1ff3b7773a013080a0d6b673a621992a8e0904db03428d  raw/EV-C3-ENDURE-CTL-T1-C02-07_regresion_bearer_401.log
eb4e6cabcdf56b9cf698c75dda1678757ca293d88ee34978edfdebcc83bc05af  capturas/EV-C3-ENDURE-CTL-T1-C02-01_qr_enrolamiento.png
f310446b424c423a3da2a3a96f85d06b8f88e138f0b92d8eac152d869f459b11  capturas/EV-C3-ENDURE-CTL-T1-C02-04_login_dos_pasos.png
```
