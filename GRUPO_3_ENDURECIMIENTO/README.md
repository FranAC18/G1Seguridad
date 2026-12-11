# GRUPO_3_ENDURECIMIENTO — Célula C3

- **Integrantes:** Omar (backend, subdelegado de integraciones) y Landa (frontend, dueña de CTL-T1-C02).
- **Misión:** implementar los seis controles mínimos del Tema 1 (`T1-C01..C06`) en `software/`, con un commit atribuido por control, pruebas y evidencia, sin romper el SGA.
- **Plan marco:** [`01_plan_controles.md`](01_plan_controles.md) (copia operativa de `PlanGeneralGrupo3.txt`, fases F0–F6).
- **Estado:** F0 cerrado salvo F0-08 (confirmación física de la app TOTP). C01, C02 y C05 están fusionados en `main`: #32 (`9856ba6`), #30 (`7b86b4b`) y #36 (`61c1b3b`). Gate 2 cerrado con tag `v0.2-diagnostico`; la corrección de hashes de la evidencia UI se fusionó en #40 (`7aeeb65`). C03 está fusionado en `main` (`412cb0c`, #43, con UI #44). C04 está publicado en `c3/omar/feat-ctl-t1-c04-sesion-unica` (PR #46), rebasado sobre `main 96c2735`, con concurrencia serializada (7/7). C06 está publicado en `c3/omar/feat-ctl-t1-c06-autorizacion-objeto` (PR #48), rebasado sobre `main 96c2735`, con suite 15/15 y UI por rol verificada.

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
| T1-C04 | Sesión única por usuario | Omar | Publicado en rama — PR #46 (`5163978`, base `96c2735`); 7/7 con concurrencia |
| T1-C05 | Bloqueo 5/15 min, 423 + Retry-After | Omar | Fusionado en `main` — #36 (`61c1b3b`); hashes UI #40 (`7aeeb65`) |
| T1-C06 | RBAC + autorización por objeto | Omar | Publicado en rama — PR #48 (`36775ec`, base `96c2735`); 15/15 + UI por rol |

## Entregables previstos (Gate 3 — `v0.3-endurecimiento`)

- `01_plan_controles.md` (este plan).
- `02_controles/CTL-T1-C01.md` a `CTL-T1-C06.md`.
- `03_commits.md` (CTL → SHA → integrante → PR → archivo:línea).
- `04_pruebas/` con logs, capturas y `resultados.md`.
- `05_handoff_c4.md` con credenciales ficticias, secretos TOTP de laboratorio y comandos.
- `config/` con políticas, matriz de permisos, variables de entorno y secretos TOTP ficticios.
- `matriz_trazabilidad.csv` actualizada con `archivo:línea` y commit.

## Bloqueos actuales

- **Gate 2:** cerrado; tag `v0.2-diagnostico` creado y C05 fusionado en `main` (#36, `61c1b3b`). La corrección de hashes UI entró en #40 (`7aeeb65`).
- **C03:** fusionado en `main` (`412cb0c`, #43) con UI #44 y tope TTL.
- **C04:** PR #46, rebasado sobre `main 96c2735` (head `5163978`); suite 7/7 con prueba concurrente y regresión completa. Pendiente: revisión de Landa y merge del DIR.
- **C06:** PR #48, rebasado sobre `main 96c2735` (head `36775ec`); suite 15/15, regresión completa y UI por rol verificada (0 llamadas a `/api/usuarios` sin ser admin); ficha, matriz de permisos y evidencias listas. Pendiente: revisión de Landa/DIR y merge del DIR.
- **C03/C04:** C02 quedó fusionado con las firmas de sesión de v0.1; el contrato 4.2 ya está cubierto por C03/C04.
- **F0-08:** falta la confirmación física de la app TOTP en el teléfono.
- **C04 UI:** captura de dos navegadores incorporada; hallazgo SPA sin redirección tras 401, corregido por #44. Integrar #44 antes de C04 en main.
- **C05 UI:** evidencia incorporada en #37 (`431141f`); 4 PNG + 2 logs + README con SHA256 6/6 verificado.
- **C2:** atendido; `ATA-01..06` e `INS-01` están en `main` (`5d7c3ab`, #33).

## Reglas de trabajo

- Un control = una rama = un PR; sin push directo a `main`.
- Commits con autor real y pie `Control/Norma/Evidencia/Ataque`.
- Pruebas locales antes de pedir revisión: `npm ci`, `npm run reset`, `npm run smoke` y `npm run iam` cuando exista.
- Sin secretos, `.env`, datos reales, videos ni archivos > 5 MB.
- No se implementan controles de los Temas 2, 3, 4 o 5.
