# 02 — Auditoría de Trazabilidad IAM (C5)

- **Auditor:** Bryan Andrade (C5 — `@papasfritasdev`)
- **Fecha de auditoría preliminar:** 2026-12-12
- **Estado:** **PRELIMINAR (C1–C3 verificados contra `main ac803ef`; columnas de verificación DESPUÉS pendientes de Gate 4 / C4).**
- **Regla verificada (§7.5):** Cada fila debe apuntar a un `commit SHA` existente en `main` y a un `archivo:línea` real del repositorio.

## 1. Verificación de commits en `main`

Verificado mediante `git show -s --format='%h | %an <%ae> | %ad | %s'`:

| Hito / Control | SHA en `main` | Autor registrado en Git | PR / Tag | Existencia en `main` |
|---|---|---|---|---|
| Línea base SGA (C1) | `2c33c82` | Franklin Acero Camas | `#6` / `v0.1-repo` | **VERIFICADO** |
| Diagnóstico IAM (C2) | `5d7c3ab` | Miguel Ángel Segovia Arriaga | `#33` / `v0.2-diagnostico` | **VERIFICADO** |
| `CTL-T1-C01` (Hash bcrypt 12) | `9856ba6` | OmarFProg | `#32` | **VERIFICADO** |
| `CTL-T1-C02` (TOTP RFC 6238) | `7b86b4b` | Angellanda10 | `#30` | **VERIFICADO** |
| `CTL-T1-C03` (Tokens / refresh) | `412cb0c` | OmarFProg | `#43` | **VERIFICADO** |
| `CTL-T1-C04` (Sesión única) | `d4eaef8` | OmarFProg | `#46` | **VERIFICADO** |
| `CTL-T1-C05` (Bloqueo 5/15 min) | `61c1b3b` | OmarFProg | `#36` | **VERIFICADO** |
| `CTL-T1-C06` (RBAC / IDOR) | `6644403` | OmarFProg | `#48` | **VERIFICADO** |

> **Observación de auditoría (documentada por C3 en `03_commits.md`):** Los squash commits `7b86b4b` (#30) y `61c1b3b` (#36) conservan el pie `Control/Norma/Evidencia/Ataque` en `main`; en `9856ba6` (#32), `412cb0c` (#43), `d4eaef8` (#46) y `6644403` (#48), el squash conservó el título del PR y el pie vive en los commits de rama (`refs/pull/*/head`). Pendiente constancia/waiver del DIR al etiquetar `v0.3-endurecimiento`.

## 2. Matriz de trazabilidad consolidada (estado preliminar C1–C3)

| Control | Archivo y línea (`software/`) | SHA | ISO 27002:2022 | NIST SP 800-53 Rev. 5 | NCI (CGE) | Prueba | Resultado ANTES (`v0.1-repo`, C2) | Resultado DESPUÉS (`v0.3`, C4) | Responsable C3 |
|---|---|---|---|---|---|---|---|---|---|
| `T1-C01` | `src/auth/password.js:40-111`; `src/routes/auth.routes.js:87-99` | `9856ba6` | 5.17 | IA-5(1) | 410-13 num. 3 | `INS-01`, `ATA-06` | 12 hashes SHA-1 (40 hex); 3/12 cuentas en ATA-06 (`EV-C2-INS-04`) | *Pendiente Gate 4 (C4)* | Omar |
| `T1-C02` | `src/auth/totp.js:26-281`; `src/routes/totp.routes.js:38-153` | `7b86b4b` | 8.5 | IA-2(1), IA-2(2) | 410-13 num. 3 | `ATA-04` | HTTP 200 sin código OTP (`EV-C2-DIAG-ATA-04`) | *Pendiente Gate 4 (C4)* | Landa |
| `T1-C03` | `src/auth/tokens.js:15-48`; `src/auth/sesiones.js:181-316`; `src/routes/auth.routes.js:136-184` | `412cb0c` | 8.5 | AC-12, SC-23 | 410-13 num. 12 | `ATA-03` | Access (86 400 s) y refresh 200 tras logout; refresh reutilizable (`EV-C2-DIAG-ATA-03`) | *Pendiente Gate 4 (C4)* | Omar |
| `T1-C04` | `src/auth/sesiones.js:80-147`; `src/middleware/autenticacion.js:33-40` | `d4eaef8` | 5.15 | AC-10 | 410-13 num. 2 | `ATA-05` | 2 sesiones activas simultáneas, ambas HTTP 200 (`EV-C2-DIAG-ATA-05`) | *Pendiente Gate 4 (C4)* | Omar |
| `T1-C05` | `src/auth/bloqueo.js:14-86`; `src/routes/auth.routes.js:45-56` | `61c1b3b` | 8.5 | AC-7 | 410-13 num. 3 | `ATA-01`, `ATA-06` | Sin bloqueo en 50 intentos; enumera usuario (`EV-C2-DIAG-ATA-01`) | *Pendiente Gate 4 (C4)* | Omar |
| `T1-C06` | `src/middleware/autorizacion.js:40-243`; rutas de recursos | `6644403` | 5.15, 5.18, 8.3 | AC-3, AC-6 | 410-13 num. 3-4; 410-08 num. 5 | `ATA-02` | 7/7 casos ajenos o reservados respondieron HTTP 200 (`EV-C2-DIAG-ATA-02`) | *Pendiente Gate 4 (C4)* | Omar |

## 3. Verificación pendiente al cerrar Gate 4

- [ ] Contrastar esta tabla con `GRUPO_4_VERIFICACION/matriz_trazabilidad.csv` final consolidada.
- [ ] Reemplazar los campos `*Pendiente Gate 4 (C4)*` en `02_trazabilidad.md` y en `informe/tablas/tab09_matriz_trazabilidad.tex`.
- [ ] Verificar que todos los IDs de evidencia `EV-C4-VERIF-*` existan en `evidencias/README.md` y en Drive.
