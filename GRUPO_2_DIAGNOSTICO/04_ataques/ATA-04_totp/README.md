# ATA-04 — Bypass del segundo factor TOTP

## Datos de la prueba

- Línea base: v0.1-repo.
- SHA de referencia: 2c33c82aa5ecff78788de273fa0df950e3c43f52.
- Control relacionado: T1-C02.
- Herramienta: script `GRUPO_2_DIAGNOSTICO/scripts/ATA-04_bypass_totp.ps1` (PowerShell + HttpClient). La versión exacta de PowerShell y del sistema queda en la cabecera del log.
- Estado: ejecución parcial registrada el 10-12-2026; prueba de un TOTP real y comparación con C4 pendientes.

## Objetivo

Comprobar si el login entrega sesión solo con contraseña y si un mismo código se acepta dos veces.

## Preparación y procedimiento

- Estado inicial: el script ejecuta `docker exec sga_iam_app node db/reset.js` con `-Reset` (el mismo comando que usan `.\iniciar.ps1 -Reset` y `bash iniciar.sh --reset`).
- Cuenta: `estudiante5@example.test` (id 11).
- Paso 1: login sin `codigoTotp`.
- Paso 2: dos inicios de sesión con el mismo valor arbitrario en `codigoTotp`. No se demuestra que el valor se haya validado.
- Para v0.3 está pendiente acordar con C3 y C4 la preparación de una cuenta enrolada y las condiciones de comparación.

Comando exacto (desde la raíz del repositorio):

```powershell
.\GRUPO_2_DIAGNOSTICO\scripts\ATA-04_bypass_totp.ps1 -Reset
```

C4 repite el mismo comando sobre `v0.3-endurecimiento` añadiendo
`-Celula C4 -Fase VERIF -Momento DESPUES -TagReferencia v0.3-endurecimiento -DirSalida <carpeta despues>`.

## Criterio de lectura

El acceso sin código confirma que no se exigió TOTP a esta cuenta no enrolada. Dos respuestas 200 con un valor arbitrario no demuestran aceptación ni reutilización de un TOTP válido, ni prueban el comportamiento anti-replay de una cuenta enrolada.

## Resultado observado

La ejecución usó una cuenta con `totp_habilitado: false`. La salida confirma acceso sin código y dos respuestas 200 con el mismo valor arbitrario. No se observó validación de un código TOTP real.

| Métrica | Valor observado | Evidencia |
|---|---|---|
| Acceso sin código TOTP | HTTP 200; cuenta sin enrolamiento | `raw/EV-C2-DIAG-ATA-04-ANTES-03_peticiones.csv` |
| Servidor responde mfa_required | No consta en la respuesta registrada | `raw/EV-C2-DIAG-ATA-04-ANTES-02_powershell.log` |
| Mismo valor arbitrario enviado dos veces | Dos respuestas HTTP 200; no prueba replay de un TOTP válido | `raw/EV-C2-DIAG-ATA-04-ANTES-03_peticiones.csv` |
| TOTP real y anti-replay | Pendiente de acuerdo y de ejecución con C3/C4 | |

- Fecha y hora: 10-12-2026 16:05:47 a 16:05:51 UTC-05:00, según el log.
- Herramienta observada: PowerShell 5.1.26100.9818 y System.Net.Http.HttpClient.
- El log informa un árbol `software/` idéntico al tag; esto no demuestra por sí solo la procedencia de toda la imagen en ejecución.

## Evidencias

- `raw/EV-C2-DIAG-ATA-04-ANTES-02_powershell.log`: salida completa.
- `raw/EV-C2-DIAG-ATA-04-ANTES-03_peticiones.csv`: una fila por petición.
- `raw/EV-C2-DIAG-ATA-04-ANTES-05_metricas.csv`: métricas calculadas.
- Capturas guardadas: `capturas/EV-C2-DIAG-ATA-04-CAP-01.png`, `capturas/EV-C2-DIAG-ATA-04-CAP-02.png`.
- SHA-256 de archivos crudos y capturas: registrados en `../../evidencias/README.md`.

No se publican tokens ni secretos: el log usa huellas `tok#...`.

## Referencias de código

- software/src/auth/totp.js:13-19 (`requiereTotp` devuelve false; `verificarCodigoTotp` devuelve true).
- software/src/routes/auth.routes.js:63-72.

## Estado observado en la base de datos

La consulta agrupada de `totp_habilitado` devolvió `f` para las
12 cuentas en el momento de la inspección (psql 16.16).
Evidencia: ../../evidencias/EV-C2-TOTP-01.png.

## Coordinación con C3 y C4

El enrolamiento y el procedimiento de comparación permanecen pendientes de confirmación con C3 y C4. Una cuenta enrolada y un código TOTP válido cambiarían las condiciones iniciales y el valor enviado frente a esta ejecución; esa diferencia debe acordarse y documentarse. No hay constancia de un acuerdo cerrado.

## Limitaciones

El resultado se limita a una cuenta sin TOTP habilitado y a un valor arbitrario. No demuestra bypass de un segundo factor activo ni reutilización de un TOTP válido. La ausencia de un prompt por sí sola no demuestra validación o rechazo del campo.
