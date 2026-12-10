# ATA-01 — Fuerza bruta contra el inicio de sesión

## Datos de la prueba

- Línea base: v0.1-repo.
- SHA de referencia: 2c33c82aa5ecff78788de273fa0df950e3c43f52.
- Control relacionado: T1-C05.
- Herramienta: script `GRUPO_2_DIAGNOSTICO/scripts/ATA-01_fuerza_bruta.ps1` (PowerShell + HttpClient). La versión exacta de PowerShell y del sistema queda en la cabecera del log.
- Estado: ejecución del 10-12-2026 registrada; resultado no concluyente por errores internos HTTP 500.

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

La ejecución devolvió errores HTTP 500. El CSV crudo conserva los cálculos automáticos del script; sus interpretaciones sobre bloqueo, acceso y enumeración no deben tomarse como conclusiones válidas mientras no se esclarezca el error del servidor.

| Métrica | Valor observado | Evidencia |
|---|---|---|
| Intentos hasta bloqueo | No concluyente: 50 respuestas 500 | `raw/EV-C2-DIAG-ATA-01-ANTES-03_peticiones.csv` |
| Respuestas por código HTTP | 50 respuestas 500 en el conjunto principal; una respuesta 401 adicional | `raw/EV-C2-DIAG-ATA-01-ANTES-03_peticiones.csv` |
| Acceso con contraseña válida | No concluyente por error interno | `raw/EV-C2-DIAG-ATA-01-ANTES-02_powershell.log` |
| Velocidad registrada por el script | 21.9 intentos por minuto | `raw/EV-C2-DIAG-ATA-01-ANTES-05_metricas.csv` |
| Comparación de mensajes | 500 frente a 401; comparación no concluyente en condiciones normales | `raw/EV-C2-DIAG-ATA-01-ANTES-02_powershell.log` |

- Fecha y hora de ejecución: 10-12-2026, 15:54:43 a 15:57:04, UTC-05:00, según el log.
- Herramienta observada: PowerShell 5.1.26100.9818 y System.Net.Http.HttpClient.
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

## Limitaciones

La ejecución quedó registrada, pero los errores HTTP 500 impiden determinar si el control de bloqueo funciona o si una credencial válida permitiría el acceso. El responsable del entorno debe investigar el error sin modificar ni reemplazar las evidencias originales.
