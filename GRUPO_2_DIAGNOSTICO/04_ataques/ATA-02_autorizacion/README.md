# ATA-02 — IDOR/BOLA sobre recursos de otro usuario

## Datos de la prueba

- Línea base: v0.1-repo.
- SHA de referencia: 2c33c82aa5ecff78788de273fa0df950e3c43f52.
- Control relacionado: T1-C06.
- Herramienta: script `GRUPO_2_DIAGNOSTICO/scripts/ATA-02_idor_bola.ps1` (PowerShell + HttpClient). La versión exacta de PowerShell y del sistema queda en la cabecera del log.
- Estado: ejecución registrada el 10-12-2026; pendiente de revisión independiente y de evidencia posterior de C4.

## Objetivo

Comprobar si una cuenta de estudiante puede leer o modificar recursos de otro estudiante, o recursos reservados al administrador, solo cambiando el identificador de la URL.

## Preparación y procedimiento

- Estado inicial: el script ejecuta `docker exec sga_iam_app node db/reset.js` con `-Reset` (el mismo comando que usan `.\iniciar.ps1 -Reset` y `bash iniciar.sh --reset`).
- Actor A: `estudiante1@example.test` (id 7). Víctima B: `estudiante2@example.test` (id 8). Administrador: id 1.
- Control (propios de A): `GET /api/auth/perfil`, `GET /api/notas/1`.
- Objetivos (7): `GET /api/notas/2`, `PUT /api/notas/2`, `GET /api/matriculas/2`, `GET /api/usuarios/8`, `GET /api/usuarios/1`, `GET /api/usuarios`, `GET /api/auditoria`.
- Payload del `PUT`: `{"parcial_1":6.00,"parcial_2":6.50,"observacion":"Requiere refuerzo en control de acceso"}` (los mismos valores que la nota 2 en el seed; si se acepta, el dato no cambia).

Comando exacto (desde la raíz del repositorio):

```powershell
.\GRUPO_2_DIAGNOSTICO\scripts\ATA-02_idor_bola.ps1 -Reset
```

C4 repite el mismo comando sobre `v0.3-endurecimiento` añadiendo
`-Celula C4 -Fase VERIF -Momento DESPUES -TagReferencia v0.3-endurecimiento -DirSalida <carpeta despues>`.

## Criterio de lectura

Hay debilidad por cada objetivo que responde 2xx. El log muestra además el `estudiante_id` devuelto por `GET /api/notas/2` para probar que el dato es de B.

## Resultado observado

La salida registra siete casos clasificados por el script como ajenos o reservados; los siete respondieron HTTP 200. Esta cuenta incluye operaciones y recursos administrativos, por lo que se interpreta como siete casos, no necesariamente siete recursos distintos.

| Métrica | Valor observado | Evidencia |
|---|---|---|
| Casos ajenos o reservados con HTTP 200 | 7 de 7 | `raw/EV-C2-DIAG-ATA-02-ANTES-03_peticiones.csv` |
| Petición de escritura sobre nota ajena | HTTP 200 con datos de la nota en la respuesta | `raw/EV-C2-DIAG-ATA-02-ANTES-03_peticiones.csv` |
| Códigos HTTP de los siete casos | 200 en cada caso | `raw/EV-C2-DIAG-ATA-02-ANTES-03_peticiones.csv` |

- Fecha y hora de ejecución: 10-12-2026 16:01:11 a 16:01:15 UTC-05:00, según el log.
- Herramienta observada: PowerShell 5.1.26100.9818 y System.Net.Http.HttpClient.
- El log informa un árbol `software/` idéntico al tag de referencia; esto no demuestra por sí solo la procedencia de toda la imagen en ejecución.

## Evidencias

- `raw/EV-C2-DIAG-ATA-02-ANTES-02_powershell.log`: salida completa.
- `raw/EV-C2-DIAG-ATA-02-ANTES-03_peticiones.csv`: una fila por petición.
- `raw/EV-C2-DIAG-ATA-02-ANTES-05_metricas.csv`: métricas calculadas.
- Capturas guardadas: `capturas/EV-C2-DIAG-ATA-02-CAP-01.png`, `capturas/EV-C2-DIAG-ATA-02-CAP-02.png`.
- SHA-256 de archivos crudos y capturas: registrados en `../../evidencias/README.md`.

No se publican tokens ni secretos: el log usa huellas `tok#...`.

## Referencias de código

- software/src/middleware/autorizacion.js:13-25 (`requerirRoles` y `verificarPropiedadRecurso` llaman a `next()` sin comprobar).
- software/src/routes/notas.routes.js:33 y 108; matriculas.routes.js:30; usuarios.routes.js:12 y 26; auditoria.routes.js:12.

## Observación estática previa

Evidencia de revisión del código: ../../evidencias/EV-C2-CODIGO-01.png.

## Limitaciones

El envío de escritura utilizó los mismos valores del seed; la respuesta 200 confirma la aceptación de la solicitud, pero por sí sola no demuestra un cambio persistente en los valores de la nota. Algunas respuestas del log están recortadas. La evaluación después del endurecimiento corresponde a C4.
