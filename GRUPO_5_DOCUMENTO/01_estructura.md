# 01 — Estructura del Informe Final (C5)

- **Proyecto:** Auditoría y endurecimiento de la seguridad de un software propio — Tema 1: Gestión de Identidad y Accesos (IAM)
- **Software auditado:** Sistema de Gestión Académica (SGA)
- **Plantilla oficial:** `acmart` (`sigconf`, dos columnas), compilada en **Overleaf** sin modificar `acmart.cls`
- **Límite de páginas:** **≤ 20 páginas** (referencia del informe de medio ciclo; verificar al compilar en Overleaf)
- **Política de IA:** **≤ 10 % en Compilatio** (el borrador técnico se somete a Compilatio y edición/reescritura con Alex antes de `v0.9-documento`)
- **Responsables C5:**
  - **Bryan Andrade:** Estructura LaTeX, `main.tex`, figuras, tablas, listados, redacción e integración completa de secciones, auditoría de trazabilidad, compilación en Overleaf, `03_checklist_formato.md` y prueba del enlace en incógnito (`05_enlace_recursos.md`).
  - **Alex Lema:** Referencias bibliográficas APA 7 (`referencias.bib`), evaluación en Compilatio (`04_compilatio/` y `06_compilatio/`) y corrección de pasajes marcados.

## Mapeo de los 8 contenidos obligatorios (Guía §6)

| # | Contenido obligatorio (Guía §6) | Archivo LaTeX | Tablas / Figuras / Listados | Fuente real en el repositorio | Presupuesto págs. | Estado |
|---:|---|---|---|---|---:|---|
| 0 | Título, 10 autores ESPOCH, Resumen, CCS Concepts, Keywords e Introducción | `informe/main.tex`, `secciones/00_resumen.tex`, `secciones/00_introduccion.tex` | `tab10_roles_equipo.tex` | `README.md`, `00_GOBIERNO/IDENTIDADES_GIT.md`, Guía §1 y §5 | 1,5 | Borrador completo |
| 1 | Descripción del software elegido: propósito, arquitectura (diagrama) y tecnologías | `secciones/01_descripcion_software.tex` | `tab01`, `tab02`, `fig01`–`fig03` | `GRUPO_1_DEFINICION_SOFTWARE/01..08`, `matriz_roles.csv`, `diagramas/` | 2,5 | Borrador completo |
| 2 | Modelo de amenazas STRIDE y matriz de riesgos | `secciones/02_stride_riesgos.tex` | `tab03`, `tab04`, `fig04` (alta res.) | `GRUPO_2_DIAGNOSTICO/01_stride.md`, `02_matriz_riesgos.csv`, `GRUPO_6_DIFUSION/recursos/` | 2,0 | Borrador completo |
| 3 | Diagnóstico inicial: ataques realizados, herramientas y resultados, con capturas | `secciones/03_diagnostico_inicial.tex` | `tab05`, `fig05`–`fig08` | `GRUPO_2_DIAGNOSTICO/03..07`, `04_ataques/ATA-01..06`, `scripts/` | 2,5 | Borrador completo |
| 4 | Controles implementados: fragmento de código (`archivo:línea`), explicación normativa e integrante responsable | `secciones/04_controles_implementados.tex` | `tab06`, `tab07`, `listados/ctl_c01..c06.js`, `fig09`–`fig12` | `GRUPO_3_ENDURECIMIENTO/02_controles/`, `03_commits.md`, `software/src/` | 4,5 | Borrador completo |
| 5 | Verificación: repetición de ataques y comparación antes/después (con métricas) | `secciones/05_verificacion.tex` | `tab08`, `fig13`–`fig19` | `GRUPO_4_VERIFICACION/02_antes_despues/`, `03_metricas_comparativas.csv`, `04_tabla_comparativa.md` | 3,0 | Borrador completo |
| 6 | Matriz de trazabilidad (Guía §8) | `secciones/06_matriz_trazabilidad.tex` | `tab09` | `GRUPO_4_VERIFICACION/matriz_trazabilidad.csv`, `02_trazabilidad.md` | 1,5 | Borrador completo |
| 7 | Conclusiones, limitaciones encontradas, declaración ética y referencias | `secciones/07_conclusiones_limitaciones.tex`, `referencias.bib` | — | `GRUPO_4_VERIFICACION/05_riesgo_residual.md`, `00_GOBIERNO/DECISIONES.md` (D-13) | 1,5 | Borrador completo |
| 8 | Enlace de acceso a la carpeta de recursos extra (al final del informe) | `secciones/08_enlace_recursos.tex` | `tab:estructura-drive` | `evidencias/README.md`, `05_enlace_recursos.md` | 0,5 | Borrador completo |

**Total presupuestado:** ~19,5 páginas (verificar ≤ 20 páginas al compilar en Overleaf).
