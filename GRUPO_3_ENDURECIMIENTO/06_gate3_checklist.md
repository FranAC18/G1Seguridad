# 06 — Checklist de Gate 3 (C3)

- **Fecha:** 2026-12-12
- **Base verificada:** `main ac803ef` (incluye #51); código de los controles en `f1e8cde`
- **Emisor:** Omar — C3 / subdelegado de integraciones (`@OmarFProg`)
- **Revisión técnica:** Landa (`@Angellanda10`) en PR #46 y #48
- **Alcance:** checklist 12.1 del plan general. El tag y la firma final son del DIR.

## 1. Checklist 12.1

| Ítem | Estado | Evidencia |
|---|---|---|
| T1-C01..C06 implementados y activos por defecto | **Cumplido** | `main f1e8cde`; `software/src/auth/{password,totp,tokens,sesiones,bloqueo}.js`, `software/src/middleware/autorizacion.js` |
| Un commit mínimo por control, autor real y pie CTL/Norma | **Cumplido con salvedad** | `03_commits.md` §Pie de commit: #30 y #36 conservan el pie en `main`; `9856ba6` (#32), `412cb0c` (#43), `d4eaef8` (#46) y `6644403` (#48) solo conservan el título, con el pie en los commits de rama (`refs/pull/*/head`). Pendiente constancia/waiver del DIR |
| Archivo:línea documentado por control | **Cumplido** | `02_controles/CTL-T1-C01.md` a `CTL-T1-C06.md` y `matriz_trazabilidad.csv` actualizados a la base `f1e8cde` |
| Pruebas de cada control y regresión funcional | **Cumplido** | `04_pruebas/raw/EV-C3-ENDURE-GATE3-01_clon_limpio.log` |
| Clon limpio ejecuta tras los cambios | **Cumplido** | Clon desde GitHub en `d4eaef8`; `npm ci`, reset y suites verdes. #50 solo modifica `software/tests/smoke.test.js` |
| Sin secretos, `.env`, debug, TODOs ni dependencias críticas | **Cumplido** | `EV-C3-ENDURE-GATE3-02_higiene.log` |
| `npm audit --omit=dev` sin altas/críticas | **Cumplido** | 0 vulnerabilidades |
| Matriz de trazabilidad completa y coherente | **Cumplido** | `matriz_trazabilidad.csv`: commit de `main` y archivo:línea de la implementación por control |
| README, `01_plan_controles.md` y `03_commits.md` listos | **Cumplido** | Este PR actualiza el estado post-merge y la procedencia de los SHA |
| `04_pruebas/` con logs/capturas y SHA256 | **Cumplido** | `resultados.md` y evidencias `EV-C3-ENDURE-*` |
| `05_handoff_c4.md` con credenciales, TOTP y comandos | **Cumplido** | `05_handoff_c4.md` |
| SHA `v0.3-endurecimiento` congelado y publicado por el DIR | **Pendiente del DIR** | El tag no existe; `main` está en `f1e8cde` |

## 2. Checkpoints de Landa (CHK-L)

Regla del plan v2 (§4.4 y §7): ningún CHK se marca por mensaje verbal y no se
atribuye a Landa una entrega que no emitió.

| CHK | Criterio | Estado | Evidencia |
|---|---|---|---|
| CHK-L0 | Fin de F0: identidad y entorno | **Cumplido por Landa** | #19 (usuario `@Angellanda10` y correo de commit); commit `e657981`; `EV-C3-ENDURE-CTL-T1-C02-08_landa_e657981.log` |
| CHK-L1 | Diseño C02: contrato `totp.js` y flujo UI | **Cumplido por Landa** | #19 (aprobación del contrato 4.2); revisión de diseño de Omar en #19 |
| CHK-L2 | C02 código: rama, PR, pruebas y ficha | **Cumplido por Landa** | #30 fusionado (`7b86b4b`); `npm run iam` 9/9; `CTL-T1-C02.md`; QR sin fuga de secreto |
| CHK-L3 | UI C03/C04: single-flight y evidencia manual | **Cumplido por Landa** | #44 (UI C03); #45 (dos navegadores); `EV-C3-ENDURE-CTL-T1-C03-06_ui_singleflight.log` y `EV-C3-ENDURE-CTL-T1-C04-04_ui_dos_navegadores.log` |
| CHK-L4 | UI C06: rama, PR y matriz UI | **No atribuible a Landa** | La UI por rol la implementó Omar en #48 (`36775ec`); Landa no entregó una rama UI C06 |
| CHK-L5 | Pre-Gate 3: paquete de evidencias y docs | **Ejecutado por Omar; revisión de Landa registrada** | #49 (paquete documental); Landa aprobó #46 y #48. No se atribuye la autoría del paquete a Landa |

Los checkpoints L3, L4 y L5 no bloquean Gate 3 por decisión del plan v2 (§0.7);
se registran aquí para que C4 y el DIR conozcan la cobertura real.

## 3. Verificación sobre `main d4eaef8`

Las suites se ejecutaron sobre `d4eaef8`, el commit que contiene los seis
controles. #49 solo agrega documentación y #50 solo modifica
`software/tests/smoke.test.js`; no hay cambios en `software/src/`. No se
repitieron las suites sobre `f1e8cde` en esta estación porque PostgreSQL no
estaba disponible; el clon limpio reproducible es el del tag que cree el DIR.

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

Flujo del clon limpio: `git clone`, `cp .env.example .env`, `npm ci`,
`npm run reset`, suites y smoke. Log completo en
`04_pruebas/raw/EV-C3-ENDURE-GATE3-01_clon_limpio.log`.

## 4. Evidencia Gate 3

| Archivo | SHA256 |
|---|---|
| `04_pruebas/raw/EV-C3-ENDURE-GATE3-01_clon_limpio.log` | `1f553e68c67966fd4929bcf87019d519da207a81f74920782566af420a46db01` |
| `04_pruebas/raw/EV-C3-ENDURE-GATE3-02_higiene.log` | `68c75178c0bbdeae2028a5be2ece4393629cd80e9b783ad91dec2f46b05b38f8` |

## 5. Firma C3

- **Omar (`@OmarFProg`) — C3 / subdelegado de integraciones:** firma la parte
  técnica de Gate 3 sobre `main ac803ef` (código `f1e8cde`) el 2026-12-12.
- **Landa (`@Angellanda10`):** revisión técnica registrada en PR #46 y #48.
  No se le atribuye una firma de Gate 3 que no emitió.

## 6. Pendientes exclusivos del DIR

1. Revisar y fusionar #52; crear el tag anotado `v0.3-endurecimiento` sobre el
   `main` que resulte y publicar release notes. No usar `d4eaef8`: no incluye
   #50, #51 ni este paquete.
2. Cerrar #23 y #25 como completed; C3 ya los asignó al hito
   `v0.3-endurecimiento`.
3. Actualizar `ESTADO_PROYECTO.md` (§1 y §3) y `README.md` (línea del semáforo
   de Gates): Gate 3 **HECHO**, C3 **6/6 fusionados**.
4. Declarar Gate 4 desbloqueado para C4.
5. Dejar constancia en el PR de cierre sobre el pie ausente en los commits
   `9856ba6`, `412cb0c`, `d4eaef8` y `6644403`, o emitir el waiver.
6. Borrar las ramas remotas ya fusionadas (`c3/landa/fix-ctl-t1-c05-ui-423` y
   `c3/omar/docs-cierre-c05`) si no se necesitan como histórico.

## 8. Complementarias y salvedades

| Ítem | Estado | Evidencia |
|---|---|---|
| C3-C3 SBOM | **Cumplido** | `config/sbom.md`, `config/sbom.csv` (140 paquetes, 0 vulnerabilidades) |
| C3-C5 códigos de recuperación TOTP | **Diferido post-Gate 3** | `07_limites_y_pendientes.md` §3 |
| C3-C7 análisis crítico de límites | **Cumplido** | `07_limites_y_pendientes.md` §1 |
| F0-08 app TOTP física | **Parcial** | Reloj validado; app en teléfono pendiente (`07` §7) |
| `REGISTRO_IA.md` de C3 | **Pendiente** | Requiere PR a `00_GOBIERNO/` con aprobación del DIR (`07` §7) |
| Nomenclatura de evidencias sin `ANTES`/`DESPUES` | **Salvedad** | `07_limites_y_pendientes.md` §2 |
| Revisión externa de #32/#48 | **Salvedad del DIR** | `07_limites_y_pendientes.md` §5 |
| Hitos de los issues #19–#25 | **Cumplido por C3** | Asignados a `v0.3-endurecimiento` el 2026-12-12 |

## 9. Límites conocidos

- **F0-08:** confirmación física de la app TOTP en teléfono pendiente; reloj
  validado contra `time.windows.com`.
- **Smoke y anti-replay:** corregido en PR #50; el setup del smoke reinicia
  `totp_ultimo_paso` de sus cuentas y puede repetirse dentro de la ventana de
  30 s sin tocar el anti-replay del servidor.
- **Riesgos residuales de C3:** `localStorage` para tokens, sin CSP, sin rate
  limiting general; documentados en `05_handoff_c4.md`.
- **Procedencia de commits:** cuatro commits de `main` no conservan el pie
  CTL/Norma en el mensaje; el detalle está en `03_commits.md` y en los commits
  de rama.
