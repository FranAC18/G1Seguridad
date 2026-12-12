# 01 — Estructura del Informe Final (C5)

- **Proyecto:** Auditoría y endurecimiento de la seguridad de un software propio — Tema 1: Gestión de Identidad y Accesos (IAM)
- **Software auditado:** Sistema de Gestión Académica (SGA)
- **Plantilla oficial:** `acmart` (`sigconf`, dos columnas), compilada en **Overleaf** sin modificar `acmart.cls`
- **Límite de páginas:** **≤ 20 páginas** (referencia del informe de medio ciclo; verificar en Overleaf al compilar)
- **Política de IA:** **≤ 10 % en Compilatio** (toda la prosa académica en `informe/secciones/*.tex` se redacta con palabras propias; sin párrafos generados por IA)
- **Responsables C5:**
  - **Bryan Andrade:** Estructura LaTeX, `main.tex`, figuras, tablas, listados de código, auditoría de trazabilidad, integración de referencias, compilación en Overleaf y prueba del enlace de recursos en incógnito.
  - **Alex Lema:** Referencias bibliográficas en APA 7 (`referencias.bib`), `03_checklist_formato.md`, actualización de `00_GOBIERNO/REGISTRO_IA.md` y ejecución de Compilatio (`04_compilatio/` y `06_compilatio/`).

## Mapeo de los 8 contenidos obligatorios (Guía §6)

| # | Contenido obligatorio (Guía §6) | Archivo LaTeX | Tablas / Figuras / Listados | Fuente real en el repositorio | Presupuesto págs. | Estado |
|---:|---|---|---|---|---:|---|
| 0 | Título, autores (10 integrantes ESPOCH), Resumen, CCS Concepts, Keywords e Introducción | `informe/main.tex`, `informe/secciones/00_resumen_intro.tex` | `tab10_roles_equipo.tex` | `README.md`, `00_GOBIERNO/IDENTIDADES_GIT.md`, `guia §1 y §5` | 1,5 | Esqueleto listo (falta 1 dato de autor: Landa; prosa pendiente) |
| 1 | Descripción del software elegido: propósito, arquitectura (diagrama) y tecnologías | `informe/secciones/01_descripcion_software.tex` | `tab01_stack_sga.tex`, `tab02_roles_permisos.tex`, `fig01_contexto_sga.png`, `fig02_arquitectura_sga.png`, `fig03_modelo_datos_sga.png` | `GRUPO_1_DEFINICION_SOFTWARE/01..08`, `matriz_roles.csv`, `diagramas/` | 2,5 | Tablas y figuras listas; prosa pendiente |
| 2 | Modelo de amenazas STRIDE y matriz de riesgos | `informe/secciones/02_stride_riesgos.tex` | `tab03_stride_iam.tex`, `tab04_matriz_riesgos.tex`, `fig04_stride_iam.png` | `GRUPO_2_DIAGNOSTICO/01_stride.md`, `01_stride.drawio.png`, `02_matriz_riesgos.csv` | 2,0 | Tablas y figura listas; prosa pendiente |
| 3 | Diagnóstico inicial: ataques realizados, herramientas y resultados, con capturas | `informe/secciones/03_diagnostico_inicial.tex` | `tab05_diagnostico_linea_base.tex`, `fig05..fig08` | `GRUPO_2_DIAGNOSTICO/03..07`, `04_ataques/ATA-01..06`, `scripts/` | 2,5 | Tabla y capturas listas; prosa pendiente |
| 4 | Controles implementados: fragmento de código (`archivo:línea`), explicación normativa propia e integrante responsable | `informe/secciones/04_controles_implementados.tex` | `tab06_alineacion_normativa.tex`, `tab07_controles_commits.tex`, `listados/ctl_c01..c06.js`, `fig09..fig12` | `GRUPO_3_ENDURECIMIENTO/02_controles/`, `03_commits.md`, `software/src/` | 4,5 | Tablas, listados y capturas listos; prosa pendiente |
| 5 | Verificación: repetición de los ataques y comparación antes/después (con métricas) | `informe/secciones/05_verificacion.tex` | `tab08_verificacion_comparativa.tex`, capturas DESPUÉS de C4 | `GRUPO_4_VERIFICACION/02_antes_despues/`, `03_metricas_comparativas.csv`, `04_tabla_comparativa.md` | 2,5 | **Bloqueado por Gate 4 (C4)** — tabla precargada con ANTES |
| 6 | Matriz de trazabilidad (Guía §8) | `informe/secciones/06_matriz_trazabilidad.tex` | `tab09_matriz_trazabilidad.tex` | `GRUPO_4_VERIFICACION/matriz_trazabilidad.csv`, `GRUPO_3_ENDURECIMIENTO/03_commits.md` | 1,5 | Precargada con C1–C3; falta consolidación C4 |
| 7 | Conclusiones, limitaciones encontradas, declaración ética y referencias | `informe/secciones/07_conclusiones_limitaciones.tex`, `informe/referencias.bib` | — | `GRUPO_3_ENDURECIMIENTO/05_handoff_c4.md`, `GRUPO_4_VERIFICACION/05_riesgo_residual.md`, `00_GOBIERNO/DECISIONES.md` (D-13) | 1,5 | Base normativa `.bib` lista; faltan refs de Alex y prosa |
| 8 | Enlace de acceso a la carpeta de recursos extra (al final del informe) | `informe/secciones/08_enlace_recursos.tex` | Tabla de estructura Drive (`Grupo1_IAM_Recursos`) | `GRUPO_5_DOCUMENTO/05_enlace_recursos.md` (enlace entregado por Jordan) | 0,5 | **Pendiente de enlace Drive de Jordan** |

**Total presupuestado:** ~19,0 páginas (dentro del límite de **20 páginas**).

## Convención de trabajo en Overleaf y GitHub

1. **Carpeta autocontenida:** `GRUPO_5_DOCUMENTO/informe/` incluye una copia intacta de `acmart.cls` y los estilos bibliográficos para subirla directamente a Overleaf y compilar sin errores de ruta.
2. **Modularidad:** Cada apartado vive en `informe/secciones/*.tex`, las tablas en `informe/tablas/*.tex`, las figuras en `informe/figuras/` y los fragmentos reales de código en `informe/listados/`.
3. **Sincronización:** Al finalizar cada bloque de redacción en Overleaf, se descargan los `.tex` actualizados al repositorio local, se verifica ausencia de TODOs/rutas locales y se abre PR en rama `c5/bryan/...`.
