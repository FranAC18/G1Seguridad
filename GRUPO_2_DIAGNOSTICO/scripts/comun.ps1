# comun.ps1 - Funciones compartidas por los scripts ATA de C2 (reutilizables por C4).
# Solo laboratorio local (127.0.0.1) y cuentas ficticias @example.test.
# No publica tokens: cada token se registra como una huella tok#<sha256 corto>(len=N).
# Archivo en ASCII a proposito (compatible con Windows PowerShell 5.1 y PowerShell 7).

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Net.Http

$script:RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$script:Http = New-Object System.Net.Http.HttpClient
$script:Http.Timeout = [TimeSpan]::FromSeconds(20)
$script:Filas = New-Object System.Collections.Generic.List[object]
$script:Metricas = New-Object System.Collections.Generic.List[object]
$script:NumPeticion = 0

function Get-Campo {
    param($Objeto, [string]$Nombre)
    if ($null -eq $Objeto) { return $null }
    $p = $Objeto.PSObject.Properties[$Nombre]
    if ($null -eq $p) { return $null }
    return $p.Value
}

function Get-HuellaToken {
    param([string]$Token)
    if ([string]::IsNullOrEmpty($Token)) { return '(sin token)' }
    $sha = [System.Security.Cryptography.SHA256]::Create()
    $bytes = $sha.ComputeHash([System.Text.Encoding]::UTF8.GetBytes($Token))
    $hex = -join ($bytes[0..5] | ForEach-Object { $_.ToString('x2') })
    return "tok#$hex(len=$($Token.Length))"
}

function Hide-Secretos {
    param([string]$Texto)
    if ([string]::IsNullOrEmpty($Texto)) { return $Texto }
    $patronCampo = '"(accessToken|refreshToken|token|secreto|secret|totpSecret|otpauthUrl|otpauth|qr|codigosRecuperacion)"\s*:\s*"([^"]+)"'
    $t = [regex]::Replace($Texto, $patronCampo, {
            param($m) '"' + $m.Groups[1].Value + '":"' + (Get-HuellaToken $m.Groups[2].Value) + '"'
        })
    $t = [regex]::Replace($t, 'eyJ[A-Za-z0-9_\-]+\.[A-Za-z0-9_\-]+\.[A-Za-z0-9_\-]+', {
            param($m) Get-HuellaToken $m.Value
        })
    return $t
}

function Write-Linea {
    param([string]$Texto = '', [string]$Color = '')
    if ($Color) { Write-Host $Texto -ForegroundColor $Color } else { Write-Host $Texto }
    Add-Content -Path $script:ArchivoLog -Value $Texto -Encoding UTF8
}

