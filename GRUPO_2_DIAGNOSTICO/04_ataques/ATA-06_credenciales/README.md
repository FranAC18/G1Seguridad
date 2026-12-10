# ATA-06 — Credential stuffing con la contraseña compartida del seed

## Datos de la prueba

- Línea base: v0.1-repo.
- SHA de referencia: 2c33c82aa5ecff78788de273fa0df950e3c43f52.
- Control relacionado: T1-C01 y T1-C05.
- Herramienta: script `GRUPO_2_DIAGNOSTICO/scripts/ATA-06_credential_stuffing.ps1` (PowerShell + HttpClient). La versión exacta de PowerShell y del sistema queda en la cabecera del log.
- Estado: ejecución del 10-12-2026 registrada; resultado concluyente.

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

La contraseña compartida del seed abre 3 de las 12 cuentas (`docente3`, `estudiante2` y `estudiante3`), que entregan `accessToken` (HTTP 200). Las otras 9 responden 401. El sistema no detecta ni bloquea el ataque.

| Métrica | Valor observado | Evidencia |
|---|---|---|
| Cuentas accedidas con la contraseña compartida | 3 de 12 | `raw/EV-C2-DIAG-ATA-06-ANTES-02_powershell.log` |
| Cuentas comprometidas (detalle) | docente3, estudiante2, estudiante3 | `raw/EV-C2-DIAG-ATA-06-ANTES-02_powershell.log` |
| Respuestas por código HTTP | HTTP 200: 3; HTTP 401: 9 (de 12 intentos) | `raw/EV-C2-DIAG-ATA-06-ANTES-03_peticiones.csv` |

- Fecha y hora de ejecución: 10-12-2026, 17:44:20 a 17:44:23, UTC-05:00, según el log.
- Herramienta observada: PowerShell 5.1.26100.10248 y System.Net.Http.HttpClient.
- El log informa un árbol `software/` idéntico al tag; esto no demuestra por sí solo la procedencia de toda la imagen en ejecución.
- La ejecución incluyó 12 cuentas; C4 planteó una comparación de tres cuentas. Debe acordarse cómo mantener comparables los resultados.

## Evidencias

- `raw/EV-C2-DIAG-ATA-06-ANTES-02_powershell.log`: salida completa.
- `raw/EV-C2-DIAG-ATA-06-ANTES-03_peticiones.csv`: una fila por petición.
- `raw/EV-C2-DIAG-ATA-06-ANTES-05_metricas.csv`: métricas calculadas.
- Capturas: `capturas/EV-C2-DIAG-ATA-06-CAP-01.png` y `-CAP-02.png` corresponden a la ejecución previa (HTTP 500); deben retomarse de la ejecución corregida.
- SHA-256 de archivos crudos y capturas: registrados en `../../evidencias/README.md`.

No se publican tokens ni secretos: el log usa huellas `tok#...`.

## Referencias de código

- software/src/auth/password.js:14-21 (SHA-1 sin sal: misma contraseña, mismo hash).
- software/src/auth/bloqueo.js:15-17 (sin bloqueo).

## Nota sobre una ejecución previa (corrección hacia adelante)

Una ejecución anterior (10-12-2026, ~16:11) devolvió 12 respuestas HTTP 500. La causa fue el mismo defecto del arnés descrito en ATA-01: las entradas leídas con `Get-Content` arrastraban metadatos de PowerShell que `ConvertTo-Json` serializaba, inflando el cuerpo de la petición hasta que el servidor lo rechazaba con `PayloadTooLargeError` (`express.json({ limit: '100kb' })`). No era una vulnerabilidad del SGA. Se corrigió en `scripts/comun.ps1` y se repitió la prueba; los resultados de arriba corresponden a la ejecución corregida.
