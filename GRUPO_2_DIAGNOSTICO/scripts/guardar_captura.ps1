<#
Mueve la captura de pantalla mas reciente (Win + ImprPant) a la carpeta capturas/ del ataque,
con el nombre de evidencia correcto, y muestra su SHA-256.

Uso: .\GRUPO_2_DIAGNOSTICO\scripts\guardar_captura.ps1 -Prueba ATA-01 -Numero 01
     (-Numero 01 = consola al final; 04 = cabecera del log; 06 = consulta psql)
#>
param(
    [Parameter(Mandatory = $true)][ValidateSet('ATA-01', 'ATA-02', 'ATA-03', 'ATA-04', 'ATA-05', 'ATA-06')][string]$Prueba,
    [Parameter(Mandatory = $true)][ValidatePattern('^\d{2}$')][string]$Numero,
    [string]$Celula = 'C2', [string]$Fase = 'DIAG', [string]$Momento = 'ANTES',
    [string]$Destino = ''
)
$ErrorActionPreference = 'Stop'
$carpetas = @{ 'ATA-01' = 'ATA-01_fuerza_bruta'; 'ATA-02' = 'ATA-02_autorizacion'; 'ATA-03' = 'ATA-03_tokens';
    'ATA-04' = 'ATA-04_totp'; 'ATA-05' = 'ATA-05_sesiones'; 'ATA-06' = 'ATA-06_credenciales' }
if (-not $Destino) { $Destino = Join-Path (Split-Path $PSScriptRoot -Parent) ("04_ataques\" + $carpetas[$Prueba] + "\capturas") }
if (-not (Test-Path $Destino)) { New-Item -ItemType Directory -Path $Destino -Force | Out-Null }

$imagenes = [Environment]::GetFolderPath('MyPictures')
$origenes = @((Join-Path $imagenes 'Screenshots'), (Join-Path $imagenes 'Capturas de pantalla')) | Where-Object { Test-Path $_ }
if (-not $origenes) { throw "No se encontro la carpeta de capturas en $imagenes. Use Win + ImprPant primero." }
$ultima = Get-ChildItem -Path $origenes -Filter *.png | Sort-Object LastWriteTime -Descending | Select-Object -First 1
if (-not $ultima) { throw 'No hay capturas .png. Pulse Win + ImprPant y repita.' }
$edad = (New-TimeSpan -Start $ultima.LastWriteTime -End (Get-Date)).TotalMinutes
if ($edad -gt 10) { throw ("La captura mas reciente ({0}) tiene {1:N0} minutos. Tome la captura de nuevo." -f $ultima.Name, $edad) }

$nombre = "EV-$Celula-$Fase-$Prueba-$Momento-$Numero.png"
$final = Join-Path $Destino $nombre
if (Test-Path $final) { throw "Ya existe $final. Use otro -Numero (por ejemplo 07) o mueva el archivo anterior." }
Move-Item -Path $ultima.FullName -Destination $final
$hash = (Get-FileHash -Algorithm SHA256 -Path $final).Hash
Write-Host "Guardada: $final"
Write-Host "SHA-256 : $hash"
