# mod_ext_complementarias.ps1 - Pruebas complementarias EXT-01..EXT-05 activables por separado

function Invoke-ExtComplementariasC4 {
    param([string[]]$Activas, [switch]$Sobrescribir)
    Initialize-PruebaC4 -IdPrueba 'EXT-01-05' -CarpetaAtaque 'EXT_complementarias' -Descripcion 'Pruebas complementarias EXT-01 a EXT-05' -Sobrescribir:$Sobrescribir

    $loginAdmin = Connect-SgaC4 -Actor 'admin1' -Correo 'admin1@example.test' -Contrasena 'AdminLab2026!' -CompletarTotp
    $tokAdmin = Get-Campo $loginAdmin.Json 'accessToken'
    $loginEst1 = Connect-SgaC4 -Actor 'est1' -Correo 'estudiante1@example.test' -Contrasena 'Estudiante123' -CompletarTotp
    $tokEst1 = Get-Campo $loginEst1.Json 'accessToken'
    if (-not $tokAdmin -or -not $tokEst1) { throw 'EXT: no se pudieron obtener tokens iniciales.' }

    if ($Activas -contains 'EXT-01') {
        $r1 = Invoke-PasoC4 -Actor 'est1' -Metodo 'PATCH' -Ruta '/api/usuarios/8' -Token $tokEst1 -Cuerpo @{ nombre_completo = 'Prueba EXT01' } -Nota 'EXT-01 renombrar usuario ajeno'
        $r2 = Invoke-PasoC4 -Actor 'est1' -Metodo 'PATCH' -Ruta '/api/usuarios/12/estado' -Token $tokEst1 -Cuerpo @{ activo = $false } -Nota 'EXT-01 desactivar cuenta ajena'
        Add-MetricaC4 'EXT-01' 'PATCH /api/usuarios/8 y /12/estado como estudiante1' "HTTP $($r1.Status) y $($r2.Status)" 'codigo HTTP'
    }

    if ($Activas -contains 'EXT-02') {
        $rMat = Invoke-PasoC4 -Actor 'est1' -Metodo 'GET' -Ruta '/api/materias/1' -Token $tokEst1 -Nota 'EXT-02 lectura materia 1'
        $notasVis = @((Get-Campo $rMat.Json 'notas')).Count
        Add-MetricaC4 'EXT-02' 'Notas visibles en GET /api/materias/1 para estudiante1' "$notasVis" 'filas'
    }

    if ($Activas -contains 'EXT-03') {
        $rNotas = Invoke-PasoC4 -Actor 'est1' -Metodo 'GET' -Ruta '/api/notas' -Token $tokEst1 -Nota 'EXT-03 listado notas'
        $rMatri = Invoke-PasoC4 -Actor 'est1' -Metodo 'GET' -Ruta '/api/matriculas' -Token $tokEst1 -Nota 'EXT-03 listado matriculas'
        Add-MetricaC4 'EXT-03' 'Totales devueltos en listados a estudiante1' "notas=$($rNotas.Json.total); matriculas=$($rMatri.Json.total)" 'filas'
    }

    if (($Activas -contains 'EXT-04') -or ($Activas -contains 'EXT-05')) {
        # Obtener refresh de estudiante6 (sin TOTP o enrolado) o usar docente4 con TOTP para probar cuenta desactivada
        $lDoc4 = Connect-SgaC4 -Actor 'doc4' -Correo 'docente4@example.test' -Contrasena 'DocenteLab4!' -CompletarTotp
        $refDoc4 = Get-Campo $lDoc4.Json 'refreshToken'
        Invoke-PasoC4 -Actor 'admin1' -Metodo 'PATCH' -Ruta '/api/usuarios/6/estado' -Token $tokAdmin -Cuerpo @{ activo = $false } -Nota 'desactivar docente4 para EXT-04/05' | Out-Null

        if ($Activas -contains 'EXT-04') {
            $rRef = Invoke-PasoC4 -Actor 'doc4' -Metodo 'POST' -Ruta '/api/auth/refresh' -Cuerpo @{ refreshToken = $refDoc4 } -Nota 'EXT-04 refresh cuenta desactivada'
            Add-MetricaC4 'EXT-04' 'POST /api/auth/refresh de cuenta desactivada' "HTTP $($rRef.Status)" 'codigo HTTP'
        }
        if ($Activas -contains 'EXT-05') {
            $rInact = Invoke-PasoC4 -Actor 'atacante' -Metodo 'POST' -Ruta '/api/auth/login' -Cuerpo @{ correo = 'docente4@example.test'; contrasena = 'ClaveIncorrecta!' } -Nota 'EXT-05 login cuenta inactiva'
            Add-MetricaC4 'EXT-05' 'Respuesta login cuenta inactiva' "HTTP $($rInact.Status): $(Hide-Secretos $rInact.Texto)" 'respuesta'
        }

        Invoke-PasoC4 -Actor 'admin1' -Metodo 'PATCH' -Ruta '/api/usuarios/6/estado' -Token $tokAdmin -Cuerpo @{ activo = $true } -Nota 'restaurar docente4' | Out-Null
    }

    Complete-PruebaC4
}
