# Bitácora de Integración y Auditoría Semanal (DIR)

Responsable: **Franklin (`@FranAC18`, DIR)** · Suplente: **Omar (Subdelegado)**

## Registro de auditorías

### Auditoría #1 — Cierre de Gate 0 y Gate 1 (`v0.1-repo`)
- **Fecha:** 2026-12-08
- **Auditor:** Franklin Acero (`@FranAC18`)
- **Checklist (§3.16):**
  - [x] Protección de `main` configurada en GitHub y evidencia JSON exportada (`00_GOBIERNO/evidencia_proteccion_main.json`)
  - [x] Sin push directo a `main` tras inicializar el repositorio (cambios entraron por PR #2, PR #4 y PR de cierre con Squash merge)
  - [x] Sin ramas > 48 h sin PR (ramas fusionadas eliminadas)
  - [x] Sin archivos > 5 MB ni videos en el repositorio
  - [x] Sin `.env`, tokens ni datos reales (validado por CI `Guardia del Repositorio`)
  - [x] `.github/CODEOWNERS` y `00_GOBIERNO/CODEOWNERS` sincronizados y cubriendo todos los directorios
  - [x] `README.md` raíz enlaza los seis índices de célula, credenciales ficticias y despliegue en 1 comando
  - [x] SGA v0.1 probado con Docker (`.\iniciar.ps1`, 36 s), `npm run smoke` (7/7) y verificación en navegador (0 errores de consola)
  - [x] Diagramas `contexto.png`, `arquitectura.png` + `.drawio` y `modelo_datos.png` generados con SHA256
  - [x] Tag y release `v0.1-repo` listos para congelar línea base para C2
  - [ ] Pendiente administrativo: completar invitaciones/aceptaciones y correos de commit de los integrantes restantes en `00_GOBIERNO/IDENTIDADES_GIT.md` y `CODEOWNERS`
- **Excepciones registradas:** `D-14` (visibilidad pública para branch protection gratuita) y `D-15` (merge admin inicial en arranque de C1) en `00_GOBIERNO/DECISIONES.md`.
