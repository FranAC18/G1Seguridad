# mod_ata05_sesiones.ps1 - ATA-05 Sesiones concurrentes con dos logins TOTP validos

function Invoke-Ata05C4 {
    param(
        [string]$Correo = 'estudiante4@example.test',
        [string]$Contrasena = 'Campus2026!',
        [switch]$Sobrescribir
    )
    Initialize-PruebaC4 -IdPrueba 'ATA-05' -CarpetaAtaque 'ATA-05' -Descripcion 'Sesiones concurrentes de una misma cuenta (T1-C04)' -Sobrescribir:$Sobrescribir

    $uaA = 'C4-navegador-A'
    $uaB = 'C4-navegador-B'

    $l1 = Connect-SgaC4 -Actor 'navegador-A' -Correo $Correo -Contrasena $Contrasena -Nota 'login 1' -UserAgent $uaA -CompletarTotp
    $t1 = Get-Campo $l1.Json 'accessToken'
    if (-not $t1) { throw 'ATA-05: no se obtuvo accessToken en login 1.' }
    Write-LineaC4 ("      sesionesActivas tras login 1: " + (Get-Campo $l1.Json 'sesionesActivas'))

    if ($script:Config.modulos.flujo_totp_dos_pasos) {
        Wait-SiguienteVentanaTotpC4
    }

    $l2 = Connect-SgaC4 -Actor 'navegador-B' -Correo $Correo -Contrasena $Contrasena -Nota 'login 2' -UserAgent $uaB -CompletarTotp
    $t2 = Get-Campo $l2.Json 'accessToken'
    if (-not $t2) { throw 'ATA-05: no se obtuvo accessToken en login 2.' }
    Write-LineaC4 ("      sesionesActivas tras login 2: " + (Get-Campo $l2.Json 'sesionesActivas'))

    Write-LineaC4 ('-' * 78)
    $p1 = Invoke-PasoC4 -Actor 'navegador-A' -Metodo 'GET' -Ruta '/api/auth/perfil' -Token $t1 -UserAgent $uaA -Nota 'token 1ra sesion tras 2do login'
    $p2 = Invoke-PasoC4 -Actor 'navegador-B' -Metodo 'GET' -Ruta '/api/auth/perfil' -Token $t2 -UserAgent $uaB -Nota 'token 2da sesion'

    $activas = Get-Campo $p2.Json 'sesionesActivas'
    if ($null -eq $activas) { $activas = Get-Campo $l2.Json 'sesionesActivas' }
    $validas = 0
    if ($p1.Status -eq 200) { $validas++ }
    if ($p2.Status -eq 200) { $validas++ }

    Add-MetricaC4 'ATA-05' 'Sesiones activas simultaneas (segun API)' "$activas" 'sesiones'
    Add-MetricaC4 'ATA-05' 'Tokens que siguen funcionando tras 2 logins' "$validas de 2" 'tokens'
    Add-MetricaC4 'ATA-05' 'Codigo HTTP del token de primera sesion' "$($p1.Status)" 'codigo HTTP'
    Complete-PruebaC4
}
