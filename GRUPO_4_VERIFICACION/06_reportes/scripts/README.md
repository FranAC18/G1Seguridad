# Scripts de C4

Solo para el laboratorio local (`127.0.0.1`) con datos ficticios (`@example.test`).

## Arquitectura modular (PowerShell 5.1+)

Cada capacidad del arnés y cada prueba de verificación es un módulo independiente que puede activarse o desactivarse en [`config_modulos.json`](config_modulos.json) o desde línea de comandos en [`ejecutar_verificacion.ps1`](ejecutar_verificacion.ps1):

| Archivo | Función |
|---|---|
| [`config_modulos.json`](config_modulos.json) | Interruptores booleanos por módulo (`reset_bd`, `flujo_totp_dos_pasos`, `obtener_totp_docker`, `enmascarar_secretos`, `guardar_evidencia_raw`, `calcular_sha256`) y por prueba (`ATA-01..06`, `INS-01`, `EXT-01..06`). |
| [`ejecutar_verificacion.ps1`](ejecutar_verificacion.ps1) | Orquestador principal con soporte de `-Solo`, `-Activar`, `-Desactivar`, `-TagReferencia`, `-Momento` y `-Sobrescribir`. |
| `modulos/mod_http.ps1` | Cliente HTTP restringido a `127.0.0.1` y enmascaramiento de secretos. |
| `modulos/mod_totp.ps1` | Flujo TOTP en 2 pasos (`/api/auth/login` → `/api/auth/totp/verificar`) y obtención de código desde `sga_iam_app`. |
| `modulos/mod_bd.ps1` | Reset de semilla (`db/reset.js`) e inspección `INS-01` en PostgreSQL sin exponer hashes completos. |
| `modulos/mod_evidencia.ps1` | Logs, CSV de peticiones/métricas y cálculo SHA-256. |
| `modulos/mod_ata01_ata06.ps1` | Invoca sin cambios los scripts oficiales de C2 para `ATA-01` y `ATA-06`. |
| `modulos/mod_ata02_idor.ps1` .. `mod_ata05_sesiones.ps1` | Adaptadores de `ATA-02..05` con soporte de 2 pasos para `v0.3-endurecimiento`. |
| `modulos/mod_ext_complementarias.ps1` | Pruebas `EXT-01..05` activables individualmente. |
| `modulos/mod_ext06_refresh_familia.ps1` | Prueba `EXT-06`: rotación de refresh activo (`R1 → R2`) y revocación de familia al reutilizar `R1` (`T1-C03`). |

### Ejemplos de uso (Windows PowerShell 5.1)

```powershell
# Ejecutar toda la batería sobre v0.3-endurecimiento
.\GRUPO_4_VERIFICACION\06_reportes\scripts\ejecutar_verificacion.ps1

# Ejecutar solo ATA-02 y ATA-03 sobrescribiendo salidas previas
.\GRUPO_4_VERIFICACION\06_reportes\scripts\ejecutar_verificacion.ps1 -Solo @('ATA-02','ATA-03') -Sobrescribir

# Calibración sobre v0.1-repo sin TOTP de 2 pasos y guardando en carpeta temporal
.\GRUPO_4_VERIFICACION\06_reportes\scripts\ejecutar_verificacion.ps1 `
  -Desactivar @('flujo_totp_dos_pasos','obtener_totp_docker') `
  -Fase CALIB -Momento ANTES -TagReferencia v0.1-repo `
  -DirSalidaBase "$env:TEMP\calib_v01" -Sobrescribir
```

## Scripts auxiliares previos

| Script | Para qué sirve | Requisitos |
|---|---|---|
| [`sondeo_http.sh`](sondeo_http.sh) | Sondeo rápido Bash (diseñado sobre `v0.1`) | `bash`, `curl`, `jq` |
| [`evidencias_sha.py`](evidencias_sha.py) | `hash` y `verify` de SHA-256 para índices Markdown | `python3` |
