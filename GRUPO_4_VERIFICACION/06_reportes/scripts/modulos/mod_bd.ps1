# mod_bd.ps1 - Modulo de reset de semilla e inspeccion INS-01 en PostgreSQL

function Reset-LaboratorioC4 {
    Write-LineaC4 '[reset] Restaurando el seed ficticio: docker exec sga_iam_app node db/reset.js'
    $prev = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try {
        $salida = & docker exec sga_iam_app node db/reset.js 2>&1
        $codigo = $LASTEXITCODE
    } finally { $ErrorActionPreference = $prev }
    foreach ($l in @($salida)) { Write-LineaC4 ("[reset] " + $l) }
    if ($codigo -ne 0) { throw "El reset fallo (codigo $codigo). Verifique que Docker y sga_iam_app esten activos." }
    Start-Sleep -Seconds 1
}

function Invoke-Ins01C4 {
    param([switch]$Sobrescribir)
    Initialize-PruebaC4 -IdPrueba 'INS-01' -CarpetaAtaque 'INS-01_bd' -Descripcion 'Inspeccion de formato de hashes y estado TOTP en PostgreSQL' -Sobrescribir:$Sobrescribir

    $consultas = @(
        @{ nombre = 'Longitud de hashes'; sql = 'SELECT length(password_hash) AS longitud, count(*) AS usuarios FROM usuarios GROUP BY length(password_hash) ORDER BY longitud;' },
        @{ nombre = 'Formato de hashes'; sql = "SELECT CASE WHEN password_hash ~ '^\`$2[ab]\`$' THEN 'bcrypt' WHEN password_hash ~ '^[0-9a-f]{40}$' THEN '40 hex (SHA-1)' ELSE 'otro' END AS formato, left(password_hash, 7) AS prefijo, count(*) AS usuarios FROM usuarios GROUP BY 1, 2 ORDER BY 1, 2;" },
        @{ nombre = 'Estado TOTP y cifrado'; sql = "SELECT totp_habilitado, left(coalesce(totp_secreto_cifrado, ''), 3) AS prefijo_secreto, count(*) AS usuarios FROM usuarios GROUP BY 1, 2 ORDER BY 1, 2;" }
    )

    foreach ($q in $consultas) {
        Write-LineaC4 ("[psql] " + $q.nombre)
        $prev = $ErrorActionPreference
        $ErrorActionPreference = 'Continue'
        try {
            $res = & docker exec sga_iam_postgres psql -U postgres -d sga_iam_lab -c $q.sql 2>&1
            $code = $LASTEXITCODE
        } finally { $ErrorActionPreference = $prev }
        foreach ($linea in @($res)) { Write-LineaC4 ("  " + $linea) }
        if ($code -ne 0) { throw "Fallo la consulta INS-01 ($($q.nombre))" }
    }

    Add-MetricaC4 'INS-01' 'Consultas ejecutadas sin exponer secretos' "$($consultas.Count)" 'consultas'
    Complete-PruebaC4
}
