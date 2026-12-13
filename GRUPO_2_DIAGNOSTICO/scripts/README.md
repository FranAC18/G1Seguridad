# Archivos de C2 (ATA-01..06)

Herramienta común para el diagnóstico (C2, `v0.1-repo`) y la verificación (C4, `v0.3-endurecimiento`).
Solo atacan `http://127.0.0.1:<puerto>`; cualquier otra URL se rechaza.

| Archivo | Uso |
|---|---|
| `comun.ps1` | Funciones compartidas: peticiones, log, huellas de tokens, cabecera con git, reset, métricas. |
| `ATA-01_fuerza_bruta.ps1` ... `ATA-06_credential_stuffing.ps1` | Un script por ataque. |
| `guardar_captura.ps1` | Mueve la última captura de pantalla a `capturas/` con su nombre EV. |
| `calcular_sha256.ps1` | Filas Markdown con SHA-256 para los índices de evidencias. |
| `wordlists/` | Diccionario de ATA-01 y lista de usuarios de ATA-06 (datos ficticios). |

## Salida por ataque (en `04_ataques/<ATA>/raw/`)

- `EV-C2-DIAG-ATA-nn-ANTES-02_powershell.log`: cabecera (fecha, PowerShell, git, árbol `software/`, reset, health) y cada petición con su código HTTP.
- `EV-C2-DIAG-ATA-nn-ANTES-03_peticiones.csv`: una fila por petición.
- `EV-C2-DIAG-ATA-nn-ANTES-05_metricas.csv`: métricas con las columnas de `06_linea_base_metricas.csv`.

Los tokens y secretos se registran como `tok#<12 hex del SHA-256>(len=N)`.
Si un archivo ya existe, el script se detiene para no borrar evidencia; use `-Sobrescribir` solo si la ejecución anterior no vale.

## Reutilización por C4

```powershell
.\GRUPO_2_DIAGNOSTICO\scripts\ATA-01_fuerza_bruta.ps1 -Reset `
  -Celula C4 -Fase VERIF -Momento DESPUES -TagReferencia v0.3-endurecimiento `
  -DirSalida .\GRUPO_4_VERIFICACION\02_antes_despues\ATA-01\despues
```

Si en v0.3 la cuenta exige TOTP, los scripts ATA-02, 03 y 05 piden el código por teclado (no se registra).
ATA-01, 04 y 06 nunca lo piden, porque miden justamente esa barrera. ATA-04 en v0.3 necesita `-CodigoTotp <código vigente>` de una cuenta enrolada.
En v0.3 el código se envía en un segundo paso a `POST /api/auth/totp/verificar` con el `desafioToken` que devuelve el login; si el servidor no devuelve `desafioToken`, se reenvía el login con `codigoTotp` como en v0.1. Dos logins TOTP de la misma cuenta deben usar códigos de ventanas de 30 s distintas (anti-replay).
