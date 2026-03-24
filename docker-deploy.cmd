@echo off
REM Launches docker-deploy.ps1 with ExecutionPolicy Bypass (no need to change system policy).
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0docker-deploy.ps1" %*
