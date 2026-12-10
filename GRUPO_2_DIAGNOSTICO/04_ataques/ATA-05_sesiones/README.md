# ATA-05 — Sesiones concurrentes

## Datos de la prueba

- Línea base: v0.1-repo.
- SHA de referencia: 2c33c82aa5ecff78788de273fa0df950e3c43f52.
- Control relacionado: T1-C04.
- Herramienta: script `GRUPO_2_DIAGNOSTICO/scripts/ATA-05_sesiones_concurrentes.ps1` (PowerShell + HttpClient). La versión exacta de PowerShell y del sistema queda en la cabecera del log.
- Estado: ejecución registrada el 10-12-2026; pendiente de revisión independiente y comparación posterior de C4.

## Objetivo

Comprobar cuántas sesiones quedan activas tras dos inicios de sesión de la misma cuenta y si el token de la primera sesión sigue funcionando.

## Preparación y procedimiento

- Estado inicial: el script ejecuta `docker exec sga_iam_app node db/reset.js` con `-Reset` (el mismo comando que usan `.\iniciar.ps1 -Reset` y `bash iniciar.sh --reset`).
- Cuenta: `estudiante4@example.test` (id 10). Requiere `-Reset` porque ATA-03 deja sesiones de esta cuenta.
- Dos logins seguidos con User-Agent distinto (`C2-navegador-A` y `C2-navegador-B`), después `GET /api/auth/perfil` con cada token.

Comando exacto (desde la raíz del repositorio):

```powershell
.\GRUPO_2_DIAGNOSTICO\scripts\ATA-05_sesiones_concurrentes.ps1 -Reset
```

C4 repite el mismo comando sobre `v0.3-endurecimiento` añadiendo
`-Celula C4 -Fase VERIF -Momento DESPUES -TagReferencia v0.3-endurecimiento -DirSalida <carpeta despues>`.

## Criterio de lectura

Hay debilidad si la API informa 2 sesiones activas y el token de la primera sesión responde 200 después del segundo login.

## Resultado observado

La API informó dos sesiones activas después del segundo inicio y las dos comprobaciones de perfil respondieron HTTP 200.

| Métrica | Valor observado | Evidencia |
|---|---|---|
| Sesiones activas simultáneas según la API | 2 | `raw/EV-C2-DIAG-ATA-05-ANTES-02_powershell.log` |
| Tokens que respondieron después de 2 inicios | 2 de 2; HTTP 200 | `raw/EV-C2-DIAG-ATA-05-ANTES-03_peticiones.csv` |
| Código HTTP del token de la primera sesión | 200 | `raw/EV-C2-DIAG-ATA-05-ANTES-03_peticiones.csv` |

- Fecha y hora de ejecución: 10-12-2026 16:09:24 a 16:09:27 UTC-05:00, según el log.
- Herramienta observada: PowerShell 5.1.26100.9818 y System.Net.Http.HttpClient.
- El log informa un árbol `software/` idéntico al tag; esto no demuestra por sí solo la procedencia de toda la imagen en ejecución.

## Evidencias

- `raw/EV-C2-DIAG-ATA-05-ANTES-02_powershell.log`: salida completa.
- `raw/EV-C2-DIAG-ATA-05-ANTES-03_peticiones.csv`: una fila por petición.
- `raw/EV-C2-DIAG-ATA-05-ANTES-05_metricas.csv`: métricas calculadas.
- Capturas guardadas: `capturas/EV-C2-DIAG-ATA-05-CAP-01.png`, `capturas/EV-C2-DIAG-ATA-05-CAP-02.png`.
- SHA-256 de archivos crudos y capturas: registrados en `../../evidencias/README.md`.

No se publican tokens ni secretos: el log usa huellas `tok#...`.

## Referencias de código

- software/src/auth/sesiones.js:15-22 (cada login inserta una sesión activa sin revocar las previas).
- software/src/middleware/autenticacion.js:12-32 (no consulta la tabla de sesiones).

## Limitaciones

La cifra de sesiones procede de la respuesta de la API; no se ha hecho una consulta independiente de la tabla de sesiones en esta ejecución. Los inicios registrados fueron consecutivos; no se afirma que fueran simultáneos en el mismo instante. La comparación posterior corresponde a C4.
