# GRUPO_3_ENDURECIMIENTO — Célula C3

- **Integrantes:** Omar (backend, subdelegado de integraciones) y Landa (frontend, dueña de CTL-T1-C02).
- **Misión:** implementar los seis controles mínimos del Tema 1 (`T1-C01..C06`) en `software/`, con un commit atribuido por control, pruebas y evidencia, sin romper el SGA.
- **Plan marco:** [`01_plan_controles.md`](01_plan_controles.md) (copia operativa de `PlanGeneralGrupo3.txt`, fases F0–F6).
- **Estado:** F0 cerrado salvo F0-08 (confirmación física de la app TOTP). Los seis controles están fusionados en `main`: C01 #32 (`9856ba6`), C02 #30 (`7b86b4b`), C03 #43 (`412cb0c`, con UI #44), C04 #46 (`d4eaef8`), C05 #36 (`61c1b3b`) y C06 #48 (`6644403`). Gate 2 cerrado con tag `v0.2-diagnostico`. #51 fusionado en `ac803ef`; el PR #52 completa SBOM, políticas y límites. Falta que el DIR fusione #52, cree `v0.3-endurecimiento` y cierre #23/#25.

## Issues de la célula

| Issue | Contenido | Rama prevista |
|---|---|---|
| [#19](https://github.com/FranAC18/G1Seguridad/issues/19) | F0 — Habilitación, gobierno y entorno | `c3/omar/docs-plan-controles` |
| [#20](https://github.com/FranAC18/G1Seguridad/issues/20) | C01 — Hash lento bcrypt y rehash | `c3/omar/feat-ctl-t1-c01-bcrypt` |
| [#21](https://github.com/FranAC18/G1Seguridad/issues/21) | C05 — Bloqueo por intentos fallidos | `c3/omar/feat-ctl-t1-c05-bloqueo` |
| [#22](https://github.com/FranAC18/G1Seguridad/issues/22) | C03 — Access corto y refresh rotativo | `c3/omar/feat-ctl-t1-c03-tokens-refresh` |
| [#23](https://github.com/FranAC18/G1Seguridad/issues/23) | C04 — Sesión única | `c3/omar/feat-ctl-t1-c04-sesion-unica` |
| [#24](https://github.com/FranAC18/G1Seguridad/issues/24) | C02 — TOTP obligatorio | `c3/landa/feat-ctl-t1-c02-totp` |
| [#25](https://github.com/FranAC18/G1Seguridad/issues/25) | C06 — RBAC y autorización por objeto | `c3/omar/feat-ctl-t1-c06-autorizacion-objeto` |

## Controles

| CTL | Control | Dueño | Estado |
|---|---|---|---|
| T1-C01 | Hash lento (bcrypt 12), rehash y política | Omar | Fusionado en `main` — #32 (`9856ba6`) |
| T1-C02 | TOTP obligatorio, QR, anti-replay | Landa | Fusionado en `main` — #30 (`7b86b4b`) |
| T1-C03 | Access <= 15 min, refresh opaco rotativo | Omar | Fusionado en `main` — #43 (`412cb0c`, incluye UI #44) |
| T1-C04 | Sesión única por usuario | Omar | Fusionado en `main` — #46 (`d4eaef8`); 7/7 con concurrencia |
| T1-C05 | Bloqueo 5/15 min, 423 + Retry-After | Omar | Fusionado en `main` — #36 (`61c1b3b`); hashes UI #40 (`7aeeb65`) |
| T1-C06 | RBAC + autorización por objeto | Omar | Fusionado en `main` — #48 (`6644403`); 15/15 + UI por rol |

## Entregables previstos (Gate 3 — `v0.3-endurecimiento`)

- `01_plan_controles.md` (este plan).
- `02_controles/CTL-T1-C01.md` a `CTL-T1-C06.md`.
- `03_commits.md` (CTL → SHA → integrante → PR → archivo:línea).
- `04_pruebas/` con logs, capturas y `resultados.md`.
- `05_handoff_c4.md` con credenciales ficticias, secretos TOTP de laboratorio y comandos.
- `06_gate3_checklist.md` con el checklist 12.1, CHK-L y salvedades.
- `07_limites_y_pendientes.md` con el análisis crítico por control y los pendientes.
- `config/` con políticas, matriz de permisos, variables de entorno y secretos TOTP ficticios.
- `config/sbom.md` y `config/sbom.csv` con el inventario de dependencias.
- `config/politicas_sesion_totp.md` con los parámetros de C02/C03/C04.
- `matriz_trazabilidad.csv` actualizada con `archivo:línea` y commit.

## Bloqueos actuales

- **Gate 2:** cerrado; tag `v0.2-diagnostico` creado y C05 fusionado en `main` (#36, `61c1b3b`). La corrección de hashes UI entró en #40 (`7aeeb65`).
- **C03:** fusionado en `main` (`412cb0c`, #43) con UI #44 y tope TTL.
- **C04:** fusionado en `main` (#46, `d4eaef8`); suite 7/7 (incluye 5 logins concurrentes → 1 sesión) y regresión completa.
- **C06:** fusionado en `main` (#48, `6644403`); suite 15/15, regresión completa y UI por rol verificada (0 llamadas a `/api/usuarios` sin ser admin).
- **Gate 3:** paquete técnico completo sobre `main f1e8cde`; pendiente del DIR el tag `v0.3-endurecimiento`, el cierre de #23/#25 y la actualización de `ESTADO_PROYECTO.md`.
- **C03/C04:** C02 quedó fusionado con las firmas de sesión de v0.1; el contrato 4.2 ya está cubierto por C03/C04.
- **F0-08:** falta la confirmación física de la app TOTP en el teléfono.
- **C04 UI:** evidencia de dos navegadores incorporada; el hallazgo SPA quedó corregido por #44, presente en `main f1e8cde`.
- **C05 UI:** evidencia incorporada en #37 (`431141f`); 4 PNG + 2 logs + README con SHA256 6/6 verificado.
- **C2:** atendido; `ATA-01..06` e `INS-01` están en `main` (`5d7c3ab`, #33).

## Reglas de trabajo

- Un control = una rama = un PR; sin push directo a `main`.
- Commits con autor real y pie `Control/Norma/Evidencia/Ataque`.
- Pruebas locales antes de pedir revisión: `npm ci`, `npm run reset`, `npm run smoke` y `npm run iam` cuando exista.
- Sin secretos, `.env`, datos reales, videos ni archivos > 5 MB.
- No se implementan controles de los Temas 2, 3, 4 o 5.
