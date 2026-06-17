@echo off
setlocal

cd /d "%~dp0"

echo.
echo == gravitU - Web ==
echo URL: http://127.0.0.1:5173
echo.

if not exist node_modules (
  echo Instalando dependencias con npm ci...
  call npm ci
  if errorlevel 1 exit /b %errorlevel%
)

call npm run dev -- --host 127.0.0.1 --port 5173

endlocal
