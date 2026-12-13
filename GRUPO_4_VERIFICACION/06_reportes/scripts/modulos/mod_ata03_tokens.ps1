# mod_ata03_tokens.ps1 - ATA-03 Reutilizacion de access/refresh tras logout y rotacion

function Invoke-Ata03C4 {
    param(
        [string]$Correo = 'estudiante4@example.test',
        [string]$Contrasena = 'Campus2026!',
        [switch]$Sobrescribir
    )
    Initialize-PruebaC4 -IdPrueba 'ATA-03' -CarpetaAtaque 'ATA-03' -Descripcion 'Reutilizar tokens tras logout y rotacion (T1-C03)' -Sobrescribir:$Sobrescribir

    $login = Connect-SgaC4 -Actor 'victima' -Correo $Correo -Contrasena $Contrasena -CompletarTotp
    $access1 = Get-Campo $login.Json 'accessToken'
    $refresh1 = Get-Campo $login.Json 'refreshToken'
    if (-not $access1) { throw 'ATA-03: no se obtuvo accessToken.' }
    Write-LineaC4 ("Access robado : " + (Get-HuellaToken $access1) + " | expiraEn declarado: " + (Get-Campo $login.Json 'expiraEn'))
    Write-LineaC4 ("Refresh robado: " + (Get-HuellaToken $refresh1))
    $vida = Get-VidaJwtSegundos $access1
    if ($null -ne $vida) { Write-LineaC4 "Vida del access token (exp - iat): $vida s" }

    Write-LineaC4 ('-' * 78)
    Invoke-PasoC4 -Actor 'victima' -Metodo 'GET' -Ruta '/api/auth/perfil' -Token $access1 -Nota 'uso legitimo antes del logout' | Out-Null
    Invoke-PasoC4 -Actor 'victima' -Metodo 'POST' -Ruta '/api/auth/logout' -Token $access1 -Cuerpo @{ refreshToken = $refresh1 } -Nota 'la victima cierra sesion' | Out-Null

    Write-LineaC4 ('-' * 78)
    Write-LineaC4 'El atacante reutiliza los tokens copiados antes del logout:'
    $rAcc = Invoke-PasoC4 -Actor 'atacante' -Metodo 'GET' -Ruta '/api/auth/perfil' -Token $access1 -Nota 'replay del access tras logout'
    $rRef1 = Invoke-PasoC4 -Actor 'atacante' -Metodo 'POST' -Ruta '/api/auth/refresh' -Cuerpo @{ refreshToken = $refresh1 } -Nota 'replay del refresh tras logout (1er uso)'
    $rRef2 = Invoke-PasoC4 -Actor 'atacante' -Metodo 'POST' -Ruta '/api/auth/refresh' -Cuerpo @{ refreshToken = $refresh1 } -Nota 'mismo refresh por segunda vez'

    $refOk = 'no'; if ($rRef1.Status -eq 200 -and (Test-TieneTokenC4 $rRef1)) { $refOk = 'si' }
    $reuso = 'no'; if ((Test-TieneTokenC4 $rRef1) -and (Test-TieneTokenC4 $rRef2)) { $reuso = 'si' }

    Add-MetricaC4 'ATA-03' 'Codigo HTTP de acceso tras logout' "$($rAcc.Status)" 'codigo HTTP'
    Add-MetricaC4 'ATA-03' 'Refresh aceptado tras logout' "$refOk (HTTP $($rRef1.Status))" 'si o no'
    Add-MetricaC4 'ATA-03' 'Refresh reutilizable' "$reuso (HTTP $($rRef1.Status) y $($rRef2.Status))" 'si o no'
    if ($null -ne $vida) { Add-MetricaC4 'ATA-03' 'Vida del access token' "$vida" 'segundos' }
    Complete-PruebaC4
}
