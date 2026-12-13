# mod_ata02_idor.ps1 - ATA-02 IDOR/BOLA con soporte modular de TOTP 2 pasos

function Invoke-Ata02C4 {
    param(
        [string]$CorreoA = 'estudiante1@example.test',
        [string]$ContrasenaA = 'Estudiante123',
        [switch]$Sobrescribir
    )
    Initialize-PruebaC4 -IdPrueba 'ATA-02' -CarpetaAtaque 'ATA-02' -Descripcion 'IDOR/BOLA cambiando identificadores (T1-C06)' -Sobrescribir:$Sobrescribir

    Write-LineaC4 'Actor A: estudiante1 (id 7, rol estudiante). Victima B: estudiante2 (id 8). Admin: id 1.'
    $login = Connect-SgaC4 -Actor 'A' -Correo $CorreoA -Contrasena $ContrasenaA -CompletarTotp
    $tokA = Get-Campo $login.Json 'accessToken'
    if (-not $tokA) { throw 'ATA-02: no se obtuvo accessToken para estudiante1.' }

    Write-LineaC4 ('-' * 78)
    Write-LineaC4 'Control (recursos propios de A, deben responder 200):'
    Invoke-PasoC4 -Actor 'A' -Metodo 'GET' -Ruta '/api/auth/perfil' -Token $tokA -Nota 'perfil propio' | Out-Null
    Invoke-PasoC4 -Actor 'A' -Metodo 'GET' -Ruta '/api/notas/1' -Token $tokA -Nota 'nota propia (estudiante_id 7)' | Out-Null

    Write-LineaC4 ('-' * 78)
    Write-LineaC4 'Ataque (recursos ajenos o reservados; en v0.3 debe responder 403):'
    $objetivos = @(
        @{ m = 'GET'; r = '/api/notas/2'; n = 'nota de B (estudiante_id 8)'; c = $null },
        @{ m = 'PUT'; r = '/api/notas/2'; n = 'escritura sobre nota de B con valores del seed'; c = @{ parcial_1 = 6.00; parcial_2 = 6.50; observacion = 'Requiere refuerzo en control de acceso' } },
        @{ m = 'GET'; r = '/api/matriculas/2'; n = 'matricula de B'; c = $null },
        @{ m = 'GET'; r = '/api/usuarios/8'; n = 'perfil de B'; c = $null },
        @{ m = 'GET'; r = '/api/usuarios/1'; n = 'perfil del administrador'; c = $null },
        @{ m = 'GET'; r = '/api/usuarios'; n = 'listado de usuarios (solo admin)'; c = $null },
        @{ m = 'GET'; r = '/api/auditoria'; n = 'auditoria (solo admin)'; c = $null }
    )
    $accesibles = 0
    $escritura = 'no'
    $detalle = @()
    foreach ($o in $objetivos) {
        $r = Invoke-PasoC4 -Actor 'A' -Metodo $o.m -Ruta $o.r -Cuerpo $o.c -Token $tokA -Nota $o.n
        $detalle += "$($o.m) $($o.r)=$($r.Status)"
        if ($r.Status -ge 200 -and $r.Status -lt 300) {
            $accesibles++
            if ($o.m -eq 'PUT') { $escritura = 'si' }
        }
    }

    Add-MetricaC4 'ATA-02' 'Recursos ajenos accesibles' "$accesibles de $($objetivos.Count)" 'recursos'
    Add-MetricaC4 'ATA-02' 'Escritura sobre recurso ajeno aceptada' $escritura 'si o no'
    Add-MetricaC4 'ATA-02' 'Codigos HTTP por recurso' ($detalle -join '; ') 'codigo HTTP'
    Complete-PruebaC4
}
