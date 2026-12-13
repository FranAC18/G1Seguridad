# GRUPO_4_VERIFICACION — Célula C4

- **Integrantes:** Jordy Caranqui (`@JordyAC`, pentester de verificación), Jordan Álava (`@Alava2003`, QA / evidencias / C6)
- **Misión:** Repetir `ATA-01..06` e `INS-01` sobre `v0.3-endurecimiento` (`bda48e2`) frente a la línea base `v0.1-repo` (`2c33c82`), registrar métricas comparativas, riesgo residual y trazabilidad final (Issue #66).
- **Estado:** **Verificación técnica y observaciones completadas por Jordy (`@JordyAC`) el 2026-12-12** sobre `v0.3-endurecimiento` (`ATA-01..06`, `INS-01` y pruebas complementarias `EXT-01..06`, con 11 capturas PNG y 27 archivos crudos verificables por SHA-256). **Pendiente para cierre de Gate 4 (`v0.4-verificacion`):** QA de evidencias, consolidación final de `matriz_trazabilidad.csv`, índice maestro en `evidencias/README.md`, carpeta Drive `Grupo1_IAM_Recursos` y traspaso a C5/C6 (`@Alava2003`), más publicación del tag `v0.4-verificacion` por el DIR (`@FranAC18`).

## Entregables (Gate 4 — `v0.4-verificacion`)

| Entregable | Estado | Responsable |
|---|---|---|
| [`01_plan_verificacion.md`](01_plan_verificacion.md) | Base en `main` (actualización v4 en PR #62) | Jordan / Jordy |
| [`02_antes_despues/README.md`](02_antes_despues/README.md) | **Completo** — índice con SHA-256 de 38 archivos (`ATA-01..06`, `INS-01`, `EXT-01..06`) | Jordy |
| [`03_metricas_comparativas.csv`](03_metricas_comparativas.csv) | **Completo** — 27 métricas medidas antes vs. después | Jordy |
| [`04_tabla_comparativa.md`](04_tabla_comparativa.md) | **Completo** — tabla comparativa y veredictos por control | Jordy |
| [`05_riesgo_residual.md`](05_riesgo_residual.md) | **Completo** — observaciones de verificación (`O-C4-01..04`) y riesgos residuales | Jordy |
| [`06_reportes/scripts/README.md`](06_reportes/scripts/README.md) | **Completo** — arnés modular PowerShell 5.1+ (`config_modulos.json` + 11 módulos) y `evidencias_sha.py` | Jordy / Jordan |
| [`matriz_trazabilidad.csv`](matriz_trazabilidad.csv) | **Pendiente consolidación QA** (asignado a `@Alava2003` en Issue #66) | Jordan |
