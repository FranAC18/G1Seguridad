# Bitácora de Integración y Auditoría Semanal (DIR)

Responsable: **Franklin (`@FranAC18`, DIR)** · Suplente: **Omar (Subdelegado)**

## Registro de auditorías

### Auditoría #2 — Cierre de Gate 2 (`v0.2-diagnostico`) y avance de Gate 3
- **Fecha:** 2026-12-10
- **Auditor:** Franklin Acero (`@FranAC18`)
- **Checklist (§3.16):**
  - [x] Tag y release oficial **`v0.2-diagnostico`** publicado sobre `5d7c3ab` (PR #33 de C2: STRIDE, riesgos, `ATA-01..06` e `INS-01` sobre `v0.1-repo`)
  - [x] Controles C3 fusionados con CI en verde: `T1-C01` (#32 bcrypt 12), `T1-C02` (#30 TOTP obligatorio) y `T1-C05` (#36 bloqueo 5 fallos / 15 min + UI 423 #34 + evidencias #37)
  - [x] PR duplicado #35 cerrado sin fusionar
  - [x] Sin archivos > 5 MB ni videos en el historial; sin `.env` ni secretos (CI `Guardia del Repositorio` en verde en `61c1b3b`)
  - [x] `.github/CODEOWNERS` y `00_GOBIERNO/CODEOWNERS` sincronizados con 9 de 10 colaboradores activos
  - [x] Evidencia de protección de `main` actualizada en `00_GOBIERNO/evidencia_proteccion_main.json` (`D-21`)
  - [ ] Autores con commits en `main` hasta la fecha: **5/10** (`FranAC18`, `Alava2003`, `miguel2004-ctrl`, `OmarFProg`, `Angellanda10`); faltan commits de Jefferson, Patricio, Jordy (`@JordyAC` aún pendiente aceptar invitación), Bryan y Alex
  - [ ] Rama remota ya integrada a limpiar por C3: `origin/c3/landa/fix-ctl-t1-c05-ui-423`
- **Siguiente hito:** completar `T1-C03`, `T1-C04` y `T1-C06` para cerrar **Gate 3 (`v0.3-endurecimiento`)**.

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
