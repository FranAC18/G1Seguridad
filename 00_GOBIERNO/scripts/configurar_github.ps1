<#
.SYNOPSIS
  Configura etiquetas, hitos (milestones) y protección de la rama main en GitHub
  para el monorepo grupo1-sga-iam usando GitHub CLI (gh).
.EXAMPLE
  .\00_GOBIERNO\scripts\configurar_github.ps1 -Repo "mi-org/grupo1-sga-iam"
#>
param(
    [Parameter(Mandatory = $true)]
    [string]$Repo
)

$ErrorActionPreference = "Stop"

Write-Host "==> Verificando sesion de gh CLI..."
gh auth status | Out-Null

Write-Host "==> Creando etiquetas oficiales (§3.11)..."
$etiquetas = @(
    @{ name = "celula:1"; color = "0052CC"; desc = "Celula C1 - Definicion del software y gobierno" },
    @{ name = "celula:2"; color = "5319E7"; desc = "Celula C2 - Diagnostico IAM" },
    @{ name = "celula:3"; color = "D93F0B"; desc = "Celula C3 - Endurecimiento IAM" },
    @{ name = "celula:4"; color = "0E8A16"; desc = "Celula C4 - Verificacion antes/despues" },
    @{ name = "celula:5"; color = "FBCA04"; desc = "Celula C5 - Documento LaTeX y PDF" },
    @{ name = "celula:6"; color = "1D76DB"; desc = "Celula C6 - Difusion, Compilatio y defensa" },
    @{ name = "fase:definicion"; color = "BFD4F2"; desc = "Fase 1 - Definicion y linea base" },
    @{ name = "fase:diagnostico"; color = "D4C5F9"; desc = "Fase 2 - Diagnostico y ataques" },
    @{ name = "fase:endurecimiento"; color = "F9D0C4"; desc = "Fase 3 - Controles IAM" },
    @{ name = "fase:verificacion"; color = "C2E0C6"; desc = "Fase 4 - Verificacion y metricas" },
    @{ name = "fase:documento"; color = "FEF2C0"; desc = "Fase 5 - Informe PDF" },
    @{ name = "fase:difusion"; color = "C5DEF5"; desc = "Fase 6 - Presentacion y defensa" },
    @{ name = "tipo:control"; color = "006B75"; desc = "Implementacion de control CTL-T1" },
    @{ name = "tipo:ataque"; color = "B60205"; desc = "Ejecucion de ataque ATA / INS" },
    @{ name = "tipo:evidencia"; color = "0075CA"; desc = "Captura, log o reporte reproducible" },
    @{ name = "tipo:bug"; color = "EE0701"; desc = "Defecto tecnico o regresion" },
    @{ name = "tipo:bloqueo"; color = "E99695"; desc = "Bloqueo o cambio de alcance" },
    @{ name = "prioridad:alta"; color = "B60205"; desc = "Prioridad alta" },
    @{ name = "prioridad:media"; color = "FBCA04"; desc = "Prioridad media" },
    @{ name = "prioridad:baja"; color = "0E8A16"; desc = "Prioridad baja" }
)

foreach ($e in $etiquetas) {
    gh label create $e.name --repo $Repo --color $e.color --description $e.desc --force
}

Write-Host "==> Creando hitos (milestones) oficiales (§3.11)..."
$hitos = @(
    @{ title = "v0.1-repo"; desc = "Gate 0/1: Repo, reglas y SGA v0.1 levantando en local" },
    @{ title = "v0.2-diagnostico"; desc = "Gate 2: STRIDE, matriz de riesgos, ATA-01..06, INS-01" },
    @{ title = "v0.3-endurecimiento"; desc = "Gate 3: Controles T1-C01..C06 implementados" },
    @{ title = "v0.4-verificacion"; desc = "Gate 4: Ataques repetidos y tabla antes/despues" },
    @{ title = "v0.9-documento"; desc = "Gate 5: PDF candidato, trazabilidad completa y Compilatio <= 10%" },
    @{ title = "v1.0-entrega"; desc = "Gate 6: PDF final, enlace Drive, slides y ensayos" }
)

$existentes = gh api "repos/$Repo/milestones?state=all" --jq '.[].title' 2>$null
foreach ($h in $hitos) {
    if ($existentes -notcontains $h.title) {
        gh api "repos/$Repo/milestones" -f title="$($h.title)" -f description="$($h.desc)" | Out-Null
        Write-Host "  + Milestone creado: $($h.title)"
    } else {
        Write-Host "  = Milestone ya existe: $($h.title)"
    }
}

Write-Host "==> Configurando opciones de merge (solo Squash + borrar rama al fusionar)..."
gh api "repos/$Repo" -X PATCH `
    -F allow_squash_merge=true `
    -F allow_merge_commit=false `
    -F allow_rebase_merge=false `
    -F delete_branch_on_merge=true | Out-Null

Write-Host "==> Aplicando proteccion sobre rama main (T-INT-02)..."
$payload = @'
{
  "required_status_checks": {
    "strict": true,
    "contexts": ["Validar reglas R-08, R-09, CODEOWNERS y sintaxis SGA"]
  },
  "enforce_admins": true,
  "required_pull_request_reviews": {
    "dismiss_stale_reviews": true,
    "require_code_owner_reviews": true,
    "required_approving_review_count": 1
  },
  "restrictions": null,
  "required_linear_history": true,
  "allow_force_pushes": false,
  "allow_deletions": false,
  "required_conversation_resolution": true
}
'@

$payload | gh api "repos/$Repo/branches/main/protection" -X PUT --input - | Out-Null

Write-Host "==> Listo. Toma captura de Settings > Branches en GitHub y guardala en 00_GOBIERNO/."
