# Tareas run.bat

- [x] 1. `run.bat` que llama a `LEVANTAR_WEB.bat` en su ventana, espera el puerto 5173 y abre el navegador
- [x] 2. Probarlo: URL respondiendo y detener solo lo que levantó la prueba
- [x] 3. Casillas de JuvinRelease en `ESTADO_PROYECTO.md` (CERO desde clon limpio: arreglo CRLF y exit code)

## Cierre
Puerta de salida: /code-review low, 1 hallazgo (run.bat con LF, cmd puede perder etiquetas) → corregido: CRLF y `.gitattributes`. Hallazgo propio en CERO desde clon limpio: CSS en CRLF rompía 2 tests de tema y `-Validate` salía 0 → `.gitattributes` LF y `-Validate` con throw. Nada descartado. Sin UI. juvinqa APROBADO.
