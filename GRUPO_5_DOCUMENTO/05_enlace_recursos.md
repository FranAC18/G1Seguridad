# 05 — Enlace a la Carpeta de Recursos Extra y Prueba de Acceso (C5)

- **Responsable de verificación (C5):** Bryan Andrade (`@papasfritasdev`)
- **Responsable de carpeta Drive (C4/C6):** Jordan Álava (`@Alava2003`)
- **Ubicación en el informe:** Sección 8 (*Enlace a la carpeta de recursos extra*, al final de `GRUPO_5_DOCUMENTO/informe/secciones/08_enlace_recursos.tex`).

## 1. Enlaces oficiales

- **Google Drive (`Grupo1_IAM_Recursos`):** https://drive.google.com/drive/folders/13Oz4PcNFrATAxhaj2f4HQ_i0S_E9LtT0?usp=sharing
- **Repositorio GitHub (código fuente, historial de commits y evidencias):** https://github.com/FranAC18/G1Seguridad

## 2. Contenido verificado

| Ubicación | Contenido | Estado |
|---|---|---|
| Drive `01_evidencias_c4/` | Evidencias completas de C4 (`02_antes_despues/` con capturas PNG en alta resolución, logs crudos PowerShell, CSV de peticiones/métricas) e `indice_evidencias_c4.csv` con hashes SHA-256. | Cargado (verificado en `evidencias/README.md`) |
| Drive `02_videos/` | Videos cortos de demostración y evidencia de los ataques antes/después (alojados en Drive conforme a la regla `R-08`, fuera de Git). | En carga por responsable de recursos |
| GitHub (`v0.4-verificacion`) | Código fuente endurecido (`software/`), diagramas editables `.drawio`/`.mmd`, scripts PowerShell `ATA-01..06`, pruebas C3 (69/69), fuentes LaTeX y diapositivas (`02_diapositivas.pptx`). | Publicado en `main` |

## 3. Registro de pruebas de acceso en ventana de incógnito

| Fecha | Evaluador | Modo / navegador | Resultado observado | Permisos confirmados |
|---|---|---|---|---|
| 2026-12-12 | Jordan Álava (`@Alava2003`) | Ventana de incógnito + API Drive (`evidencias/README.md`) | Abre sin pedir inicio de sesión; `01_evidencias_c4/` visible | Cualquier persona con el enlace (lectura) |
| *Pendiente de firma* | Bryan Andrade (`@papasfritasdev`) | Ventana de incógnito (antes de `v0.9-documento`) | `[ ] Confirmar apertura en incógnito desde el PDF final compilado` | Lectura sin credenciales adicionales |
