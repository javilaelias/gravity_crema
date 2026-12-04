@echo off
setlocal
cd /d "%~dp0"

rem gravitU: no hay BD ni backend; la app de PC es solo el frontend Vite de LEVANTAR_WEB.bat.
set "PORT=5173"
set "URL=http://127.0.0.1:%PORT%"

netstat -ano | findstr /R /C:":%PORT% .*LISTENING" >nul
if not errorlevel 1 (
  echo El puerto %PORT% ya esta en uso: no se levanta nada ni se mata ningun proceso.
  echo Si es gravitU, queda en %URL%
  if not defined RUN_NO_BROWSER start "" "%URL%"
  exit /b 0
)

echo Levantando gravitU web en otra ventana...
start "gravitU web" cmd /k call "%~dp0LEVANTAR_WEB.bat"

set /a TRIES=0
:wait
set /a TRIES+=1
if %TRIES% gtr 90 goto timeout
ping -n 2 127.0.0.1 >nul
netstat -ano | findstr /R /C:":%PORT% .*LISTENING" >nul
if errorlevel 1 goto wait

echo Listo: %URL%
if not defined RUN_NO_BROWSER start "" "%URL%"
exit /b 0

:timeout
echo ERROR: el puerto %PORT% no respondio en 90 s. Revisa la ventana "gravitU web".
pause
exit /b 1
