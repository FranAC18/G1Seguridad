<#
.SYNOPSIS
  Orquestador modular de verificacion IAM para C4 (Gate 4).
.DESCRIPTION
  Cada funcion del sistema (reset_bd, flujo_totp_dos_pasos, obtener_totp_docker,
  enmascarar_secretos, guardar_evidencia_raw, calcular_sha256) y cada prueba
  (ATA-01..06, INS-01, EXT-01..05) es un modulo independiente activable/desactivable
  desde config_modulos.json o mediante parametros CLI.
.EXAMPLE
  .\ejecutar_verificacion.ps1 -Solo @('ATA-02','ATA-03') -Sobrescribir
  .\ejecutar_verificacion.ps1 -Desactivar @('reset_bd') -Solo @('INS-01')
#>
[CmdletBinding(PositionalBinding = $false)]
param(
    [string]$ConfigPath = '',
    [string[]]$Solo = @(),
    [string[]]$Activar = @(),
    [string[]]$Desactivar = @(),
    [string]$BaseUrl = '',
    [string]$Fase = '',
    [string]$Momento = '',
    [string]$TagReferencia = '',
    [string]$DirSalidaBase = '',
    [switch]$Sobrescribir
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Net.Http

$Solo = @($Solo | ForEach-Object { $_ -split ',' } | Where-Object { $_ })
$Activar = @($Activar | ForEach-Object { $_ -split ',' } | Where-Object { $_ })
$Desactivar = @($Desactivar | ForEach-Object { $_ -split ',' } | Where-Object { $_ })

if (-not $ConfigPath) { $ConfigPath = Join-Path $PSScriptRoot 'config_modulos.json' }
$script:Config = Get-Content -Path $ConfigPath -Raw -Encoding UTF8 | ConvertFrom-Json
$script:RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path

if ($BaseUrl) { $script:Config.entorno.baseUrl = $BaseUrl }
if ($Fase) { $script:Config.entorno.fase = $Fase }
if ($Momento) { $script:Config.entorno.momento = $Momento }
if ($TagReferencia) { $script:Config.entorno.tagReferencia = $TagReferencia }
if ($DirSalidaBase) { $script:Config.entorno.dirSalidaBase = $DirSalidaBase }

$script:BaseUrl = $script:Config.entorno.baseUrl.TrimEnd('/')

# Aplicar overrides CLI de modulos y pruebas
foreach ($k in $Activar) {
    if ($null -ne $script:Config.modulos.PSObject.Properties[$k]) { $script:Config.modulos.$k = $true }
    elseif ($null -ne $script:Config.pruebas.PSObject.Properties[$k]) { $script:Config.pruebas.$k = $true }
    else { throw "Modulo o prueba desconocido en -Activar: $k" }
}
foreach ($k in $Desactivar) {
    if ($null -ne $script:Config.modulos.PSObject.Properties[$k]) { $script:Config.modulos.$k = $false }
    elseif ($null -ne $script:Config.pruebas.PSObject.Properties[$k]) { $script:Config.pruebas.$k = $false }
    else { throw "Modulo o prueba desconocido en -Desactivar: $k" }
}
if ($Solo.Count -gt 0) {
    foreach ($prop in $script:Config.pruebas.PSObject.Properties) {
        $prop.Value = ($Solo -contains $prop.Name)
    }
}

# Cargar modulos independientes
$modDir = Join-Path $PSScriptRoot 'modulos'
. (Join-Path $modDir 'mod_http.ps1')
. (Join-Path $modDir 'mod_evidencia.ps1')
. (Join-Path $modDir 'mod_bd.ps1')
. (Join-Path $modDir 'mod_totp.ps1')
. (Join-Path $modDir 'mod_ata01_ata06.ps1')
. (Join-Path $modDir 'mod_ata02_idor.ps1')
. (Join-Path $modDir 'mod_ata03_tokens.ps1')
. (Join-Path $modDir 'mod_ata04_totp.ps1')
. (Join-Path $modDir 'mod_ata05_sesiones.ps1')
. (Join-Path $modDir 'mod_ext_complementarias.ps1')
. (Join-Path $modDir 'mod_ext06_refresh_familia.ps1')

Write-Host "=== C4 Verificacion Modular ($($script:Config.entorno.tagReferencia) / $($script:Config.entorno.momento)) ===" -ForegroundColor Cyan

if ($script:Config.pruebas.'ATA-01') { Invoke-Ata01C4 -Sobrescribir:$Sobrescribir }
if ($script:Config.pruebas.'ATA-02') { Invoke-Ata02C4 -Sobrescribir:$Sobrescribir }
if ($script:Config.pruebas.'ATA-03') { Invoke-Ata03C4 -Sobrescribir:$Sobrescribir }
if ($script:Config.pruebas.'ATA-04') { Invoke-Ata04C4 -Sobrescribir:$Sobrescribir }
if ($script:Config.pruebas.'ATA-05') { Invoke-Ata05C4 -Sobrescribir:$Sobrescribir }
if ($script:Config.pruebas.'ATA-06') { Invoke-Ata06C4 -Sobrescribir:$Sobrescribir }
if ($script:Config.pruebas.'INS-01') { Invoke-Ins01C4 -Sobrescribir:$Sobrescribir }

$extActivas = @('EXT-01', 'EXT-02', 'EXT-03', 'EXT-04', 'EXT-05') | Where-Object { $script:Config.pruebas.$_ }
if ($extActivas.Count -gt 0) {
    Invoke-ExtComplementariasC4 -Activas $extActivas -Sobrescribir:$Sobrescribir
}
if ($script:Config.pruebas.'EXT-06') { Invoke-Ext06RefreshFamiliaC4 -Sobrescribir:$Sobrescribir }

Write-Host "=== Ejecucion modular finalizada ===" -ForegroundColor Green
