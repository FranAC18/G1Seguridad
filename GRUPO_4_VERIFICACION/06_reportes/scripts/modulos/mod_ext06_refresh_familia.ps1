# mod_ext06_refresh_familia.ps1 - Prueba complementaria EXT-06: rotacion de refresh activo y revocacion de familia ante reutilizacion (T1-C03)

function Invoke-Ext06RefreshFamiliaC4 {
    param(
        [string]$Correo = 'estudiante4@example.test',
        [string]$Contrasena = 'Campus2026!',
        [switch]$Sobrescribir
    )
    Initialize-PruebaC4 -IdPrueba 'EXT-06' -CarpetaAtaque 'EXT-06_refresh_familia' -Descripcion 'Rotacion de refresh activo y revocacion de familia ante reutilizacion (T1-C03)' -Sobrescribir:$Sobrescribir

    $login = Connect-SgaC4 -Actor 'victima' -Correo $Correo -Contrasena $Contrasena -CompletarTotp
    $access1 = Get-Campo $login.Json 'accessToken'
    $refresh1 = Get-Campo $login.Json 'refreshToken'
    if (-not $access1 -or -not $refresh1) { throw 'EXT-06: no se obtuvieron tokens iniciales.' }

    Write-LineaC4 ("Access inicial  : " + (Get-HuellaToken $access1))
    Write-LineaC4 ("Refresh inicial : " + (Get-HuellaToken $refresh1))
    Write-LineaC4 ('-' * 78)

    # Paso 1: rotacion legitima R1 -> R2
    $rRot = Invoke-PasoC4 -Actor 'victima' -Metodo 'POST' -Ruta '/api/auth/refresh' -Cuerpo @{ refreshToken = $refresh1 } -Nota 'rotacion legitima R1 -> R2'
    $access2 = Get-Campo $rRot.Json 'accessToken'
    $refresh2 = Get-Campo $rRot.Json 'refreshToken'
    $roto = 'no'
    if ($rRot.Status -eq 200 -and $refresh2 -and ($refresh2 -ne $refresh1)) { $roto = 'si' }
    Write-LineaC4 ("Access rotado   : " + (Get-HuellaToken $access2))
    Write-LineaC4 ("Refresh rotado  : " + (Get-HuellaToken $refresh2))

    # Paso 2: verificar que el access anterior (A1) quedo invalidado tras la rotacion
    $rA1 = Invoke-PasoC4 -Actor 'atacante' -Metodo 'GET' -Ruta '/api/auth/perfil' -Token $access1 -Nota 'uso de access previo A1 tras rotacion'

    # Paso 3: reutilizacion maliciosa de R1 (ya consumido) -> debe responder 401 refresh_reutilizado y revocar toda la familia
    $rReuso = Invoke-PasoC4 -Actor 'atacante' -Metodo 'POST' -Ruta '/api/auth/refresh' -Cuerpo @{ refreshToken = $refresh1 } -Nota 'reutilizacion de R1 ya rotado (dispara revocacion de familia)'
    $codReuso = Get-Campo $rReuso.Json 'codigo'

    # Paso 4: comprobar que R2 y A2 (de la misma familia) tambien quedaron revocados
    $rR2 = Invoke-PasoC4 -Actor 'victima' -Metodo 'POST' -Ruta '/api/auth/refresh' -Cuerpo @{ refreshToken = $refresh2 } -Nota 'intento de usar R2 tras revocacion de familia'
    $rA2 = Invoke-PasoC4 -Actor 'victima' -Metodo 'GET' -Ruta '/api/auth/perfil' -Token $access2 -Nota 'intento de usar A2 tras revocacion de familia'

    $familiaRevocada = 'no'
    if ($rReuso.Status -eq 401 -and $rR2.Status -eq 401 -and $rA2.Status -eq 401) { $familiaRevocada = 'si' }

    Add-MetricaC4 'EXT-06' 'Rotacion de refresh genera token distinto' "$roto (HTTP $($rRot.Status))" 'si o no'
    Add-MetricaC4 'EXT-06' 'Access previo tras rotacion' "HTTP $($rA1.Status)" 'codigo HTTP'
    Add-MetricaC4 'EXT-06' 'Reutilizacion de refresh rotado' "HTTP $($rReuso.Status) ($codReuso)" 'codigo HTTP'
    Add-MetricaC4 'EXT-06' 'Familia revocada (R2 y A2 invalidados)' "$familiaRevocada (R2=$($rR2.Status), A2=$($rA2.Status))" 'si o no'
    Complete-PruebaC4
}
