<#
ATA-04 - Bypass del segundo factor TOTP (control relacionado T1-C02). Cuenta: estudiante5.
Paso 1: login solo con contrasena (sin codigoTotp). Se mide si el servidor entrega sesion
        o responde mfa_required.
Paso 2: dos logins con el MISMO codigo (-CodigoTotp). Se mide si el mismo codigo se acepta dos veces.

En v0.1 ninguna cuenta tiene TOTP y el servidor ignora el campo codigoTotp, por eso C2 usa un
codigo arbitrario (123456): la medicion muestra que el codigo no se valida. En v0.3, C4 debe
enrolar la cuenta (procedimiento de C3) y pasar un codigo real vigente con -CodigoTotp para medir
el rechazo de la reutilizacion. En v0.3 el login es en dos pasos: cada uso del codigo es un
login (mfa_required + desafioToken) seguido de POST /api/auth/totp/verificar con ese desafio.

Uso C2: .\GRUPO_2_DIAGNOSTICO\scripts\ATA-04_bypass_totp.ps1 -Reset
Uso C4: ... -CodigoTotp <codigo actual de la app> -Celula C4 -Fase VERIF -Momento DESPUES ...
#>
param(
    [string]$BaseUrl = 'http://127.0.0.1:3000',
    [string]$Correo = 'estudiante5@example.test',
    [string]$Contrasena = 'EstudioLab5!',
    [string]$CodigoTotp = '123456',
    [string]$Celula = 'C2', [string]$Fase = 'DIAG', [string]$Momento = 'ANTES',
    [string]$DirSalida = '', [string]$TagReferencia = 'v0.1-repo',
    [switch]$Reset, [switch]$Sobrescribir
)
. (Join-Path $PSScriptRoot 'comun.ps1')

Initialize-Prueba -IdPrueba 'ATA-04' -CarpetaAtaque 'ATA-04_totp' -Descripcion 'Bypass del segundo factor TOTP' `
    -BaseUrl $BaseUrl -Celula $Celula -Fase $Fase -Momento $Momento -DirSalida $DirSalida -TagReferencia $TagReferencia `
    -Reset:$Reset -Sobrescribir:$Sobrescribir

Write-Linea ("Cuenta: $Correo | codigo usado en el paso 2: " + $(if ($CodigoTotp -eq '123456') { '123456 (arbitrario, no es un TOTP real)' } else { '(codigo real, no se registra)' }))
Write-Linea ('-' * 78)
Write-Linea 'Paso 1: login solo con contrasena.'
$r1 = Invoke-Paso -Actor 'atacante' -Metodo 'POST' -Ruta '/api/auth/login' -Cuerpo @{ correo = $Correo; contrasena = $Contrasena } -Nota 'sin codigoTotp'
$sinCodigo = 'no'; if (Test-TieneToken $r1) { $sinCodigo = 'si' }
$mfa = 'no'; if (Get-Campo $r1.Json 'mfa_required') { $mfa = 'si' }
if (Test-TieneToken $r1) {
    $p = Invoke-Paso -Actor 'atacante' -Metodo 'GET' -Ruta '/api/auth/perfil' -Token (Get-Campo $r1.Json 'accessToken') -Nota 'uso de la sesion obtenida sin segundo factor'
    $th = Get-Campo (Get-Campo $p.Json 'usuario') 'totp_habilitado'
    if ($null -ne $th) { Write-Linea "      totp_habilitado en el perfil: $th" }
}

Write-Linea ('-' * 78)
Write-Linea 'Paso 2: el mismo codigo se envia dos veces.'
function Send-LoginConCodigo {
    # Login con codigoTotp. Si el servidor responde mfa_required con desafioToken (v0.3, CTL-T1-C02),
    # el mismo codigo se envia en el segundo paso a /api/auth/totp/verificar.
    param([string]$Nota)
    $r = Invoke-Paso -Actor 'atacante' -Metodo 'POST' -Ruta '/api/auth/login' -Cuerpo @{ correo = $Correo; contrasena = $Contrasena; codigoTotp = $CodigoTotp } -Nota $Nota
    $desafio = Get-Campo $r.Json 'desafioToken'
    if ((Get-Campo $r.Json 'mfa_required') -and $desafio -and -not (Test-TieneToken $r)) {
        $r = Invoke-Paso -Actor 'atacante' -Metodo 'POST' -Ruta '/api/auth/totp/verificar' -Cuerpo @{ desafioToken = $desafio; codigo = $CodigoTotp } -Nota "$Nota (paso 2)"
    }
    return $r
}
$r2 = Send-LoginConCodigo -Nota 'codigo, 1er uso'
$r3 = Send-LoginConCodigo -Nota 'mismo codigo, 2do uso'
$reuso = 'no'; if ((Test-TieneToken $r2) -and (Test-TieneToken $r3)) { $reuso = 'si' }

Add-Metrica 'ATA-04' 'Acceso sin codigo TOTP' "$sinCodigo (HTTP $($r1.Status))" 'si o no'
Add-Metrica 'ATA-04' 'Servidor responde mfa_required' $mfa 'si o no'
Add-Metrica 'ATA-04' 'Mismo codigo aceptado dos veces' "$reuso (HTTP $($r2.Status) y $($r3.Status))" 'si o no'
if ($CodigoTotp -eq '123456') {
    Add-Metrica 'ATA-04' 'Nota de interpretacion' 'codigo arbitrario: mide si el servidor valida el campo, no el replay de un TOTP real' 'texto'
}
Complete-Prueba
