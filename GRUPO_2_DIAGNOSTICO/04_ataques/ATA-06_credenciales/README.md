# ATA-06 — Credential stuffing con la contraseña compartida del seed

## Datos de la prueba

- Línea base: v0.1-repo.
- SHA de referencia: 2c33c82aa5ecff78788de273fa0df950e3c43f52.
- Control relacionado: T1-C01 y T1-C05.
- Herramienta: script `GRUPO_2_DIAGNOSTICO/scripts/ATA-06_credential_stuffing.ps1` (PowerShell + HttpClient). La versión exacta de PowerShell y del sistema queda en la cabecera del log.
- Estado: ejecución del 10-12-2026 registrada; resultado no concluyente por errores internos HTTP 500.

## Objetivo

Medir cuántas cuentas se comprometen probando una sola contraseña filtrada contra la lista de usuarios, y si el sistema lo detecta o bloquea.

## Preparación y procedimiento

- Estado inicial: el script ejecuta `docker exec sga_iam_app node db/reset.js` con `-Reset` (el mismo comando que usan `.\iniciar.ps1 -Reset` y `bash iniciar.sh --reset`).
- Lista: `scripts/wordlists/ATA-06_usuarios.txt` (12 correos ficticios del seed).
- Contraseña probada: la contraseña compartida documentada en `GRUPO_1_DEFINICION_SOFTWARE/08_usuarios_prueba.md` (no se imprime en el log).
- Peticiones: 12 `POST /api/auth/login`, una por correo.

Comando exacto (desde la raíz del repositorio):

```powershell
.\GRUPO_2_DIAGNOSTICO\scripts\ATA-06_credential_stuffing.ps1 -Reset
```

C4 repite el mismo comando sobre `v0.3-endurecimiento` añadiendo
`-Celula C4 -Fase VERIF -Momento DESPUES -TagReferencia v0.3-endurecimiento -DirSalida <carpeta despues>`.

## Criterio de lectura

Hay debilidad por cada cuenta que recibe `accessToken`. Un 200 con `mfa_required` no cuenta como acceso.

## Resultado observado

La ejecución produjo 12 respuestas HTTP 500. El CSV crudo conserva el resumen automático; su valor de cero accesos no demuestra que se hayan rechazado correctamente las credenciales ni que exista protección efectiva.

| Métrica | Valor observado | Evidencia |
|---|---|---|
| Cuentas accedidas con la contraseña compartida | No concluyente por HTTP 500 | `raw/EV-C2-DIAG-ATA-06-ANTES-03_peticiones.csv` |
| Accesos exitosos observados | Ninguno en esta ejecución con error de servidor | `raw/EV-C2-DIAG-ATA-06-ANTES-02_powershell.log` |
| Respuestas por código HTTP | 12 de 12 respuestas HTTP 500 | `raw/EV-C2-DIAG-ATA-06-ANTES-03_peticiones.csv` |

- Fecha y hora de ejecución: 10-12-2026 16:11:39 a 16:12:04 UTC-05:00, según el log.
- Herramienta observada: PowerShell 5.1.26100.9818 y System.Net.Http.HttpClient.
- El log informa un árbol `software/` idéntico al tag; esto no demuestra por sí solo la procedencia de toda la imagen en ejecución.
- La ejecución incluyó 12 cuentas; C4 planteó una comparación de tres cuentas. Debe acordarse cómo mantener comparables los resultados.

## Evidencias

- `raw/EV-C2-DIAG-ATA-06-ANTES-02_powershell.log`: salida completa.
- `raw/EV-C2-DIAG-ATA-06-ANTES-03_peticiones.csv`: una fila por petición.
- `raw/EV-C2-DIAG-ATA-06-ANTES-05_metricas.csv`: métricas calculadas.
- Capturas guardadas: `capturas/EV-C2-DIAG-ATA-06-CAP-01.png`, `capturas/EV-C2-DIAG-ATA-06-CAP-02.png`.
- SHA-256 de archivos crudos y capturas: registrados en `../../evidencias/README.md`.

No se publican tokens ni secretos: el log usa huellas `tok#...`.

## Referencias de código

- software/src/auth/password.js:14-21 (SHA-1 sin sal: misma contraseña, mismo hash).
- software/src/auth/bloqueo.js:15-17 (sin bloqueo).

## Limitaciones

Los errores HTTP 500 impiden evaluar si el control rechaza las credenciales. El responsable del entorno debe investigar el error; conservar las evidencias originales y no presentar el cero de accesos como éxito de un control.
