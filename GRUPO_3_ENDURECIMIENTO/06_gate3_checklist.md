# 06 — Checklist de Gate 3 (C3)

- **Fecha:** 2026-12-12
- **Base verificada:** `main d4eaef8` (squash de #46; C01–C06 fusionados)
- **Emisor:** Omar — C3 / subdelegado de integraciones (`@OmarFProg`)
- **Revisión técnica:** Landa (`@Angellanda10`) en PR #46 y #48
- **Alcance:** checklist 12.1 del plan general. El tag y la firma final son del DIR.

## 1. Checklist 12.1

| Ítem | Estado | Evidencia |
|---|---|---|
| T1-C01..C06 implementados y activos por defecto | **Cumplido** | `main d4eaef8`; `software/src/auth/{password,totp,tokens,sesiones,bloqueo}.js`, `software/src/middleware/autorizacion.js` |
| Un commit mínimo por control, autor real y pie CTL/Norma | **Cumplido** | `03_commits.md`; PR #30, #32, #36, #43, #46 y #48 |
| Archivo:línea documentado por control | **Cumplido** | `02_controles/CTL-T1-C01.md` a `CTL-T1-C06.md` |
| Pruebas de cada control y regresión funcional | **Cumplido** | `04_pruebas/raw/EV-C3-ENDURE-GATE3-01_clon_limpio.log` |
| Clon limpio ejecuta tras los cambios | **Cumplido** | Clone desde GitHub en `d4eaef8`; `npm ci`, reset y suites verdes |
| Sin secretos, `.env`, debug, TODOs ni dependencias críticas | **Cumplido** | `EV-C3-ENDURE-GATE3-02_higiene.log` |
| `npm audit --omit=dev` sin altas/críticas | **Cumplido** | 0 vulnerabilidades |
| Matriz de trazabilidad completa y coherente | **Cumplido** | `matriz_trazabilidad.csv` con los seis controles en `fusionado` |
| README, `01_plan_controles.md` y `03_commits.md` listos | **Cumplido** | Este PR actualiza el estado post-merge |
| `04_pruebas/` con logs/capturas y SHA256 | **Cumplido** | `resultados.md` y evidencias `EV-C3-ENDURE-*` |
| `05_handoff_c4.md` con credenciales, TOTP y comandos | **Cumplido** | `05_handoff_c4.md` |
| SHA `v0.3-endurecimiento` congelado y publicado por el DIR | **Pendiente del DIR** | El tag no existe; `main` está en `d4eaef8` |

## 2. Verificación sobre `main d4eaef8`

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

## 3. Evidencia Gate 3

| Archivo | SHA256 |
|---|---|
| `04_pruebas/raw/EV-C3-ENDURE-GATE3-01_clon_limpio.log` | `1f553e68c67966fd4929bcf87019d519da207a81f74920782566af420a46db01` |
| `04_pruebas/raw/EV-C3-ENDURE-GATE3-02_higiene.log` | `68c75178c0bbdeae2028a5be2ece4393629cd80e9b783ad91dec2f46b05b38f8` |

## 4. Firma C3

- **Omar (`@OmarFProg`) — C3 / subdelegado de integraciones:** firma la parte
  técnica de Gate 3 sobre `main d4eaef8` el 2026-12-12.
- **Landa (`@Angellanda10`):** revisión técnica registrada en PR #46 y #48.
  No se le atribuye una firma de Gate 3 que no emitió.

## 5. Pendientes exclusivos del DIR

1. Crear el tag anotado `v0.3-endurecimiento` sobre `d4eaef8` y publicar
   release notes.
2. Cerrar #23 y #25 como completed.
3. Actualizar `ESTADO_PROYECTO.md`: Gate 3 **HECHO**, C3 **6/6 fusionados**.
4. Declarar Gate 4 desbloqueado para C4.

## 6. Límites conocidos

- **F0-08:** confirmación física de la app TOTP en teléfono pendiente; reloj
  validado contra `time.windows.com`.
- **Smoke y anti-replay:** repetir `npm run smoke` dentro de la misma ventana
  TOTP de 30 s devuelve 401 por replay. Es aislamiento del test, no un fallo
  de C02; el flujo de Gate 3 ejecuta smoke una sola vez al final.
- **Riesgos residuales de C3:** `localStorage` para tokens, sin CSP, sin rate
  limiting general; documentados en `05_handoff_c4.md`.
