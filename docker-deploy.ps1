<#
.SYNOPSIS
  Build and run the ElectraHub Next.js client in Docker.

.DESCRIPTION
  If you see "running scripts is disabled", use docker-deploy.cmd instead (same folder):
    .\docker-deploy.cmd

  Or bypass for one run:
    powershell -ExecutionPolicy Bypass -File .\docker-deploy.ps1

  Normal (after Set-ExecutionPolicy -Scope CurrentUser RemoteSigned):
    cd C:\path\to\electrahub-client
    .\docker-deploy.ps1

  Or from any folder:
    & "C:\path\to\electrahub-client\docker-deploy.ps1"

  Set API URLs to match your backend. Defaults match .env.local / .env.development (staging API :4000).

.PARAMETER UseCompose
  Use docker compose up --build instead of docker build + docker run.

.PARAMETER SkipRun
  Only build the image, do not start a container.

.EXAMPLE
  .\docker-deploy.ps1 -NextPublicApiUrl "https://api.example.com" -NextPublicSiteUrl "https://www.example.com"
#>
param(
	[string]$ProjectRoot = $PSScriptRoot,
	[string]$ImageName = "electrahub-client",
	[string]$Tag = "latest",
	[int]$Port = 3000,
	[string]$NextPublicApiUrl = "https://electrahub.store/graphql",
	[string]$NextPublicGraphqlUrl = "https://electrahub.store/graphql",
	[string]$NextPublicSiteUrl = "http://localhost:3000",
	[string]$ReactGraphqlUrl = "https://electrahub.store/graphql",
	[string]$ReactWsUrl = "wss://electrahub.store/graphql",
	[switch]$UseCompose,
	[switch]$SkipRun
)

$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $ProjectRoot

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
	Write-Error "Docker CLI not found. Install Docker Desktop and ensure 'docker' is on PATH."
}

$fullTag = "${ImageName}:${Tag}"

if ($UseCompose) {
	$env:NEXT_PUBLIC_API_URL = $NextPublicApiUrl
	$env:NEXT_PUBLIC_API_GRAPHQL_URL = $NextPublicGraphqlUrl
	$env:NEXT_PUBLIC_SITE_URL = $NextPublicSiteUrl
	$env:REACT_APP_API_GRAPHQL_URL = $ReactGraphqlUrl
	$env:REACT_APP_API_WS = $ReactWsUrl
	$env:DOCKER_WEB_PORT = "$Port"
	docker compose up --build -d
	Write-Host "Compose started. Open http://localhost:$Port" -ForegroundColor Green
	exit 0
}

Write-Host "Building $fullTag ..." -ForegroundColor Cyan
docker build `
	--build-arg "NEXT_PUBLIC_API_URL=$NextPublicApiUrl" `
	--build-arg "NEXT_PUBLIC_API_GRAPHQL_URL=$NextPublicGraphqlUrl" `
	--build-arg "NEXT_PUBLIC_SITE_URL=$NextPublicSiteUrl" `
	--build-arg "REACT_APP_API_GRAPHQL_URL=$ReactGraphqlUrl" `
	--build-arg "REACT_APP_API_WS=$ReactWsUrl" `
	-t $fullTag `
	-f (Join-Path $ProjectRoot "Dockerfile") `
	$ProjectRoot

if ($SkipRun) {
	Write-Host "Build done. Run manually: docker run --rm -p ${Port}:3000 $fullTag" -ForegroundColor Green
	exit 0
}

Write-Host "Starting container on http://localhost:$Port ..." -ForegroundColor Cyan
docker run --rm -p "${Port}:3000" --name electrahub-web $fullTag