function Invoke-GitSeguro {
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

function Reset-Laboratorio {
    Write-Linea '[reset] Restaurando el seed ficticio: docker exec sga_iam_app node db/reset.js'
    $prev = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try {
        $salida = & docker exec sga_iam_app node db/reset.js 2>&1
        $codigo = $LASTEXITCODE
    } finally { $ErrorActionPreference = $prev }
    foreach ($l in @($salida)) { Write-Linea ("[reset] " + $l) }
    if ($codigo -ne 0) { throw "El reset fallo (codigo $codigo). Levante el entorno con .\iniciar.ps1 y repita." }
    Start-Sleep -Seconds 1
}

function Invoke-Sga {
    # Envia una peticion y devuelve Status, Texto, Json y Ms. Nunca lanza por 4xx/5xx.
    param(
        [Parameter(Mandatory = $true)][string]$Metodo,
        [Parameter(Mandatory = $true)][string]$Ruta,
        $Cuerpo = $null,
        [string]$Token = '',
        [string]$UserAgent = 'C2-diagnostico-powershell'
    )
    $req = [System.Net.Http.HttpRequestMessage]::new([System.Net.Http.HttpMethod]::new($Metodo), [Uri]($script:BaseUrl + $Ruta))
    $req.Headers.TryAddWithoutValidation('User-Agent', $UserAgent) | Out-Null
    if ($Token) { $req.Headers.TryAddWithoutValidation('Authorization', "Bearer $Token") | Out-Null }
    if ($null -ne $Cuerpo) {
        # Get-Content y otros cmdlets adjuntan NoteProperties (PSPath, PSDrive, PSProvider...)
        # a cada cadena. Sin limpiarlas, ConvertTo-Json serializa todo ese arbol de metadatos
        # y el cuerpo crece a megabytes: el servidor lo rechaza con 413/500 (PayloadTooLargeError).
        # Se reconstruye el cuerpo con valores de cadena simples antes de serializar.
        $cuerpoLimpio = [ordered]@{}
        foreach ($clave in $Cuerpo.Keys) {
            $valor = $Cuerpo[$clave]
            if ($valor -is [string]) { $valor = [string]$valor }
            $cuerpoLimpio[$clave] = $valor
        }
        $json = $cuerpoLimpio | ConvertTo-Json -Compress -Depth 5
        $req.Content = [System.Net.Http.StringContent]::new($json, [System.Text.Encoding]::UTF8, 'application/json')
    }
    $reloj = [System.Diagnostics.Stopwatch]::StartNew()
    try {
        $resp = $script:Http.SendAsync($req).GetAwaiter().GetResult()
        $texto = $resp.Content.ReadAsStringAsync().GetAwaiter().GetResult()
        $status = [int]$resp.StatusCode
    } catch {
        $texto = 'ERROR DE CONEXION: ' + $_.Exception.Message
        $status = 0
    }
    $reloj.Stop()
    $obj = $null
    try { if ($texto -and $texto.TrimStart().StartsWith('{')) { $obj = $texto | ConvertFrom-Json } } catch { $obj = $null }
    return [pscustomobject]@{ Status = $status; Texto = $texto; Json = $obj; Ms = [int]$reloj.ElapsedMilliseconds }
}

function Invoke-Paso {
    # Ejecuta una peticion, la registra en el log y en el CSV y la devuelve.
    param(
        [Parameter(Mandatory = $true)][string]$Actor,
        [Parameter(Mandatory = $true)][string]$Metodo,
        [Parameter(Mandatory = $true)][string]$Ruta,
        $Cuerpo = $null,
        [string]$Token = '',
        [string]$Nota = '',
        [string]$UserAgent = 'C2-diagnostico-powershell'
    )
    $script:NumPeticion++
    $r = Invoke-Sga -Metodo $Metodo -Ruta $Ruta -Cuerpo $Cuerpo -Token $Token -UserAgent $UserAgent
    $hora = (Get-Date).ToString('HH:mm:ss.fff')
    $resumen = Hide-Secretos $r.Texto
    if ($resumen -and $resumen.Length -gt 300) { $resumen = $resumen.Substring(0, 300) + '...(recortado)' }
    $color = 'Gray'
    if ($r.Status -ge 200 -and $r.Status -lt 300) { $color = 'Yellow' }
    if ($r.Status -ge 400) { $color = 'Cyan' }
    $tok = ''
    if ($Token) { $tok = ' [Bearer ' + (Get-HuellaToken $Token) + ']' }
    Write-Linea ("#{0:D3} {1} {2} {3} {4}{5} -> HTTP {6} ({7} ms) {8}" -f $script:NumPeticion, $hora, $Actor, $Metodo, $Ruta, $tok, $r.Status, $r.Ms, $Nota) $color
    Write-Linea ("      respuesta: " + $resumen)
    $script:Filas.Add([pscustomobject]@{
            n = $script:NumPeticion; hora = $hora; actor = $Actor; metodo = $Metodo; ruta = $Ruta
            token = $(if ($Token) { Get-HuellaToken $Token } else { '' })
            http = $r.Status; ms = $r.Ms; nota = $Nota; respuesta = $resumen
        })
    return $r
}

function Test-TieneToken {
    param($Respuesta)
    return [bool](Get-Campo $Respuesta.Json 'accessToken')
}

function Connect-Sga {
    # Login. Si el servidor exige TOTP (mfa_required) y se permite, pide el codigo por teclado
    # (el codigo no se guarda en el log). Devuelve la respuesta del ultimo paso.
    # Si la respuesta trae desafioToken (v0.3, CTL-T1-C02), el codigo se envia en un segundo paso
    # a /api/auth/totp/verificar; si no lo trae, se reenvia el login con codigoTotp como antes.
    param(
        [Parameter(Mandatory = $true)][string]$Actor,
        [Parameter(Mandatory = $true)][string]$Correo,
        [Parameter(Mandatory = $true)][string]$Contrasena,
        [string]$Nota = 'login',
        [string]$UserAgent = 'C2-diagnostico-powershell',
        [switch]$PedirTotpSiSeExige
    )
    $r = Invoke-Paso -Actor $Actor -Metodo 'POST' -Ruta '/api/auth/login' -Cuerpo @{ correo = $Correo; contrasena = $Contrasena } -Nota $Nota -UserAgent $UserAgent
    if ($PedirTotpSiSeExige -and (Get-Campo $r.Json 'mfa_required') -and -not (Test-TieneToken $r)) {
        Write-Linea "[totp] El servidor exige segundo factor para $Correo. Se solicita el codigo actual (no se registra)." 'Magenta'
        $codigo = Read-Host "Codigo TOTP actual de $Correo"
        $desafio = Get-Campo $r.Json 'desafioToken'
        if ($desafio) {
            $r = Invoke-Paso -Actor $Actor -Metodo 'POST' -Ruta '/api/auth/totp/verificar' -Cuerpo @{ desafioToken = $desafio; codigo = $codigo } -Nota "$Nota (con TOTP interactivo, paso 2)" -UserAgent $UserAgent
        }
        else {
            $r = Invoke-Paso -Actor $Actor -Metodo 'POST' -Ruta '/api/auth/login' -Cuerpo @{ correo = $Correo; contrasena = $Contrasena; codigoTotp = $codigo } -Nota "$Nota (con TOTP interactivo)" -UserAgent $UserAgent
        }
    }
    return $r
}

function Get-VidaJwtSegundos {
    # Lee exp - iat del payload de un JWT sin validar la firma. Devuelve $null si no es JWT.
    param([string]$Token)
    if (-not $Token -or ($Token.Split('.').Count -ne 3)) { return $null }
    try {
        $p = $Token.Split('.')[1].Replace('-', '+').Replace('_', '/')
        switch ($p.Length % 4) { 2 { $p += '==' } 3 { $p += '=' } }
        $obj = [System.Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($p)) | ConvertFrom-Json
        $exp = Get-Campo $obj 'exp'; $iat = Get-Campo $obj 'iat'
        if ($null -eq $exp -or $null -eq $iat) { return $null }
        return [int]($exp - $iat)
    } catch { return $null }
}

function Add-Metrica {
    param([string]$Prueba, [string]$Metrica, [string]$Valor, [string]$Unidad)
    $script:Metricas.Add([pscustomobject]@{
            Prueba = $Prueba; Metrica = $Metrica; Valor = $Valor; Unidad = $Unidad
            Estado = 'Observado'; Evidencia = $script:EvidenciaRel
        })
}

function Initialize-Prueba {
    param(
        [Parameter(Mandatory = $true)][string]$IdPrueba,
        [Parameter(Mandatory = $true)][string]$CarpetaAtaque,
        [Parameter(Mandatory = $true)][string]$Descripcion,
        [string]$BaseUrl = 'http://127.0.0.1:3000',
        [string]$Celula = 'C2',
        [string]$Fase = 'DIAG',
        [string]$Momento = 'ANTES',
        [string]$DirSalida = '',
        [string]$TagReferencia = 'v0.1-repo',
        [switch]$Reset,
        [switch]$Sobrescribir
    )
    if ($BaseUrl -notmatch '^http://(127\.0\.0\.1|localhost|\[::1\]):\d+$') {
        throw "Rechazado: solo se permite el laboratorio local (http://127.0.0.1:<puerto>). Recibido: $BaseUrl"
    }
    $script:BaseUrl = $BaseUrl.TrimEnd('/')
    $script:IdPrueba = $IdPrueba
    if (-not $DirSalida) { $DirSalida = Join-Path $script:RepoRoot "GRUPO_2_DIAGNOSTICO\04_ataques\$CarpetaAtaque\raw" }
    if (-not (Test-Path $DirSalida)) { New-Item -ItemType Directory -Path $DirSalida -Force | Out-Null }
    $script:DirSalida = (Resolve-Path $DirSalida).Path
    $prefijo = "EV-$Celula-$Fase-$IdPrueba-$Momento"
    $script:ArchivoLog = Join-Path $script:DirSalida "$prefijo-02_powershell.log"
    $script:ArchivoCsv = Join-Path $script:DirSalida "$prefijo-03_peticiones.csv"
    $script:ArchivoMet = Join-Path $script:DirSalida "$prefijo-05_metricas.csv"
    foreach ($f in @($script:ArchivoLog, $script:ArchivoCsv, $script:ArchivoMet)) {
        if ((Test-Path $f) -and -not $Sobrescribir) {
            throw "Ya existe $f. Para no perder evidencia anterior, muevalo o ejecute con -Sobrescribir."
        }
        if (Test-Path $f) { Remove-Item $f -Force }
    }
    $script:EvidenciaRel = $script:ArchivoLog.Substring($script:RepoRoot.Length).TrimStart('\').Replace('\', '/')

    $ahora = Get-Date
    Write-Linea ('=' * 78)
    Write-Linea "$IdPrueba - $Descripcion"
    Write-Linea ('=' * 78)
    Write-Linea ("Fecha y hora local : " + $ahora.ToString('yyyy-MM-dd HH:mm:ss zzz'))
    Write-Linea ("Celula / fase      : $Celula / $Fase / momento $Momento")
    Write-Linea ("Herramienta        : PowerShell " + $PSVersionTable.PSVersion.ToString() + " + System.Net.Http.HttpClient (script " + (Split-Path -Leaf $MyInvocation.PSCommandPath) + ")")
    Write-Linea ("Sistema operativo  : " + [Environment]::OSVersion.VersionString)
    Write-Linea ("Objetivo           : $script:BaseUrl (laboratorio local, datos ficticios)")
    Write-Linea ("git HEAD           : " + (Invoke-GitSeguro @('rev-parse', 'HEAD')))
    Write-Linea ("git describe       : " + (Invoke-GitSeguro @('describe', '--tags', '--always')))
    $arbolHead = Invoke-GitSeguro @('rev-parse', 'HEAD:software')
    $arbolTag = Invoke-GitSeguro @('rev-parse', ($TagReferencia + ':software'))
    $igual = 'no'; if ($arbolHead -eq $arbolTag -and $arbolTag -notmatch 'disponible') { $igual = 'si' }
    Write-Linea ("Arbol software/    : HEAD=$arbolHead | $TagReferencia=$arbolTag | identicos: $igual")
    $cambios = Invoke-GitSeguro @('status', '--porcelain', '--', 'software')
    $limpio = 'si'; if ($cambios -and $cambios -ne 'no disponible') { $limpio = 'no (hay cambios locales en software/)' }
    Write-Linea ("software/ sin cambios locales: $limpio")

    if ($Reset) { Reset-Laboratorio } else { Write-Linea '[reset] No se pidio -Reset: el estado inicial de la BD no esta garantizado.' 'DarkYellow' }

    $h = Invoke-Sga -Metodo 'GET' -Ruta '/api/health'
    Write-Linea ("Healthcheck        : HTTP $($h.Status) " + $h.Texto)
    if ($h.Status -ne 200) { throw "El SGA no responde en $script:BaseUrl. Levantelo con .\iniciar.ps1 y repita." }
    Write-Linea ('-' * 78)
}

function Complete-Prueba {
    Write-Linea ('-' * 78)
    Write-Linea "RESUMEN DE METRICAS ($script:IdPrueba)" 'Green'
    foreach ($m in $script:Metricas) {
        Write-Linea ("  - {0}: {1} {2}" -f $m.Metrica, $m.Valor, $m.Unidad) 'Green'
    }
    $script:Filas | Export-Csv -Path $script:ArchivoCsv -NoTypeInformation -Encoding UTF8
    $script:Metricas | Export-Csv -Path $script:ArchivoMet -NoTypeInformation -Encoding UTF8
    Write-Linea ("Fin                : " + (Get-Date).ToString('yyyy-MM-dd HH:mm:ss zzz'))
    Write-Linea ('=' * 78)
    Write-Host ''
    Write-Host 'Archivos generados (SHA-256):' -ForegroundColor White
    foreach ($f in @($script:ArchivoLog, $script:ArchivoCsv, $script:ArchivoMet)) {
        $hash = (Get-FileHash -Algorithm SHA256 -Path $f).Hash
        Write-Host ("  {0}  {1}" -f $hash, $f)
    }
    Write-Host ''
    Write-Host '>>> Tome ahora la captura de esta ventana (ver 09_guia_ejecucion_y_capturas.md).' -ForegroundColor Magenta
}
