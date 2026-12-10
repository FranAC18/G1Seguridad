<#
Imprime filas Markdown con el SHA-256 (en mayusculas, igual que el indice actual) de las evidencias
de raw/ y capturas/ de cada ataque, listas para pegar en evidencias/README.md y en el README del ataque.

Uso: .\GRUPO_2_DIAGNOSTICO\scripts\calcular_sha256.ps1
#>
$ErrorActionPreference = 'Stop'
$base = Join-Path (Split-Path $PSScriptRoot -Parent) '04_ataques'
Get-ChildItem -Path $base -Recurse -File | Where-Object { $_.DirectoryName -match '\\(raw|capturas)$' } | Sort-Object FullName | ForEach-Object {
    $rel = $_.FullName.Substring($base.Length).TrimStart('\').Replace('\', '/')
    $hash = (Get-FileHash -Algorithm SHA256 -Path $_.FullName).Hash
    '| {0} | {1} | {2} | {3} |' -f $_.BaseName, ('04_ataques/' + $rel), $_.LastWriteTime.ToString('dd-MM-yyyy HH:mm'), $hash
}
