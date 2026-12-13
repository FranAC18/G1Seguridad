# mod_ata04_totp.ps1 - ATA-04 Bypass de TOTP, anti-replay real y enrolamiento obligatorio

function Invoke-Ata04C4 {
    param(
        [string]$Correo = 'estudiante5@example.test',
        [string]$Contrasena = 'EstudioLab5!',
        [string]$CorreoEnrolamiento = 'estudiante6@example.test',
        [string]$ContrasenaEnrolamiento = 'EstudioLab6!',
        [switch]$Sobrescribir
    )
    Initialize-PruebaC4 -IdPrueba 'ATA-04' -CarpetaAtaque 'ATA-04' -Descripcion 'Bypass de TOTP y anti-replay real (T1-C02)' -Sobrescribir:$Sobrescribir

    Write-LineaC4 'Paso 1: login solo con contrasena (estudiante5).'
    $r1 = Invoke-PasoC4 -Actor 'atacante' -Metodo 'POST' -Ruta '/api/auth/login' -Cuerpo @{ correo = $Correo; contrasena = $Contrasena } -Nota 'sin codigo TOTP'
    $sinCodigo = 'no'; if (Test-TieneTokenC4 $r1) { $sinCodigo = 'si' }
    $mfa = 'no'; if (Get-Campo $r1.Json 'mfa_required') { $mfa = 'si' }
    $desafio1 = Get-Campo $r1.Json 'desafioToken'

    Write-LineaC4 ('-' * 78)
    Write-LineaC4 'Paso 2: prueba anti-replay en la misma ventana de 30 s.'
    if ($script:Config.modulos.flujo_totp_dos_pasos -and $desafio1) {
        # Asegurar margen suficiente dentro de la ventana actual de 30 s
        if (([int](Get-Date).Second % 30) -gt 24) {
            Wait-SiguienteVentanaTotpC4
        }
        $codigo = Get-CodigoTotpLabC4 -Correo $Correo
        $r2 = Invoke-PasoC4 -Actor 'victima' -Metodo 'POST' -Ruta '/api/auth/totp/verificar' -Cuerpo @{ desafioToken = $desafio1; codigo = $codigo } -Nota 'TOTP real, 1er uso'

        # Obtener segundo desafio para comprobar que el MISMO codigo es rechazado (anti-replay)
        $r1b = Invoke-PasoC4 -Actor 'atacante' -Metodo 'POST' -Ruta '/api/auth/login' -Cuerpo @{ correo = $Correo; contrasena = $Contrasena } -Nota 'nuevo desafio para replay'
        $desafio2 = Get-Campo $r1b.Json 'desafioToken'
        $r3 = Invoke-PasoC4 -Actor 'atacante' -Metodo 'POST' -Ruta '/api/auth/totp/verificar' -Cuerpo @{ desafioToken = $desafio2; codigo = $codigo } -Nota 'mismo codigo, 2do uso (anti-replay)'
        $reuso = 'no'; if ((Test-TieneTokenC4 $r2) -and (Test-TieneTokenC4 $r3)) { $reuso = 'si' }

        Write-LineaC4 ('-' * 78)
        Write-LineaC4 'Paso 3: cuenta sin TOTP configurado (estudiante6) debe exigir enrolamiento.'
        $rEnrol = Invoke-PasoC4 -Actor 'usuario' -Metodo 'POST' -Ruta '/api/auth/login' -Cuerpo @{ correo = $CorreoEnrolamiento; contrasena = $ContrasenaEnrolamiento } -Nota 'enrolamiento requerido'
        $enrolReq = 'no'; if ((Get-Campo $rEnrol.Json 'mfa_enrolamiento_requerido') -and -not (Test-TieneTokenC4 $rEnrol)) { $enrolReq = 'si' }
        Add-MetricaC4 'ATA-04' 'Enrolamiento obligatorio en cuenta nueva' "$enrolReq (HTTP $($rEnrol.Status))" 'si o no'
    } else {
        $r2 = Invoke-PasoC4 -Actor 'atacante' -Metodo 'POST' -Ruta '/api/auth/login' -Cuerpo @{ correo = $Correo; contrasena = $Contrasena; codigoTotp = '123456' } -Nota 'modo v0.1 codigo arbitrario 1'
        $r3 = Invoke-PasoC4 -Actor 'atacante' -Metodo 'POST' -Ruta '/api/auth/login' -Cuerpo @{ correo = $Correo; contrasena = $Contrasena; codigoTotp = '123456' } -Nota 'modo v0.1 codigo arbitrario 2'
        $reuso = 'no'; if ((Test-TieneTokenC4 $r2) -and (Test-TieneTokenC4 $r3)) { $reuso = 'si' }
    }

    Add-MetricaC4 'ATA-04' 'Acceso sin codigo TOTP' "$sinCodigo (HTTP $($r1.Status))" 'si o no'
    Add-MetricaC4 'ATA-04' 'Servidor responde mfa_required' $mfa 'si o no'
    Add-MetricaC4 'ATA-04' 'Mismo codigo aceptado dos veces' "$reuso (HTTP $($r2.Status) y $($r3.Status))" 'si o no'
    Complete-PruebaC4
}
