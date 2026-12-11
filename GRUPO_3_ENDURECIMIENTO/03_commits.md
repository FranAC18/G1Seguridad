# 03 — Commits por control (C3)

- **Fecha:** 2026-12-11
- **Repositorio:** https://github.com/FranAC18/G1Seguridad
- **Regla:** un control = una rama = un PR; autor real, sin aprobar el propio PR.

| Control | Commit de código | Autor | Rama | PR | Archivo:línea | Evidencia |
|---|---|---|---|---|---|---|
| CTL-T1-C01 | `9856ba6` | Omar (`@OmarFProg`) | `c3/omar/feat-ctl-t1-c01-bcrypt` | #32 (fusionado) | `software/src/auth/password.js:14-21`, `software/src/routes/auth.routes.js:56-60` | `EV-C3-ENDURE-CTL-T1-C01-01..03` |
| CTL-T1-C02 | `7b86b4b` | Landa (`@Angellanda10`) | `c3/landa/feat-ctl-t1-c02-totp` | #30 (fusionado) | `software/src/auth/totp.js:13-19`, `software/src/routes/auth.routes.js:63-72` | `EV-C3-ENDURE-CTL-T1-C02-02..09` |
| CTL-T1-C03 | `412cb0c` | Omar (`@OmarFProg`) | `c3/omar/feat-ctl-t1-c03-tokens-refresh` | #43 (fusionado; UI #44) | `software/src/auth/tokens.js`, `software/src/auth/sesiones.js`, `software/src/routes/auth.routes.js` | `EV-C3-ENDURE-CTL-T1-C03-01..07` |
| CTL-T1-C04 | `55b9fb9` (head documental `e837106`) | Omar (`@OmarFProg`) | `c3/omar/feat-ctl-t1-c04-sesion-unica` | #46 (listo para revisión) | `software/src/auth/sesiones.js:70-134`, `software/src/routes/totp.routes.js:104-121` | `EV-C3-ENDURE-CTL-T1-C04-01..05` |
| CTL-T1-C05 | `61c1b3b` | Omar (`@OmarFProg`) | `c3/omar/feat-ctl-t1-c05-bloqueo` | #36 (fusionado; UI #34, hashes #40) | `software/src/auth/bloqueo.js`, `software/src/routes/auth.routes.js` | `EV-C3-ENDURE-CTL-T1-C05-01..04`, `EV-C3-ENDURE-CTL-T1-C05-UI-*` |
| CTL-T1-C06 | `ea982aa` (UI `4f5acef`) | Omar (`@OmarFProg`) | `c3/omar/feat-ctl-t1-c06-autorizacion-objeto` | #48 (listo para revisión) | `software/src/middleware/autorizacion.js:40-238`, `software/src/routes/{notas,materias,matriculas,usuarios}.routes.js`, `software/public/js/app.js` | `EV-C3-ENDURE-CTL-T1-C06-01..05` |

## Notas de integración

- **Gate 2:** `v0.2-diagnostico` (`5d7c3ab`), cerrado antes de C03/C04/C06.
- **Gate 3:** se cierra con `v0.3-endurecimiento` tras integrar C03, C04 y C06.
- **Orden acordado:** C01 → C05 → C03 → C04 → C02 → C06.
- **C04:** rebasado sobre `main 412cb0c`; revalidado 6/6 en `3a6571c` y
  documentado en `e837106`.
- **C06:** basado en `main 412cb0c`; debe integrarse después de C04 según el
  orden acordado y repetir la regresión en `main`.
- **Tag:** lo crea el DIR; Omar no declara Gate 3 ni publica el tag.
