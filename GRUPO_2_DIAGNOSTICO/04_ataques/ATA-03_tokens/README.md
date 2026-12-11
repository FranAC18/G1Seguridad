# ATA-03 — Reutilización de tokens después de cerrar sesión

## Datos de la prueba

- Línea base: v0.1-repo.
- SHA de referencia: 2c33c82aa5ecff78788de273fa0df950e3c43f52.
- Control relacionado: T1-C03.
- Herramienta: script `GRUPO_2_DIAGNOSTICO/scripts/ATA-03_token_tras_logout.ps1` (PowerShell + HttpClient). La versión exacta de PowerShell y del sistema queda en la cabecera del log.
- Estado: ejecución registrada el 10-12-2026; pendiente de revisión independiente y comparación posterior de C4.

## Objetivo

Comprobar si el access token y el refresh token copiados antes del logout siguen sirviendo después, y si el refresh se puede usar más de una vez.

## Preparación y procedimiento

- Estado inicial: el script ejecuta `docker exec sga_iam_app node db/reset.js` con `-Reset` (el mismo comando que usan `.\iniciar.ps1 -Reset` y `bash iniciar.sh --reset`).
- Cuenta: `estudiante4@example.test` (id 10).
- Secuencia: login → `GET /api/auth/perfil` → `POST /api/auth/logout` → replay de `GET /api/auth/perfil` con el access anterior → `POST /api/auth/refresh` con el refresh anterior (dos veces) → `GET /api/auth/perfil` con el access nuevo.
- Los tokens no se publican: el log los muestra como huella `tok#<sha256 corto>(len=N)`, suficiente para comprobar que se reutilizó el mismo token.

Comando exacto (desde la raíz del repositorio):

```powershell
.\GRUPO_2_DIAGNOSTICO\scripts\ATA-03_token_tras_logout.ps1 -Reset
```

C4 repite el mismo comando sobre `v0.3-endurecimiento` añadiendo
`-Celula C4 -Fase VERIF -Momento DESPUES -TagReferencia v0.3-endurecimiento -DirSalida <carpeta despues>`.

## Criterio de lectura

Hay debilidad si el access responde 200 tras el logout, si el refresh anterior entrega un access nuevo y si el mismo refresh se acepta dos veces. El log registra también la vida del access (`exp - iat`).

## Resultado observado

La salida registra la secuencia y sus respuestas. Los tokens se identifican mediante huellas, no se publican completos.

| Métrica | Valor observado | Evidencia |
|---|---|---|
| Código HTTP de acceso tras logout | 200 | `raw/EV-C2-DIAG-ATA-03-ANTES-03_peticiones.csv` |
| Refresh aceptado tras logout | Sí; HTTP 200 | `raw/EV-C2-DIAG-ATA-03-ANTES-03_peticiones.csv` |
| Refresh reutilizado | Dos respuestas HTTP 200 | `raw/EV-C2-DIAG-ATA-03-ANTES-03_peticiones.csv` |
| Rotación del refresh | La huella devuelta coincide con la inicial | `raw/EV-C2-DIAG-ATA-03-ANTES-02_powershell.log` |
| Vida declarada del access | `exp - iat`: 86400 segundos | `raw/EV-C2-DIAG-ATA-03-ANTES-02_powershell.log` |
| Acceso renovado tras logout | HTTP 200 | `raw/EV-C2-DIAG-ATA-03-ANTES-03_peticiones.csv` |

- Fecha y hora de ejecución: 10-12-2026 16:03:29 a 16:03:33 UTC-05:00, según el log.
- Herramienta observada: PowerShell 5.1.26100.9818 y System.Net.Http.HttpClient.
- El log informa un árbol `software/` idéntico al tag; esto no demuestra por sí solo la procedencia de toda la imagen en ejecución.

## Evidencias

- `raw/EV-C2-DIAG-ATA-03-ANTES-02_powershell.log`: salida completa.
- `raw/EV-C2-DIAG-ATA-03-ANTES-03_peticiones.csv`: una fila por petición.
- `raw/EV-C2-DIAG-ATA-03-ANTES-05_metricas.csv`: métricas calculadas.
- Capturas guardadas: `capturas/EV-C2-DIAG-ATA-03-CAP-01.png`, `capturas/EV-C2-DIAG-ATA-03-CAP-02.png`.
- SHA-256 de archivos crudos y capturas: registrados en `../../evidencias/README.md`.

No se publican tokens ni secretos: el log usa huellas `tok#...`.

## Referencias de código

- software/src/auth/sesiones.js:34-37 (`revocarSesionPorLogout` no revoca).
- software/src/middleware/autenticacion.js:12-32 (solo valida firma y expiración).
- software/src/routes/auth.routes.js:103-134 (refresh sin rotación) y software/src/auth/tokens.js:28-37 (vida 24 h / 7 d).

## Limitaciones

La vida de 86400 segundos se calculó a partir de las marcas del token; no es una observación esperando 24 horas. El resultado corresponde a la ejecución documentada; C4 debe evaluar el comportamiento posterior del control.
