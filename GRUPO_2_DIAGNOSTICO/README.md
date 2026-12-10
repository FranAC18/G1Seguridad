# GRUPO_2_DIAGNOSTICO — Célula C2

- **Integrantes indicados para C2:** Eduardo Gines y Miguel Segovia. La guía general menciona a Patricio y Miguel; el equipo debe confirmar y actualizar el registro oficial.
- **Misión:** Demostrar que la autenticación y la autorización del SGA v0.1 son vulnerables antes de los controles, con ataques reproducibles sobre el SHA congelado `v0.1-repo`.
- **Estado:** Gate 2 en curso; diagnóstico y evidencias incompletos.

## Entregables previstos (Gate 2 — `v0.2-diagnostico`)
- `01_stride.md` y `01_stride.png` / `.drawio`
- `02_matriz_riesgos.csv` (≥ 10 riesgos IAM)
- `03_plan_ataques.md` (`ATA-01..06` e `INS-01`)
- `04_ataques/ATA-01_<slug>/` a `ATA-06_<slug>/` (`README.md`, `raw/`, `capturas/`)
- `05_vulnerabilidades.md` (causa raíz `archivo:línea`)
- `06_linea_base_metricas.csv`
- `07_inspeccion_bd.md` (`INS-01`)
- `matriz_trazabilidad.csv` (filas iniciales)
- `evidencias/README.md`

## Avance del diagnóstico

Integrantes indicados: Eduardo Gines y Miguel Segovia.

Línea base de referencia: `v0.1-repo`
(`2c33c82aa5ecff78788de273fa0df950e3c43f52`).

| Archivo o carpeta | Contenido |
|---|---|
| [01_stride.md](01_stride.md) | Análisis STRIDE y fronteras de confianza |
| [01_stride.drawio](01_stride.drawio) | Diagrama editable |
| [01_stride.drawio.png](01_stride.drawio.png) | Imagen del diagrama |
| [02_matriz_riesgos.csv](02_matriz_riesgos.csv) | Riesgos y tratamientos propuestos |
| [03_plan_ataques.md](03_plan_ataques.md) | Plan de diagnóstico |
| [04_ataques](04_ataques) | Registros preparados para ATA-01 a ATA-06 |
| [05_vulnerabilidades.md](05_vulnerabilidades.md) | Hallazgos de revisión del código |
| [06_linea_base_metricas.csv](06_linea_base_metricas.csv) | Métricas y estado de medición |
| [07_inspeccion_bd.md](07_inspeccion_bd.md) | Inspección parcial de base de datos |
| [matriz_trazabilidad.csv](matriz_trazabilidad.csv) | Relación entre controles y pruebas |
| [evidencias](evidencias/README.md) | Índice de capturas y salidas |
| [08_estado_y_coordinacion.md](08_estado_y_coordinacion.md) | Avances, límites y pendientes de C2 |
| [09_guia_ejecucion_y_capturas.md](09_guia_ejecucion_y_capturas.md) | Registro de capturas y condiciones de comparación |
| [10_referencias_y_alcance.md](10_referencias_y_alcance.md) | Alcance ético y fuentes para revisión de normas |
| [scripts](scripts/README.md) | Archivos usados para documentar ATA-01..06 |

**Estado:** INS-01 y ATA-01, ATA-02, ATA-03, ATA-05 y ATA-06 tienen resultados concluyentes con evidencia. ATA-04 es parcial: falta el replay de un TOTP válido, pendiente de coordinar con C3. Una corrida previa de ATA-01 y ATA-06 dio HTTP 500 por un defecto del arnés, corregido en `scripts/comun.ps1` y repetido. Falta abrir el PR `[C2]`, la revisión externa y el tag `v0.2-diagnostico` (lo crea el DIR); Gate 2 permanece abierto hasta entonces.
