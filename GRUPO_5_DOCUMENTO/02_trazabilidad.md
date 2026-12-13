# 02 — Auditoría Final de Trazabilidad IAM (C5)

- **Auditor:** Bryan Andrade (C5 — `@papasfritasdev`)
- **Fecha de auditoría final:** 2026-12-12
- **Estado:** **COMPLETA Y CONSOLIDADA** sobre `v0.4-verificacion` (`874d4e2`).
- **Fuente consolidada transcrita a LaTeX:** `GRUPO_4_VERIFICACION/matriz_trazabilidad.csv` → `GRUPO_5_DOCUMENTO/informe/tablas/tab09_matriz_trazabilidad.tex`.
- **Regla verificada (§7.5):** El 100 % de las filas apunta a un `commit SHA` real en `main`, a rutas `archivo:línea` existentes en `software/` y a archivos de evidencia `EV-C2-*` y `EV-C4-*` presentes en el repositorio.

## 1. Verificación de tags y commits en `main`

Verificado mediante `git tag -l` y `git show -s --format='%h | %an <%ae> | %ad | %s'`:

| Hito / Control | Tag / PR | SHA en `main` | Autor registrado en Git | Verificación |
|---|---|---|---|---|
| Línea base SGA (C1) | `v0.1-repo` (#6) | `2c33c82` | Franklin Acero Camas | **VERIFICADO** |
| Diagnóstico IAM (C2) | `v0.2-diagnostico` (#33) | `5d7c3ab` | Miguel Ángel Segovia Arriaga | **VERIFICADO** |
| `CTL-T1-C01` (Hash bcrypt 12) | #32 | `9856ba6` | OmarFProg | **VERIFICADO** |
| `CTL-T1-C02` (TOTP RFC 6238) | #30 | `7b86b4b` | Angellanda10 | **VERIFICADO** |
| `CTL-T1-C03` (Tokens / refresh) | #43 | `412cb0c` | OmarFProg | **VERIFICADO** |
| `CTL-T1-C04` (Sesión única) | #46 | `d4eaef8` | OmarFProg | **VERIFICADO** |
| `CTL-T1-C05` (Bloqueo 5/15 min) | #36 | `61c1b3b` | OmarFProg | **VERIFICADO** |
| `CTL-T1-C06` (RBAC / IDOR) | #48 | `6644403` | OmarFProg | **VERIFICADO** |
| Cierre Gate 3 (C3) | `v0.3-endurecimiento` (#52) | `bda48e2` | OmarFProg | **VERIFICADO** |
| Verificación Gate 4 (C4) | `v0.4-verificacion` | `874d4e2` | Jordy / Jordan / Franklin | **VERIFICADO** |

> **Constancia de auditoría:** Los squash commits `7b86b4b` (#30) y `61c1b3b` (#36) conservan el pie `Control/Norma/Evidencia/Ataque` en `main`; en `9856ba6` (#32), `412cb0c` (#43), `d4eaef8` (#46) y `6644403` (#48) el pie completo se conserva en los commits de rama (`refs/pull/*/head`), con salvedad registrada por el DIR en #52.

## 2. Matriz de trazabilidad consolidada (6/6 controles verificados)

| Control | Archivo y línea (`software/`) | SHA | ISO 27002:2022 | NIST SP 800-53 Rev. 5 | NCI (CGE) | Prueba | Resultado ANTES (`v0.1-repo`, C2) | Resultado DESPUÉS (`v0.3-endurecimiento`, C4) | Veredicto |
|---|---|---|---|---|---|---|---|---|---|
| `T1-C01` | `src/auth/password.js:40-111`; `src/routes/auth.routes.js:87-99`; `src/config/env.js:65` | `9856ba6` | 5.17 | IA-5(1) | 410-13 num. 3 | `INS-01`, `ATA-06` | 12 hashes SHA-1 (40 hex); 3/12 cuentas en ATA-06 (`EV-C2-INS-04`) | 12 hashes `$2b$12$` (60 car.); 0/12 cuentas (`EV-C4-VERIF-INS-01`, `ATA-06`) | **Mitigado** |
| `T1-C02` | `src/auth/totp.js:26-281`; `src/routes/totp.routes.js:38-153`; `src/routes/auth.routes.js:108-125` | `7b86b4b` | 8.5 | IA-2(1), IA-2(2) | 410-13 num. 3 | `ATA-04` | HTTP 200 sin OTP; replay no medible (`EV-C2-DIAG-ATA-04`) | Sin código → `mfa_required` sin token; OTP reutilizado → `401`; cuenta nueva exige enrolamiento (`EV-C4-VERIF-ATA-04`) | **Mitigado** *(O-C4-03)* |
| `T1-C03` | `src/auth/tokens.js:15-48`; `src/auth/sesiones.js:181-316`; `src/routes/auth.routes.js:136-184`; `src/middleware/autenticacion.js:13-56` | `412cb0c` | 8.5 | AC-12, SC-23 | 410-13 num. 12 | `ATA-03`, `EXT-06` | Access 86 400 s y refresh 200 tras logout (`EV-C2-DIAG-ATA-03`) | Access 900 s; access y refresh 401 tras logout; replay revoca familia (`EV-C4-VERIF-ATA-03`, `EXT-06`) | **Mitigado** |
| `T1-C04` | `src/auth/sesiones.js:80-147`; `src/routes/totp.routes.js:104-121`; `src/middleware/autenticacion.js:33-40` | `d4eaef8` | 5.15 | AC-10 | 410-13 num. 2 | `ATA-05` | 2 sesiones activas; 2/2 tokens HTTP 200 (`EV-C2-DIAG-ATA-05`) | 1 sesión activa; primer token 401 y segundo 200 (`EV-C4-VERIF-ATA-05`) | **Mitigado** |
| `T1-C05` | `src/auth/bloqueo.js:14-86`; `src/routes/auth.routes.js:45-56`; `src/config/env.js:67-70` | `61c1b3b` | 8.5 | AC-7 | 410-13 num. 3 | `ATA-01`, `ATA-06` | Sin bloqueo en 50 intentos; acceso en pos. 50 (`EV-C2-DIAG-ATA-01`) | HTTP 423 desde intento 6 (5 × 401, 45 × 423); clave válida rechazada (`EV-C4-VERIF-ATA-01`) | **Mitigado** *(O-C4-01, O-C4-02, O-C4-04)* |
| `T1-C06` | `src/middleware/autorizacion.js:40-243`; rutas de recursos y UI por rol | `6644403` | 5.15, 5.18, 8.3 | AC-3, AC-6 | 410-13 num. 3-4; 410-08 num. 5 | `ATA-02`, `EXT-01..03` | 7/7 casos ajenos respondieron HTTP 200 (`EV-C2-DIAG-ATA-02`) | 0/7 accesibles; todos HTTP 403 sin datos; listados filtrados (`EV-C4-VERIF-ATA-02`, `EXT-01..05`) | **Mitigado** |

## 3. Checklist de auditoría C5 (cerrado)

- [x] Contrastada al 100 % con `GRUPO_4_VERIFICACION/matriz_trazabilidad.csv`.
- [x] Transcrita sin alteraciones a `GRUPO_5_DOCUMENTO/informe/tablas/tab09_matriz_trazabilidad.tex`.
- [x] Todos los SHAs existen en `main` y todos los `archivo:línea` existen en `software/src/`.
- [x] Todos los archivos `EV-C2-*` y `EV-C4-*` existen en el repositorio y están indexados en `GRUPO_4_VERIFICACION/06_reportes/indice_evidencias_c4.csv`.
