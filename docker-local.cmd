@echo off
setlocal EnableExtensions
REM =============================================================================
REM ElectraHub FRONTEND (Next.js) — local Docker build + run
REM This is NOT your API/backend server; add a Dockerfile in your backend repo separately.
REM Pure CMD only (no PowerShell script policy). Run from YOUR machine's cmd or PowerShell:
REM   cd C:\path\to\electrahub-client
REM   docker-local.cmd
REM   docker-local.cmd compose
REM   docker-local.cmd buildonly
REM =============================================================================

for %%I in ("%~dp0.") do set "ROOT=%%~fI"
cd /d "%ROOT%"

where docker >nul 2>&1
if errorlevel 1 (
  echo ERROR: docker not found. Install Docker Desktop.
  exit /b 1
)

set "IMAGE=electrahub-client:latest"
set "PORT=3000"
set "NEXT_PUBLIC_API_URL=https://electrahub.store/graphql"
set "NEXT_PUBLIC_API_GRAPHQL_URL=https://electrahub.store/graphql"
set "NEXT_PUBLIC_SITE_URL=http://localhost:3000"
set "REACT_APP_API_GRAPHQL_URL=https://electrahub.store/graphql"
set "REACT_APP_API_WS=wss://electrahub.store/graphql"

if /i "%~1"=="compose" goto :compose
if /i "%~1"=="buildonly" goto :buildonly

echo Building %IMAGE% ...
docker build ^
  --build-arg "NEXT_PUBLIC_API_URL=%NEXT_PUBLIC_API_URL%" ^
  --build-arg "NEXT_PUBLIC_API_GRAPHQL_URL=%NEXT_PUBLIC_API_GRAPHQL_URL%" ^
  --build-arg "NEXT_PUBLIC_SITE_URL=%NEXT_PUBLIC_SITE_URL%" ^
  --build-arg "REACT_APP_API_GRAPHQL_URL=%REACT_APP_API_GRAPHQL_URL%" ^
  --build-arg "REACT_APP_API_WS=%REACT_APP_API_WS%" ^
  -t "%IMAGE%" ^
  -f "%ROOT%\Dockerfile" ^
  "%ROOT%"
if errorlevel 1 exit /b 1

echo.
echo Open http://localhost:%PORT%
docker rm -f electrahub-web 2>nul
docker run --rm -p %PORT%:3000 --name electrahub-web "%IMAGE%"
exit /b %ERRORLEVEL%

:buildonly
echo Building %IMAGE% ...
docker build ^
  --build-arg "NEXT_PUBLIC_API_URL=%NEXT_PUBLIC_API_URL%" ^
  --build-arg "NEXT_PUBLIC_API_GRAPHQL_URL=%NEXT_PUBLIC_API_GRAPHQL_URL%" ^
  --build-arg "NEXT_PUBLIC_SITE_URL=%NEXT_PUBLIC_SITE_URL%" ^
  --build-arg "REACT_APP_API_GRAPHQL_URL=%REACT_APP_API_GRAPHQL_URL%" ^
  --build-arg "REACT_APP_API_WS=%REACT_APP_API_WS%" ^
  -t "%IMAGE%" ^
  -f "%ROOT%\Dockerfile" ^
  "%ROOT%"
echo Done. Run: docker run --rm -p %PORT%:3000 --name electrahub-web %IMAGE%
exit /b %ERRORLEVEL%

:compose
set "DOCKER_WEB_PORT=%PORT%"
docker compose up --build -d
if errorlevel 1 exit /b 1
echo Open http://localhost:%PORT%
exit /b 0
