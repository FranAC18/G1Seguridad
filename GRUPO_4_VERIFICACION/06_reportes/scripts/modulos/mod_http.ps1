# mod_http.ps1 - Modulo HTTP y proteccion de secretos para C4 (PowerShell 5.1+)

$script:Http = New-Object System.Net.Http.HttpClient
$script:Http.Timeout = [TimeSpan]::FromSeconds(20)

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
    if ($script:Config -and $script:Config.modulos -and -not $script:Config.modulos.enmascarar_secretos) {
        return $Texto
    }
    $patronCampo = '"(accessToken|refreshToken|desafioToken|token|secreto|secret|totpSecret|otpauthUrl|otpauthUri|otpauth|qr|qrDataUrl|codigosRecuperacion)"\s*:\s*"([^"]+)"'
    $t = [regex]::Replace($Texto, $patronCampo, {
            param($m) '"' + $m.Groups[1].Value + '":"' + (Get-HuellaToken $m.Groups[2].Value) + '"'
        })
    $t = [regex]::Replace($t, 'eyJ[A-Za-z0-9_\-]+\.[A-Za-z0-9_\-]+\.[A-Za-z0-9_\-]+', {
            param($m) Get-HuellaToken $m.Value
        })
    return $t
}

function Write-LineaC4 {
    param([string]$Texto = '', [string]$Color = '')
    if ($Color) { Write-Host $Texto -ForegroundColor $Color } else { Write-Host $Texto }
    if ($script:GuardarRaw -and $script:ArchivoLog) {
        Add-Content -Path $script:ArchivoLog -Value $Texto -Encoding UTF8
    }
}

function Get-VidaJwtSegundos {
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

function Invoke-SgaC4 {
    param(
        [Parameter(Mandatory = $true)][string]$Metodo,
        [Parameter(Mandatory = $true)][string]$Ruta,
        $Cuerpo = $null,
        [string]$Token = '',
        [string]$UserAgent = 'C4-verificacion-powershell'
    )
    if ($script:BaseUrl -notmatch '^http://(127\.0\.0\.1|localhost|\[::1\]):\d+$') {
        throw "Rechazado: solo laboratorio local (127.0.0.1). Recibido: $script:BaseUrl"
    }
    $req = [System.Net.Http.HttpRequestMessage]::new([System.Net.Http.HttpMethod]::new($Metodo), [Uri]($script:BaseUrl + $Ruta))
    $req.Headers.TryAddWithoutValidation('User-Agent', $UserAgent) | Out-Null
    if ($Token) { $req.Headers.TryAddWithoutValidation('Authorization', "Bearer $Token") | Out-Null }
    if ($null -ne $Cuerpo) {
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

function Invoke-PasoC4 {
    param(
        [Parameter(Mandatory = $true)][string]$Actor,
        [Parameter(Mandatory = $true)][string]$Metodo,
        [Parameter(Mandatory = $true)][string]$Ruta,
        $Cuerpo = $null,
        [string]$Token = '',
        [string]$Nota = '',
        [string]$UserAgent = 'C4-verificacion-powershell'
    )
    $script:NumPeticion++
    $r = Invoke-SgaC4 -Metodo $Metodo -Ruta $Ruta -Cuerpo $Cuerpo -Token $Token -UserAgent $UserAgent
    $hora = (Get-Date).ToString('HH:mm:ss.fff')
    $resumen = Hide-Secretos $r.Texto
    if ($resumen -and $resumen.Length -gt 300) { $resumen = $resumen.Substring(0, 300) + '...(recortado)' }
    $color = 'Gray'
    if ($r.Status -ge 200 -and $r.Status -lt 300) { $color = 'Yellow' }
    if ($r.Status -ge 400) { $color = 'Cyan' }
    $tok = ''
    if ($Token) { $tok = ' [Bearer ' + (Get-HuellaToken $Token) + ']' }
    Write-LineaC4 ("#{0:D3} {1} {2} {3} {4}{5} -> HTTP {6} ({7} ms) {8}" -f $script:NumPeticion, $hora, $Actor, $Metodo, $Ruta, $tok, $r.Status, $r.Ms, $Nota) $color
    Write-LineaC4 ("      respuesta: " + $resumen)
    $script:Filas.Add([pscustomobject]@{
            n = $script:NumPeticion; hora = $hora; actor = $Actor; metodo = $Metodo; ruta = $Ruta
            token = $(if ($Token) { Get-HuellaToken $Token } else { '' })
            http = $r.Status; ms = $r.Ms; nota = $Nota; respuesta = $resumen
        })
    return $r
}

function Test-TieneTokenC4 {
    param($Respuesta)
    return [bool](Get-Campo $Respuesta.Json 'accessToken')
}
