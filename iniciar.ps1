<#
.SYNOPSIS
  Lanzador de un solo comando para el SGA v0.1 (Windows PowerShell).
.DESCRIPTION
  Permite a cualquier integrante levantar el entorno de laboratorio IAM en segundos:
    .\iniciar.ps1           -> Docker todo-en-uno (PostgreSQL + SGA) sin instalar Node ni Postgres
    .\iniciar.ps1 -Dev      -> PostgreSQL en Docker (puerto 5433) + Node local con hot-reload (ideal C3)
    .\iniciar.ps1 -LocalDb  -> Usa tu PostgreSQL local (sin Docker) + Node local
    .\iniciar.ps1 -Reset    -> Restaura la BD exacta del seed ficticio entre ataques (C2/C4)
    .\iniciar.ps1 -Detener  -> Detiene los contenedores de Docker
#>
param(
    [switch]$Dev,
    [switch]$LocalDb,
    [switch]$Reset,
    [switch]$Detener
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$SoftwareDir = Join-Path $RepoRoot "software"
$EnvFile = Join-Path $RepoRoot ".env"
$EnvExample = Join-Path $RepoRoot ".env.example"

function Ensure-Env {
    if (-not (Test-Path $EnvFile)) {
        Copy-Item $EnvExample $EnvFile
        Write-Host "[SGA] Archivo .env creado automaticamente desde .env.example" -ForegroundColor Green
    }
}

function Wait-Health {
    param([string]$Url = "http://127.0.0.1:3000/api/health", [int]$Intentos = 30)
    for ($i = 1; $i -le $Intentos; $i++) {
        try {
            $resp = Invoke-RestMethod -Uri $Url -TimeoutSec 2
            if ($resp.estado -eq "ok") { return $true }
        } catch {}
        Start-Sleep -Seconds 1
    }
    return $false
}

function Show-Banner {
    Write-Host ""
    Write-Host "============================================================" -ForegroundColor Cyan
    Write-Host " SGA v0.1 listo en: http://127.0.0.1:3000" -ForegroundColor Green
    Write-Host " Healthcheck:       http://127.0.0.1:3000/api/health"
    Write-Host " PostgreSQL host:   127.0.0.1:5433 (bd: sga_iam_lab)"
    Write-Host "------------------------------------------------------------"
    Write-Host " Cuentas ficticias de prueba (@example.test):"
    Write-Host "   Admin:      admin1@example.test      / AdminLab2026!"
    Write-Host "   Docente:    docente1@example.test    / DocenteLab1!"
    Write-Host "   Estudiante: estudiante1@example.test / Estudiante123"
    Write-Host "------------------------------------------------------------"
    Write-Host " Restaurar BD entre ataques: .\iniciar.ps1 -Reset"
    Write-Host " Detener entorno Docker:     .\iniciar.ps1 -Detener"
    Write-Host "============================================================" -ForegroundColor Cyan
}

Ensure-Env

if ($Detener) {
    Push-Location $SoftwareDir
    docker compose --env-file $EnvFile down
    Pop-Location
    exit 0
}

if ($Reset) {
    $running = docker ps --filter "name=sga_iam_app" --format "{{.Names}}" 2>$null
    if ($running -eq "sga_iam_app") {
        docker exec sga_iam_app node db/reset.js
    } else {
        Push-Location $SoftwareDir
        npm run reset
        Pop-Location
    }
    exit 0
}

if ($LocalDb) {
    Push-Location $SoftwareDir
    if (-not (Test-Path "node_modules")) { npm ci }
    npm run reset
    Write-Host "[SGA] Iniciando servidor local con PostgreSQL local..." -ForegroundColor Cyan
    npm run dev
    Pop-Location
    exit 0
}

if ($Dev) {
    Push-Location $SoftwareDir
    Write-Host "[SGA] Levantando PostgreSQL en Docker (puerto 5433)..." -ForegroundColor Cyan
    docker compose --env-file $EnvFile up -d postgres
    if (-not (Test-Path "node_modules")) { npm ci }
    Start-Sleep -Seconds 3
    npm run reset
    Write-Host "[SGA] Iniciando API + SPA en modo desarrollo (recarga automatica)..." -ForegroundColor Cyan
    npm run dev
    Pop-Location
    exit 0
}

# Modo por defecto: Docker todo-en-uno (cero instalacion de Node o PostgreSQL)
Push-Location $SoftwareDir
Write-Host "[SGA] Levantando entorno completo con Docker Compose..." -ForegroundColor Cyan
docker compose --env-file $EnvFile up -d --build
Pop-Location

Write-Host "[SGA] Esperando a que el servidor responda en http://127.0.0.1:3000/api/health ..."
if (Wait-Health) {
    Show-Banner
} else {
    Write-Warning "El servidor tardo mas de lo esperado. Revisa los logs con: docker logs sga_iam_app"
    exit 1
}
