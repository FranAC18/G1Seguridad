# Bitácora de Integración y Auditoría Semanal (DIR)

Responsable: **Franklin (DIR)** · Suplente: **Omar (Subdelegado)**

## Registro de auditorías

### Auditoría #0 — Inicialización (Gate 0)
- **Fecha:** 2026-12-08
- **Auditor:** Franklin
- **Checklist (§3.16):**
  - [ ] Protección de `main` configurada en GitHub y captura guardada en `00_GOBIERNO/`
  - [ ] Sin push directo a `main`
  - [ ] Sin ramas > 48 h sin PR
  - [ ] 10 identidades reales verificadas en `IDENTIDADES_GIT.md` y `git log`
  - [x] Sin archivos > 5 MB ni videos en el repositorio local
  - [x] Sin `.env`, tokens ni datos reales
  - [x] `CODEOWNERS` cubre los seis directorios, `software/`, `plantilla/` y `evidencias/`
  - [ ] Tags creados según Gates cerrados (`v0.1-repo` pendiente de Gate 1)
  - [x] `README.md` raíz enlaza los seis índices de célula
  - [x] Workflow de guardia CI (`.github/workflows/guardia-repo.yml`) instalado
- **Hallazgos / Pendientes:**
  - Falta crear el repositorio remoto en la organización de GitHub, completar los usuarios reales en `CODEOWNERS` e `IDENTIDADES_GIT.md` y aplicar el script `00_GOBIERNO/scripts/configurar_github.ps1`.
