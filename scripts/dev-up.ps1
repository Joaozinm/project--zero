# dev-up.ps1 - sobe o ambiente local do Project Zero (Windows).
# Checa Node e Docker. Sem Docker, sobe só o backend em modo degraded.

$ErrorActionPreference = "Continue"

function Test-Command($Name) {
    return [bool](Get-Command $Name -ErrorAction SilentlyContinue)
}

if (-not (Test-Command node)) {
    Write-Host "Node não encontrado. Instale o Node 24 e tente de novo." -ForegroundColor Red
    exit 1
}

$nodeVersion = node --version
Write-Host "Node $nodeVersion encontrado."

$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

if (-not (Test-Path ".env")) {
    Write-Host "Copiando .env.example para .env (valores de desenvolvimento)..."
    Copy-Item ".env.example" ".env"
}

if (Test-Command docker) {
    $dockerOk = $false
    try {
        docker info | Out-Null
        if ($LASTEXITCODE -eq 0) { $dockerOk = $true }
    } catch { $dockerOk = $false }

    if ($dockerOk) {
        Write-Host "Docker encontrado. Subindo Postgres, Valkey, NATS, S3 (Moto), Prometheus e Grafana..."
        docker compose up -d
        # Prometheus nao usa bind mount (trava neste Docker Desktop):
        # copia o config para o volume e reinicia o container.
        docker cp monitoring/prometheus.yml project-zero-prometheus-1:/etc/prometheus/prometheus.yml
        docker restart project-zero-prometheus-1 | Out-Null
        Write-Host "Rodando migrations..."
        Set-Location backend
        npm ci
        npm run build
        $env:DATABASE_URL = "postgres://projectzero:dev-only-change-me@localhost:5432/projectzero"
        npm run migrate
        Set-Location $root
        Write-Host "Ambiente no ar. Backend em http://localhost:8080"
        exit 0
    }

    Write-Host "Docker instalado, mas não está respondendo. Subindo só o backend em modo degraded."
} else {
    Write-Host "Docker não encontrado. Subindo só o backend em modo degraded (sem banco)."
}

Set-Location backend
if (-not (Test-Path "node_modules")) {
    npm ci
}
npm run dev
