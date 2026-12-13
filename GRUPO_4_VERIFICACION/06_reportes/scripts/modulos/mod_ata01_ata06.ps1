# mod_ata01_ata06.ps1 - Invoca los scripts oficiales de C2 (sin modificar GRUPO_2_DIAGNOSTICO)

function Get-DirSalidaC2 {
    param([string]$Carpeta)
    $sub = $script:Config.entorno.momento.ToLowerInvariant()
    $baseOut = $script:Config.entorno.dirSalidaBase
    if (-not [System.IO.Path]::IsPathRooted($baseOut)) {
        $baseOut = Join-Path $script:RepoRoot $baseOut
    }
    return (Join-Path $baseOut "$Carpeta\$sub\raw")
}

function Invoke-Ata01C4 {
    param([switch]$Sobrescribir)
    $scriptC2 = Join-Path $script:RepoRoot 'GRUPO_2_DIAGNOSTICO\scripts\ATA-01_fuerza_bruta.ps1'
    $dirOut = Get-DirSalidaC2 -Carpeta 'ATA-01'
    $params = @{
        BaseUrl       = $script:BaseUrl
        Celula        = $script:Config.entorno.celula
        Fase          = $script:Config.entorno.fase
        Momento       = $script:Config.entorno.momento
        TagReferencia = $script:Config.entorno.tagReferencia
        DirSalida     = $dirOut
    }
    if ($script:Config.modulos.reset_bd) { $params['Reset'] = $true }
    if ($Sobrescribir) { $params['Sobrescribir'] = $true }
    & $scriptC2 @params
}

function Invoke-Ata06C4 {
    param([switch]$Sobrescribir)
    $scriptC2 = Join-Path $script:RepoRoot 'GRUPO_2_DIAGNOSTICO\scripts\ATA-06_credential_stuffing.ps1'
    $dirOut = Get-DirSalidaC2 -Carpeta 'ATA-06'
    $params = @{
        BaseUrl       = $script:BaseUrl
        Celula        = $script:Config.entorno.celula
        Fase          = $script:Config.entorno.fase
        Momento       = $script:Config.entorno.momento
        TagReferencia = $script:Config.entorno.tagReferencia
        DirSalida     = $dirOut
    }
    if ($script:Config.modulos.reset_bd) { $params['Reset'] = $true }
    if ($Sobrescribir) { $params['Sobrescribir'] = $true }
    & $scriptC2 @params
}
