# 03 — Commits por control (C3)

- **Fecha:** 2026-12-12
- **Repositorio:** https://github.com/FranAC18/G1Seguridad
- **Regla:** un control = una rama = un PR; autor real, sin aprobar el propio PR.
- **Base:** `main f1e8cde` (seis controles fusionados; incluye #49 y #50).

| Control | Commit en `main` | Autor | Rama | PR | Archivo:línea (implementación) | Evidencia |
|---|---|---|---|---|---|---|
| CTL-T1-C01 | `9856ba6` | Omar (`@OmarFProg`) | `c3/omar/feat-ctl-t1-c01-bcrypt` | #32 (fusionado) | `software/src/auth/password.js:40-111`, `software/src/routes/auth.routes.js:87-99`, `software/src/config/env.js:65` | `EV-C3-ENDURE-CTL-T1-C01-01..03` |
| CTL-T1-C02 | `7b86b4b` | Landa (`@Angellanda10`) | `c3/landa/feat-ctl-t1-c02-totp` | #30 (fusionado) | `software/src/auth/totp.js:26-281`, `software/src/routes/totp.routes.js:38-153`, `software/src/routes/auth.routes.js:108-125` | `EV-C3-ENDURE-CTL-T1-C02-02..09` |
| CTL-T1-C03 | `412cb0c` | Omar (`@OmarFProg`) | `c3/omar/feat-ctl-t1-c03-tokens-refresh` | #43 (fusionado; UI #44) | `software/src/auth/tokens.js:15-48`, `software/src/auth/sesiones.js:181-316`, `software/src/routes/auth.routes.js:136-184`, `software/src/middleware/autenticacion.js:13-56` | `EV-C3-ENDURE-CTL-T1-C03-01..07` |
| CTL-T1-C04 | `d4eaef8` | Omar (`@OmarFProg`) | `c3/omar/feat-ctl-t1-c04-sesion-unica` | #46 (fusionado) | `software/src/auth/sesiones.js:80-147`, `software/src/routes/totp.routes.js:104-121`, `software/src/middleware/autenticacion.js:33-40` | `EV-C3-ENDURE-CTL-T1-C04-01..06` |
| CTL-T1-C05 | `61c1b3b` | Omar (`@OmarFProg`) | `c3/omar/feat-ctl-t1-c05-bloqueo` | #36 (fusionado; UI #34, hashes #40) | `software/src/auth/bloqueo.js:14-86`, `software/src/routes/auth.routes.js:45-56`, `software/src/config/env.js:67-70` | `EV-C3-ENDURE-CTL-T1-C05-01..04`, `EV-C3-ENDURE-CTL-T1-C05-UI-*` |
| CTL-T1-C06 | `6644403` | Omar (`@OmarFProg`) | `c3/omar/feat-ctl-t1-c06-autorizacion-objeto` | #48 (fusionado) | `software/src/middleware/autorizacion.js:40-243`, `software/src/routes/{usuarios,notas,matriculas,materias}.routes.js`, `software/public/js/app.js`, `software/public/js/views.js` | `EV-C3-ENDURE-CTL-T1-C06-01..08` |

## Pruebas por control

Resultados del clon limpio sobre `d4eaef8`
(`EV-C3-ENDURE-GATE3-01_clon_limpio.log`). #49 y #50 no modifican
`software/src/`; #50 solo ajusta el setup de `smoke`.

| CTL | Comando | Resultado | Evidencia |
|---|---|---|---|
| CTL-T1-C01 | `npm run c01` | 8/8 pass | `EV-C3-ENDURE-CTL-T1-C01-01_tests.log` |
| CTL-T1-C02 | `npm run iam` | 9/9 pass | `EV-C3-ENDURE-CTL-T1-C02-03_iam_tests.log` |
| CTL-T1-C03 | `npm run c03` | 7/7 pass | `EV-C3-ENDURE-CTL-T1-C03-01..07` |
| CTL-T1-C04 | `npm run c04` | 7/7 pass | `EV-C3-ENDURE-CTL-T1-C04-01..06` |
| CTL-T1-C05 | `npm run c05` | 16/16 pass | `EV-C3-ENDURE-CTL-T1-C05-01..04` |
| CTL-T1-C06 | `npm run c06` | 15/15 pass | `EV-C3-ENDURE-CTL-T1-C06-01..08` |
| Regresión | `npm run smoke` | 7/7 pass | `EV-C3-ENDURE-GATE3-01_clon_limpio.log` |
| Sintaxis | `npm run check` | exit 0 | `EV-C3-ENDURE-GATE3-01_clon_limpio.log` |

## Procedencia de los SHA

Los SHA de la tabla son los commits fusionados en `main`: un clon normal los
resuelve y son la referencia para C4. Los commits de rama conservan el detalle
del cambio y siguen accesibles en `refs/pull/<n>/head`, que un clon normal no
descarga; por eso no se usan como fuente primaria. Por ejemplo, el commit de
código de C04 es `3b7e3a0` en `refs/pull/46/head`, y el de la API de C06 es
`ea982aa` en `refs/pull/48/head`.

### Pie de commit

- `7b86b4b` (#30, C02) y `61c1b3b` (#36, C05) conservan
  `Control/Norma/Evidencia/Ataque` en el mensaje del commit de `main`.
- `9856ba6` (#32), `412cb0c` (#43), `d4eaef8` (#46) y `6644403` (#48) solo
  conservan el título del PR en `main`; el pie completo está en los commits de
  rama. La fusión no lo copió al mensaje del commit integrado.
- C3 no reescribe `main`. La constancia o el waiver de esta diferencia queda a
  cargo del DIR en el PR de cierre de Gate 3.

## Notas de integración

- **Gate 2:** `v0.2-diagnostico` (`5d7c3ab`), cerrado antes de C03/C04/C06.
- **Gate 3:** se cierra con `v0.3-endurecimiento` sobre el `main` posterior a
  este PR; el tag lo crea el DIR.
- **Orden acordado:** C01 → C05 → C03 → C04 → C02 → C06. El DIR integró C06
  antes de C04; C04 se rebasó sobre `6644403` y resolvió solo conflictos
  documentales.
- **C04:** fusionado en `main` (#46, `d4eaef8`); 7/7 con la prueba concurrente
  (5 logins simultáneos → 1 sesión) y regresión completa.
- **C06:** fusionado en `main` (#48, `6644403`); 15/15, UI por rol verificada y
  regresión completa.
- **#49 y #50:** documentación de cierre y ajuste del setup de `smoke`,
  respectivamente; no modifican `software/src/`.
- **Tag:** lo crea el DIR; Omar no declara Gate 3 ni publica el tag.
