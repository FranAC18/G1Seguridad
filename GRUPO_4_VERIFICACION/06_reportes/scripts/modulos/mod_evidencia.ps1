# mod_evidencia.ps1 - Registro de evidencias, metricas y SHA-256 para C4

function Invoke-GitSeguroC4 {
    param([string[]]$Argumentos)
    $prev = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try {
        if (-not (Get-Command git -ErrorAction SilentlyContinue)) { return 'git no disponible' }
        $salida = & git -C $script:RepoRoot @Argumentos 2>$null
        if ($LASTEXITCODE -ne 0 -or $null -eq $salida) { return 'no disponible' }
        return (($salida | Out-String).Trim())
    } finally { $ErrorActionPreference = $prev }
}

function Initialize-PruebaC4 {
    param(
        [Parameter(Mandatory = $true)][string]$IdPrueba,
        [Parameter(Mandatory = $true)][string]$CarpetaAtaque,
        [Parameter(Mandatory = $true)][string]$Descripcion,
        [string]$DirSalida = '',
        [switch]$Sobrescribir
    )
    $script:Filas = New-Object System.Collections.Generic.List[object]
    $script:Metricas = New-Object System.Collections.Generic.List[object]
    $script:NumPeticion = 0
    $script:IdPrueba = $IdPrueba
    $script:GuardarRaw = [bool]$script:Config.modulos.guardar_evidencia_raw

    $celula = $script:Config.entorno.celula
    $fase = $script:Config.entorno.fase
    $momento = $script:Config.entorno.momento
    $tagRef = $script:Config.entorno.tagReferencia

    if (-not $DirSalida) {
        $sub = $momento.ToLowerInvariant()
        $baseOut = $script:Config.entorno.dirSalidaBase
        if (-not [System.IO.Path]::IsPathRooted($baseOut)) {
            $baseOut = Join-Path $script:RepoRoot $baseOut
        }
        $DirSalida = Join-Path $baseOut "$CarpetaAtaque\$sub\raw"
    }

    if ($script:GuardarRaw) {
        if (-not (Test-Path $DirSalida)) { New-Item -ItemType Directory -Path $DirSalida -Force | Out-Null }
        $script:DirSalida = (Resolve-Path $DirSalida).Path
        $prefijo = "EV-$celula-$fase-$IdPrueba-$momento"
        $script:ArchivoLog = Join-Path $script:DirSalida "$prefijo-02_powershell.log"
        $script:ArchivoCsv = Join-Path $script:DirSalida "$prefijo-03_peticiones.csv"
        $script:ArchivoMet = Join-Path $script:DirSalida "$prefijo-05_metricas.csv"
        foreach ($f in @($script:ArchivoLog, $script:ArchivoCsv, $script:ArchivoMet)) {
            if ((Test-Path $f) -and -not $Sobrescribir) {
                throw "Ya existe $f. Ejecute con -Sobrescribir si desea reemplazarlo."
            }
            if (Test-Path $f) { Remove-Item $f -Force }
        }
        if ($script:ArchivoLog.StartsWith($script:RepoRoot, [System.StringComparison]::OrdinalIgnoreCase)) {
            $script:EvidenciaRel = $script:ArchivoLog.Substring($script:RepoRoot.Length).TrimStart('\').Replace('\', '/')
        } else {
            $script:EvidenciaRel = $script:ArchivoLog.Replace('\', '/')
        }
    } else {
        $script:ArchivoLog = $null
        $script:ArchivoCsv = $null
        $script:ArchivoMet = $null
        $script:EvidenciaRel = '(sin-archivo-raw)'
    }

    $ahora = Get-Date
    Write-LineaC4 ('=' * 78)
    Write-LineaC4 "$IdPrueba - $Descripcion"
    Write-LineaC4 ('=' * 78)
    Write-LineaC4 ("Fecha y hora local : " + $ahora.ToString('yyyy-MM-dd HH:mm:ss zzz'))
    Write-LineaC4 ("Celula / fase      : $celula / $fase / momento $momento")
    Write-LineaC4 ("Herramienta        : PowerShell " + $PSVersionTable.PSVersion.ToString() + " + modulos C4")
    Write-LineaC4 ("Objetivo           : $script:BaseUrl (laboratorio local, datos ficticios)")
    Write-LineaC4 ("git HEAD           : " + (Invoke-GitSeguroC4 @('rev-parse', 'HEAD')))
    Write-LineaC4 ("git describe       : " + (Invoke-GitSeguroC4 @('describe', '--tags', '--always')))
    $arbolHead = Invoke-GitSeguroC4 @('rev-parse', 'HEAD:software')
    $arbolTag = Invoke-GitSeguroC4 @('rev-parse', ($tagRef + ':software'))
    $igual = 'no'; if ($arbolHead -eq $arbolTag -and $arbolTag -notmatch 'disponible') { $igual = 'si' }
    Write-LineaC4 ("Arbol software/    : HEAD=$arbolHead | $tagRef=$arbolTag | identicos: $igual")

    if ($script:Config.modulos.reset_bd) {
        Reset-LaboratorioC4
    } else {
        Write-LineaC4 '[reset] Modulo reset_bd desactivado.' 'DarkYellow'
    }

    $h = Invoke-SgaC4 -Metodo 'GET' -Ruta '/api/health'
    Write-LineaC4 ("Healthcheck        : HTTP $($h.Status) " + $h.Texto)
    if ($h.Status -ne 200) { throw "El SGA no responde en $script:BaseUrl. Levantelo con .\iniciar.ps1 y repita." }
    Write-LineaC4 ('-' * 78)
}

function Add-MetricaC4 {
    param([string]$Prueba, [string]$Metrica, [string]$Valor, [string]$Unidad)
    $script:Metricas.Add([pscustomobject]@{
            Prueba = $Prueba; Metrica = $Metrica; Valor = $Valor; Unidad = $Unidad
            Estado = 'Observado'; Evidencia = $script:EvidenciaRel
        })
}

function Complete-PruebaC4 {
    Write-LineaC4 ('-' * 78)
    Write-LineaC4 "RESUMEN DE METRICAS ($script:IdPrueba)" 'Green'
    foreach ($m in $script:Metricas) {
        Write-LineaC4 ("  - {0}: {1} {2}" -f $m.Metrica, $m.Valor, $m.Unidad) 'Green'
    }
    if ($script:GuardarRaw) {
        $script:Filas | Export-Csv -Path $script:ArchivoCsv -NoTypeInformation -Encoding UTF8
        $script:Metricas | Export-Csv -Path $script:ArchivoMet -NoTypeInformation -Encoding UTF8
    }
    Write-LineaC4 ("Fin                : " + (Get-Date).ToString('yyyy-MM-dd HH:mm:ss zzz'))
    Write-LineaC4 ('=' * 78)

    if ($script:GuardarRaw -and $script:Config.modulos.calcular_sha256) {
        Write-Host ''
        Write-Host 'Archivos generados (SHA-256):' -ForegroundColor White
        foreach ($f in @($script:ArchivoLog, $script:ArchivoCsv, $script:ArchivoMet)) {
            $hash = (Get-FileHash -Algorithm SHA256 -Path $f).Hash.ToLowerInvariant()
            Write-Host ("  {0}  {1}" -f $hash, $f)
        }
    }
}
