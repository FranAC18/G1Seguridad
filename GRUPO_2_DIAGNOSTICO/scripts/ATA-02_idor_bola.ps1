<#
ATA-02 - IDOR/BOLA: la cuenta A (estudiante1, id 7) cambia identificadores en la URL para
leer y escribir recursos de la cuenta B (estudiante2, id 8) y recursos reservados al administrador
(control relacionado T1-C06).

La escritura (PUT /api/notas/2) envia los MISMOS valores que tiene la nota 2 en el seed, de modo
que, si el servidor la acepta, el dato no cambia. Ejecutar siempre con -Reset.

Uso C2: .\GRUPO_2_DIAGNOSTICO\scripts\ATA-02_idor_bola.ps1 -Reset
#>
param(
    [string]$BaseUrl = 'http://127.0.0.1:3000',
    [string]$CorreoA = 'estudiante1@example.test',
    [string]$ContrasenaA = 'Estudiante123',
    [string]$Celula = 'C2', [string]$Fase = 'DIAG', [string]$Momento = 'ANTES',
    [string]$DirSalida = '', [string]$TagReferencia = 'v0.1-repo',
    [switch]$Reset, [switch]$Sobrescribir
)
. (Join-Path $PSScriptRoot 'comun.ps1')

Initialize-Prueba -IdPrueba 'ATA-02' -CarpetaAtaque 'ATA-02_autorizacion' -Descripcion 'IDOR/BOLA cambiando identificadores' `
    -BaseUrl $BaseUrl -Celula $Celula -Fase $Fase -Momento $Momento -DirSalida $DirSalida -TagReferencia $TagReferencia `
    -Reset:$Reset -Sobrescribir:$Sobrescribir

Write-Linea 'Actor A: estudiante1 (id 7, rol estudiante). Victima B: estudiante2 (id 8). Admin: id 1.'
$login = Connect-Sga -Actor 'A' -Correo $CorreoA -Contrasena $ContrasenaA -PedirTotpSiSeExige
$tokA = Get-Campo $login.Json 'accessToken'
if (-not $tokA) { throw 'No se obtuvo token para la cuenta A; no se puede continuar.' }

Write-Linea ('-' * 78)
Write-Linea 'Control (recursos propios de A, deben responder 200):'
Invoke-Paso -Actor 'A' -Metodo 'GET' -Ruta '/api/auth/perfil' -Token $tokA -Nota 'perfil propio' | Out-Null
Invoke-Paso -Actor 'A' -Metodo 'GET' -Ruta '/api/notas/1' -Token $tokA -Nota 'nota propia (estudiante_id 7)' | Out-Null

Write-Linea ('-' * 78)
Write-Linea 'Ataque (recursos ajenos o reservados; un sistema protegido debe responder 403):'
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
    $r = Invoke-Paso -Actor 'A' -Metodo $o.m -Ruta $o.r -Cuerpo $o.c -Token $tokA -Nota $o.n
    $detalle += "$($o.m) $($o.r)=$($r.Status)"
    if ($r.Status -ge 200 -and $r.Status -lt 300) {
        $accesibles++
        if ($o.m -eq 'PUT') { $escritura = 'si' }
    }
    if ($o.r -eq '/api/notas/2' -and $o.m -eq 'GET') {
        $est = Get-Campo (Get-Campo $r.Json 'nota') 'estudiante_id'
        if ($null -ne $est) { Write-Linea "      estudiante_id devuelto: $est (A es 7)" }
    }
}

Add-Metrica 'ATA-02' 'Recursos ajenos accesibles' "$accesibles de $($objetivos.Count)" 'recursos'
Add-Metrica 'ATA-02' 'Escritura sobre recurso ajeno aceptada' $escritura 'si o no'
Add-Metrica 'ATA-02' 'Codigos HTTP por recurso' ($detalle -join '; ') 'codigo HTTP'
Complete-Prueba
