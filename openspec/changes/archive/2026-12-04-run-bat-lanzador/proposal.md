# Lanzador run.bat

## Por qué
La fábrica pide un `run.bat` en la raíz que levante la app completa. Aquí no hay BD ni backend: solo el
frontend Vite, que ya levanta `LEVANTAR_WEB.bat` (`http://127.0.0.1:5173`).

## Qué cambia
- Nuevo `run.bat`: si el puerto 5173 ya escucha, lo dice y solo abre el navegador (no mata nada); si no,
  abre `LEVANTAR_WEB.bat` en su propia ventana, espera hasta 90 s a que el puerto escuche y abre el navegador.
  `pause` solo ante error (timeout). Sin BD, seeds ni nada destructivo.
- Hallado al verificar `CERO.ps1` desde un clon limpio (checklist de release): con `core.autocrlf=true` el
  CSS sale con CRLF y 2 tests de `src/theme/theme.test.ts` fallan, y `CERO.ps1 -Validate` igual sale en 0.
  Se agrega `.gitattributes` (`* text=auto eol=lf`, `*.bat`/`*.cmd` CRLF; el índice ya es LF, no renormaliza)
  y `CERO.ps1 -Validate` corta con error si falla typecheck, test o build.
- Sin cambios en `src/`, dependencias ni `LEVANTAR_WEB.bat`.

## Fuera de alcance
Docker, backend, Android (sigue en `CERO.ps1 -AndroidDebug`).

Riesgo: mecánico
