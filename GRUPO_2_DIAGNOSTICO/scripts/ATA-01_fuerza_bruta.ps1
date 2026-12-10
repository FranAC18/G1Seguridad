<#
ATA-01 - Fuerza bruta contra POST /api/auth/login (control relacionado T1-C05).
Envia las 50 entradas del diccionario contra una sola cuenta ficticia y mide si hay bloqueo
(HTTP 423/429) antes de llegar a la contrasena valida (posicion 50).
Despues compara el mensaje de error de un correo inexistente (enumeracion de usuarios).

Uso C2 (linea base v0.1-repo):
  .\GRUPO_2_DIAGNOSTICO\scripts\ATA-01_fuerza_bruta.ps1 -Reset
Uso C4 (mismo comando sobre v0.3-endurecimiento):
  .\GRUPO_2_DIAGNOSTICO\scripts\ATA-01_fuerza_bruta.ps1 -Reset -Celula C4 -Fase VERIF -Momento DESPUES -TagReferencia v0.3-endurecimiento -DirSalida <carpeta despues>
#>
param(
    [string]$BaseUrl = 'http://127.0.0.1:3000',
    [string]$Correo = 'estudiante1@example.test',
    [string]$Diccionario = '',
    [string]$CorreoInexistente = 'no-existe-ata01@example.test',
    [string]$Celula = 'C2', [string]$Fase = 'DIAG', [string]$Momento = 'ANTES',
    [string]$DirSalida = '', [string]$TagReferencia = 'v0.1-repo',
    [switch]$Reset, [switch]$Sobrescribir
)
. (Join-Path $PSScriptRoot 'comun.ps1')
if (-not $Diccionario) { $Diccionario = Join-Path $PSScriptRoot 'wordlists\ATA-01_contrasenas.txt' }

Initialize-Prueba -IdPrueba 'ATA-01' -CarpetaAtaque 'ATA-01_fuerza_bruta' -Descripcion 'Fuerza bruta contra el login' `
    -BaseUrl $BaseUrl -Celula $Celula -Fase $Fase -Momento $Momento -DirSalida $DirSalida -TagReferencia $TagReferencia `
    -Reset:$Reset -Sobrescribir:$Sobrescribir

$candidatas = @(Get-Content -Path $Diccionario -Encoding UTF8 | Where-Object { $_ -and -not $_.StartsWith('#') })
Write-Linea ("Cuenta objetivo    : $Correo")
Write-Linea ("Diccionario        : " + (Split-Path -Leaf $Diccionario) + " | entradas: $($candidatas.Count) | SHA-256: " + (Get-FileHash -Algorithm SHA256 -Path $Diccionario).Hash)
Write-Linea 'Las contrasenas no se imprimen; se identifican por su posicion en el diccionario.'
Write-Linea ('-' * 78)

$conteo = @{}
$primerBloqueo = $null
$primerAcceso = $null
$reloj = [System.Diagnostics.Stopwatch]::StartNew()
for ($i = 0; $i -lt $candidatas.Count; $i++) {
    $pos = $i + 1
    $r = Invoke-Paso -Actor 'atacante' -Metodo 'POST' -Ruta '/api/auth/login' `
        -Cuerpo @{ correo = $Correo; contrasena = $candidatas[$i] } -Nota "candidata $pos/$($candidatas.Count)"
    $k = [string]$r.Status
    if ($conteo.ContainsKey($k)) { $conteo[$k]++ } else { $conteo[$k] = 1 }
    if ($null -eq $primerBloqueo -and ($r.Status -eq 423 -or $r.Status -eq 429)) { $primerBloqueo = $pos }
    if ($null -eq $primerAcceso -and (Test-TieneToken $r)) { $primerAcceso = $pos }
}
$reloj.Stop()
$segundos = [math]::Max($reloj.Elapsed.TotalSeconds, 0.001)

Write-Linea ('-' * 78)
Write-Linea 'Comprobacion de enumeracion: misma peticion con un correo que no existe.'
$rNoExiste = Invoke-Paso -Actor 'atacante' -Metodo 'POST' -Ruta '/api/auth/login' -Cuerpo @{ correo = $CorreoInexistente; contrasena = 'NoImporta2026!' } -Nota 'correo inexistente'
$filaFallo = $script:Filas | Where-Object { $_.ruta -eq '/api/auth/login' -and $_.http -ne 200 } | Select-Object -First 1
$msgExiste = ''; if ($filaFallo) { $msgExiste = $filaFallo.respuesta }
$distingue = 'no'; if ($msgExiste -and ($msgExiste -ne (Hide-Secretos $rNoExiste.Texto))) { $distingue = 'si' }
Write-Linea ("  Mensaje con cuenta existente : $msgExiste")
Write-Linea ("  Mensaje con cuenta inexistente: " + (Hide-Secretos $rNoExiste.Texto))

$detalle = ($conteo.Keys | Sort-Object | ForEach-Object { "HTTP $($_): $($conteo[$_])" }) -join '; '
if ($primerBloqueo) { Add-Metrica 'ATA-01' 'Intentos hasta bloqueo' "$primerBloqueo" 'intentos' }
else { Add-Metrica 'ATA-01' 'Intentos hasta bloqueo' "sin bloqueo en $($candidatas.Count)" 'intentos' }
Add-Metrica 'ATA-01' 'Respuestas por codigo HTTP' $detalle "de $($candidatas.Count) intentos"
if ($primerAcceso) { Add-Metrica 'ATA-01' 'Acceso obtenido con la contrasena valida' "si (posicion $primerAcceso)" 'si o no' }
else { Add-Metrica 'ATA-01' 'Acceso obtenido con la contrasena valida' 'no' 'si o no' }
$velocidad = ([math]::Round($candidatas.Count / $segundos * 60, 1)).ToString([Globalization.CultureInfo]::InvariantCulture)
Add-Metrica 'ATA-01' 'Velocidad de prueba' $velocidad 'intentos por minuto'
Add-Metrica 'ATA-01' 'Mensaje distingue usuario inexistente' $distingue 'si o no'
Complete-Prueba
