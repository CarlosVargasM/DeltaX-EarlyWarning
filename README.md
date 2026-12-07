# DeltaX-EarlyWarning
Sistema de alerta temprana y acción anticipatoria basado en información climática, satelital, agrícola y socioeconómica. Identifica amenazas futuras y facilita intervenciones preventivas para proteger agricultores, familias, comunidades y medios de vida.

## Aplicación

Ejecuta `python3 -m http.server 8150` en el repositorio y abre `http://localhost:8150`. Selecciona el país e importa un CSV UTF-8 con encabezados `territorio,amenaza,fecha,indicador,umbral,direccion,accion,fuente`. Usa umbrales aprobados en cada fila. Dirección superior o inferior. La comparación incluye el valor de umbral. El procesamiento y la exportación son locales al navegador.
