@echo off
setlocal
set "VERSION=0.1.48"
set "URL=https://raw.githubusercontent.com/ekbfjefbfb/JETs/main/downloads/jet-windows.ps1?v=0.1.48"
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ProgressPreference='SilentlyContinue'; $p=Join-Path $env:TEMP 'jet-windows-install.ps1'; Invoke-WebRequest -UseBasicParsing -Uri '%URL%' -OutFile $p; & $p; $code=$LASTEXITCODE; Remove-Item -Force $p; exit $code"
exit /b %ERRORLEVEL%
