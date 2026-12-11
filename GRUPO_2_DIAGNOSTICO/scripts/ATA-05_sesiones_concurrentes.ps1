<#
ATA-05 - Sesiones concurrentes (control relacionado T1-C04). Cuenta: estudiante4.
Dos logins seguidos desde dos "navegadores" (User-Agent distinto). Se mide cuantas sesiones
quedan activas y si el token de la primera sesion sigue funcionando.
Ejecutar con -Reset (ATA-03 deja sesiones de estudiante4 en la BD).

Uso C2: .\GRUPO_2_DIAGNOSTICO\scripts\ATA-05_sesiones_concurrentes.ps1 -Reset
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

Initialize-Prueba -IdPrueba 'ATA-05' -CarpetaAtaque 'ATA-05_sesiones' -Descripcion 'Sesiones concurrentes de una misma cuenta' `
    -BaseUrl $BaseUrl -Celula $Celula -Fase $Fase -Momento $Momento -DirSalida $DirSalida -TagReferencia $TagReferencia `
    -Reset:$Reset -Sobrescribir:$Sobrescribir

$uaA = 'C2-navegador-A'
$uaB = 'C2-navegador-B'
$l1 = Connect-Sga -Actor 'navegador-A' -Correo $Correo -Contrasena $Contrasena -Nota 'login 1' -UserAgent $uaA -PedirTotpSiSeExige
$t1 = Get-Campo $l1.Json 'accessToken'
Write-Linea ("      sesionesActivas tras login 1: " + (Get-Campo $l1.Json 'sesionesActivas'))
$l2 = Connect-Sga -Actor 'navegador-B' -Correo $Correo -Contrasena $Contrasena -Nota 'login 2' -UserAgent $uaB -PedirTotpSiSeExige
$t2 = Get-Campo $l2.Json 'accessToken'
Write-Linea ("      sesionesActivas tras login 2: " + (Get-Campo $l2.Json 'sesionesActivas'))
if (-not $t1 -or -not $t2) { throw 'No se obtuvieron los dos tokens; no se puede continuar.' }

Write-Linea ('-' * 78)
$p1 = Invoke-Paso -Actor 'navegador-A' -Metodo 'GET' -Ruta '/api/auth/perfil' -Token $t1 -UserAgent $uaA -Nota 'token de la 1ra sesion despues del 2do login'
$p2 = Invoke-Paso -Actor 'navegador-B' -Metodo 'GET' -Ruta '/api/auth/perfil' -Token $t2 -UserAgent $uaB -Nota 'token de la 2da sesion'

$activas = Get-Campo $p2.Json 'sesionesActivas'
if ($null -eq $activas) { $activas = Get-Campo $l2.Json 'sesionesActivas' }
$validas = 0
if ($p1.Status -eq 200) { $validas++ }
if ($p2.Status -eq 200) { $validas++ }
Add-Metrica 'ATA-05' 'Sesiones activas simultaneas (segun la API)' "$activas" 'sesiones'
Add-Metrica 'ATA-05' 'Tokens que siguen funcionando tras 2 logins' "$validas de 2" 'tokens'
Add-Metrica 'ATA-05' 'Codigo HTTP del token de la primera sesion' "$($p1.Status)" 'codigo HTTP'
Complete-Prueba
