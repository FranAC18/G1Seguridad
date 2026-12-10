# ATA-01 — Fuerza bruta contra el inicio de sesión

## Datos de la prueba

- Línea base: v0.1-repo.
- SHA de referencia: 2c33c82aa5ecff78788de273fa0df950e3c43f52.
- Control relacionado: T1-C05.
- Herramienta: script `GRUPO_2_DIAGNOSTICO/scripts/ATA-01_fuerza_bruta.ps1` (PowerShell + HttpClient). La versión exacta de PowerShell y del sistema queda en la cabecera del log.
- Estado: ejecución del 10-12-2026 registrada; resultado concluyente.

## Objetivo

Medir si el login aplica un bloqueo temporal (HTTP 423/429) antes de que un atacante llegue a la contraseña válida, y si el mensaje de error permite saber qué correos existen.

## Preparación y procedimiento

- Estado inicial: el script ejecuta `docker exec sga_iam_app node db/reset.js` con `-Reset` (el mismo comando que usan `.\iniciar.ps1 -Reset` y `bash iniciar.sh --reset`).
- Cuenta objetivo: `estudiante1@example.test` (id 7).
- Diccionario: `scripts/wordlists/ATA-01_contrasenas.txt`, 50 entradas: 49 incorrectas y la contraseña de laboratorio en la posición 50. El SHA-256 del diccionario queda en el log.
- Peticiones: 50 `POST /api/auth/login` seguidas, más 1 petición con un correo inexistente (`no-existe-ata01@example.test`) para comparar mensajes.

Comando exacto (desde la raíz del repositorio):

```powershell
.\GRUPO_2_DIAGNOSTICO\scripts\ATA-01_fuerza_bruta.ps1 -Reset
```

C4 repite el mismo comando sobre `v0.3-endurecimiento` añadiendo
`-Celula C4 -Fase VERIF -Momento DESPUES -TagReferencia v0.3-endurecimiento -DirSalida <carpeta despues>`.

## Criterio de lectura

Hay debilidad si no aparece ningún 423/429 en los 50 intentos y la posición 50 entrega `accessToken`. Hay enumeración si el mensaje del correo inexistente difiere del mensaje de contraseña incorrecta.

## Resultado observado

El login no aplica ningún bloqueo: los 50 intentos se procesan sin ninguna respuesta 423/429, y la contraseña válida (posición 50 del diccionario) entrega `accessToken` (HTTP 200). Además, el mensaje de error distingue si la cuenta existe, lo que permite enumerar usuarios.

| Métrica | Valor observado | Evidencia |
|---|---|---|
| Intentos hasta bloqueo | Sin bloqueo en 50 intentos | `raw/EV-C2-DIAG-ATA-01-ANTES-02_powershell.log` |
| Respuestas por código HTTP | HTTP 200: 1; HTTP 401: 49 (de 50 intentos) | `raw/EV-C2-DIAG-ATA-01-ANTES-03_peticiones.csv` |
| Acceso con contraseña válida | Sí (posición 50) | `raw/EV-C2-DIAG-ATA-01-ANTES-02_powershell.log` |
| Velocidad registrada por el script | 2062.4 intentos por minuto | `raw/EV-C2-DIAG-ATA-01-ANTES-05_metricas.csv` |
| Mensaje distingue usuario inexistente | Sí (`Contrasena incorrecta` frente a `Usuario no encontrado`) | `raw/EV-C2-DIAG-ATA-01-ANTES-02_powershell.log` |

- Fecha y hora de ejecución: 10-12-2026, 17:44:16 a 17:44:20, UTC-05:00, según el log.
- Herramienta observada: PowerShell 5.1.26100.10248 y System.Net.Http.HttpClient.
- El log informa un árbol `software/` idéntico al tag de referencia; esto no demuestra por sí solo la procedencia de toda la imagen en ejecución.

## Evidencias

- `raw/EV-C2-DIAG-ATA-01-ANTES-02_powershell.log`: salida completa.
- `raw/EV-C2-DIAG-ATA-01-ANTES-03_peticiones.csv`: una fila por petición.
- `raw/EV-C2-DIAG-ATA-01-ANTES-05_metricas.csv`: métricas calculadas.
- SHA-256 de cada archivo: pendiente (`scripts/calcular_sha256.ps1`).

No se publican tokens ni secretos: el log usa huellas `tok#...`.

## Referencias de código

- software/src/auth/bloqueo.js:15-17 (`verificarBloqueo` siempre devuelve `bloqueado: false`).
- software/src/routes/auth.routes.js:46-50 y 57-61 (mensajes distintos: `Usuario no encontrado` / `Contrasena incorrecta`).

## Observación estática previa

En software/src/auth/bloqueo.js:15-17, verificarBloqueo devuelve
bloqueado: false y reintentarEnSegundos: 0.
Evidencia: ../../evidencias/EV-C2-CODIGO-02.png.

## Nota sobre una ejecución previa (corrección hacia adelante)

Una ejecución anterior (10-12-2026, ~15:54) devolvió 50 respuestas HTTP 500. La causa fue un defecto del arnés, no del SGA ni del login: las contraseñas leídas con `Get-Content` conservaban metadatos de PowerShell (`PSPath`, `PSDrive`, `PSProvider`...) que `ConvertTo-Json` serializaba, inflando el cuerpo de la petición a ~2,2 MB; el servidor lo rechazaba con `PayloadTooLargeError` por el límite `express.json({ limit: '100kb' })`. Se corrigió en `scripts/comun.ps1` (ahora se envían cadenas simples) y se repitió la prueba. Los resultados de arriba corresponden a la ejecución corregida.
