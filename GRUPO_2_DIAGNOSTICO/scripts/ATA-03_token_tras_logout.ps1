<#
ATA-03 - Reutilizacion del access token y del refresh token despues de cerrar sesion
(control relacionado T1-C03). Cuenta ficticia: estudiante4.
Los tokens nunca se imprimen; se muestran como huellas tok#<sha256 corto> para poder
comprobar que se reutiliza exactamente el mismo token.

Uso C2: .\GRUPO_2_DIAGNOSTICO\scripts\ATA-03_token_tras_logout.ps1 -Reset
#>
param(
    [string]$BaseUrl = 'http://127.0.0.1:3000',
    [string]$Correo = 'estudiante4@example.test',
    [string]$Contrasena = 'Campus2026!',
    [string]$Celula = 'C2', [string]$Fase = 'DIAG', [string]$Momento = 'ANTES',
    [string]$DirSalida = '', [string]$TagReferencia = 'v0.1-repo',
    [switch]$Reset, [switch]$Sobrescribir
)
. (Join-Path $PSScriptRoot 'comun.ps1')

Initialize-Prueba -IdPrueba 'ATA-03' -CarpetaAtaque 'ATA-03_tokens' -Descripcion 'Reutilizar tokens despues del logout' `
    -BaseUrl $BaseUrl -Celula $Celula -Fase $Fase -Momento $Momento -DirSalida $DirSalida -TagReferencia $TagReferencia `
    -Reset:$Reset -Sobrescribir:$Sobrescribir

$login = Connect-Sga -Actor 'victima' -Correo $Correo -Contrasena $Contrasena -PedirTotpSiSeExige
$access1 = Get-Campo $login.Json 'accessToken'
$refresh1 = Get-Campo $login.Json 'refreshToken'
if (-not $access1) { throw 'No se obtuvo token; no se puede continuar.' }
Write-Linea ("Access robado : " + (Get-HuellaToken $access1) + " | expiraEn declarado: " + (Get-Campo $login.Json 'expiraEn'))
Write-Linea ("Refresh robado: " + (Get-HuellaToken $refresh1))
$vida = Get-VidaJwtSegundos $access1
if ($null -ne $vida) { Write-Linea "Vida del access token (exp - iat): $vida s" } else { Write-Linea 'Vida del access token: no se pudo leer (no es JWT)' }

Write-Linea ('-' * 78)
Invoke-Paso -Actor 'victima' -Metodo 'GET' -Ruta '/api/auth/perfil' -Token $access1 -Nota 'uso legitimo antes del logout' | Out-Null
Invoke-Paso -Actor 'victima' -Metodo 'POST' -Ruta '/api/auth/logout' -Token $access1 -Cuerpo @{ refreshToken = $refresh1 } -Nota 'la victima cierra sesion' | Out-Null

Write-Linea ('-' * 78)
Write-Linea 'El atacante reutiliza los tokens copiados antes del logout:'
$rAcc = Invoke-Paso -Actor 'atacante' -Metodo 'GET' -Ruta '/api/auth/perfil' -Token $access1 -Nota 'replay del access tras logout'
$rRef1 = Invoke-Paso -Actor 'atacante' -Metodo 'POST' -Ruta '/api/auth/refresh' -Cuerpo @{ refreshToken = $refresh1 } -Nota 'replay del refresh tras logout (1er uso)'
$rRef2 = Invoke-Paso -Actor 'atacante' -Metodo 'POST' -Ruta '/api/auth/refresh' -Cuerpo @{ refreshToken = $refresh1 } -Nota 'mismo refresh por segunda vez'
$rota = 'no aplica'
$refDevuelto = Get-Campo $rRef1.Json 'refreshToken'
if ($refDevuelto) {
    if ($refDevuelto -eq $refresh1) { $rota = 'no (devuelve el mismo refresh)' } else { $rota = 'si (entrega un refresh distinto)' }
    Write-Linea ("      refresh devuelto: " + (Get-HuellaToken $refDevuelto))
}
$access2 = Get-Campo $rRef1.Json 'accessToken'
$rNuevo = $null
if ($access2) {
    $rNuevo = Invoke-Paso -Actor 'atacante' -Metodo 'GET' -Ruta '/api/auth/perfil' -Token $access2 -Nota 'uso del access nuevo obtenido tras logout'
}

Add-Metrica 'ATA-03' 'Codigo HTTP de acceso tras logout' "$($rAcc.Status)" 'codigo HTTP'
$refOk = 'no'; if ($rRef1.Status -eq 200 -and (Test-TieneToken $rRef1)) { $refOk = 'si' }
Add-Metrica 'ATA-03' 'Refresh aceptado tras logout' "$refOk (HTTP $($rRef1.Status))" 'si o no'
$reuso = 'no'; if ((Test-TieneToken $rRef1) -and (Test-TieneToken $rRef2)) { $reuso = 'si' }
Add-Metrica 'ATA-03' 'Refresh reutilizable' "$reuso (HTTP $($rRef1.Status) y $($rRef2.Status))" 'si o no'
Add-Metrica 'ATA-03' 'Rotacion del refresh' $rota 'descripcion'
if ($null -ne $vida) { Add-Metrica 'ATA-03' 'Vida del access token' "$vida" 'segundos' }
if ($rNuevo) { Add-Metrica 'ATA-03' 'Sesion renovada usable tras logout' "HTTP $($rNuevo.Status)" 'codigo HTTP' }
Complete-Prueba
