# mod_totp.ps1 - Modulo TOTP para flujo en dos pasos (/api/auth/login -> /api/auth/totp/verificar)

function Get-CodigoTotpLabC4 {
    param([Parameter(Mandatory = $true)][string]$Correo)
    if ($Correo -notmatch '^[a-zA-Z0-9._%+-]+@example\.test$') {
        throw "Correo no permitido fuera de @example.test: $Correo"
    }
    if ($script:Config.modulos.obtener_totp_docker) {
        $prev = $ErrorActionPreference
        $ErrorActionPreference = 'Continue'
        try {
            $js = "require('./db/totp_lab').codigoActual('$Correo').then(c => console.log(c)).catch(e => { console.error(e.message); process.exit(1); })"
            $salida = & docker exec sga_iam_app node -e $js 2>&1
            $code = $LASTEXITCODE
        } finally { $ErrorActionPreference = $prev }
        if ($code -ne 0 -or -not $salida) {
            throw "No se pudo obtener codigo TOTP desde sga_iam_app para $Correo. Salida: $salida"
        }
        return (($salida | Select-Object -Last 1).ToString().Trim())
    }
    return (Read-Host "Codigo TOTP actual de $Correo")
}

function Wait-SiguienteVentanaTotpC4 {
    $seg = [int](Get-Date).Second % 30
    $espera = 31 - $seg
    Write-LineaC4 "[totp] Esperando $espera s para cambiar de ventana de 30 s (evita rechazo anti-replay en login legitimo)..." 'DarkYellow'
    Start-Sleep -Seconds $espera
}

function Connect-SgaC4 {
    param(
        [Parameter(Mandatory = $true)][string]$Actor,
        [Parameter(Mandatory = $true)][string]$Correo,
        [Parameter(Mandatory = $true)][string]$Contrasena,
        [string]$Nota = 'login',
        [string]$UserAgent = 'C4-verificacion-powershell',
        [switch]$CompletarTotp
    )
    $r = Invoke-PasoC4 -Actor $Actor -Metodo 'POST' -Ruta '/api/auth/login' -Cuerpo @{ correo = $Correo; contrasena = $Contrasena } -Nota $Nota -UserAgent $UserAgent

    if ($CompletarTotp -and $script:Config.modulos.flujo_totp_dos_pasos -and (Get-Campo $r.Json 'mfa_required') -and -not (Test-TieneTokenC4 $r)) {
        $desafio = Get-Campo $r.Json 'desafioToken'
        Write-LineaC4 "[totp] mfa_required detectado para $Correo; resolviendo segundo factor en /api/auth/totp/verificar (codigo no registrado)." 'Magenta'
        $codigo = Get-CodigoTotpLabC4 -Correo $Correo
        $r = Invoke-PasoC4 -Actor $Actor -Metodo 'POST' -Ruta '/api/auth/totp/verificar' -Cuerpo @{ desafioToken = $desafio; codigo = $codigo } -Nota "$Nota (TOTP paso 2)" -UserAgent $UserAgent
    }
    return $r
}
