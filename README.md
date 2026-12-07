# DeltaX-EarlyWarning
Sistema de alerta temprana y acción anticipatoria basado en información climática, satelital, agrícola y socioeconómica. Identifica amenazas futuras y facilita intervenciones preventivas para proteger agricultores, familias, comunidades y medios de vida.

## Evaluación de alertas

Con Python 3.10 o posterior, configura cada regla con el nombre de la métrica,
un límite numérico y la dirección. Usa `at_least` para activar la alerta al
alcanzar o superar el límite y `at_most` para activarla al alcanzar el límite o
caer por debajo de él. La observación y el límite deben usar la misma unidad.

```python
from alerts import Threshold, evaluate_alert

# Ejemplo con datos y umbrales sintéticos.
observations = {"temperatura_c": 35.0, "precipitacion_mm": 1.5}
rules = [
    Threshold("temperatura_c", 35.0, "at_least"),
    Threshold("precipitacion_mm", 2.0, "at_most"),
]

for rule in rules:
    result = evaluate_alert(rule, observations)
    print(rule.metric, result.status)
```

El resultado incluye la regla y el valor evaluado. El estado es `triggered` si
se activa la alerta, `clear` si no se alcanza la condición y `missing` si la
observación está ausente o es `None`. Los valores inválidos, como cadenas,
booleanos, NaN e infinitos, producen `ValueError`.

Ejecuta las pruebas locales con la biblioteca estándar de Python.

```sh
python3 -m unittest discover -s tests -v
```

## Panel de demostración · etapa 2

Sirve la carpeta estática desde la raíz del repositorio.

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory web
```

Abre `http://127.0.0.1:3000/`. El panel adapta su diseño a escritorio, tableta
y móvil, y permite cambiar entre español e inglés. Ajusta dirección y límite
por métrica, consulta alertas por fecha, fuente y estado, y exporta las filas
filtradas en CSV. Las reglas se guardan en memoria durante la sesión de página.

### Método, versiones y procedencia

- `alerts.py` conserva el evaluador Python de la etapa inicial. El panel
  ejecuta un evaluador independiente en JavaScript estándar, sin dependencias
  ni servicios de producción. El contrato común exige números finitos y
  límites inclusivos. Un nulo indica un dato ausente. La complejidad del
  filtrado y la evaluación es lineal en las observaciones y la ordenación por
  fecha requiere hasta O(n log n).
- El gráfico cuenta activaciones por fecha dentro de la selección. La fecha
  ISO del registro representa el día del dato. Cada fila conserva su fuente,
  método y confianza. La confianza ausente se muestra explícitamente.
- Las ocho filas de `web/demo.mjs` son casos sintéticos creados para probar
  bordes y ausencias. Las series A y B son etiquetas ficticias y tienen alcance
  de demo. El panel carece actualmente de observaciones reales, estimadas o
  proyectadas, así como de coordenadas, permisos y escalas territoriales
  verificadas. Los umbrales de ejemplo carecen de validación agronómica.
- NASA POWER es una fuente candidata de estimaciones meteorológicas por
  cuadrícula. Sus documentos distinguen MERRA-2 de los datos de baja latencia
  y describen cómo citar producto, versión y fecha. Su incorporación requiere
  validar resolución, unidades, licencia y atribución del producto elegido.
  Una celda de cuadrícula no se debe presentar como medición de un predio.
  [Metodología de NASA POWER](https://power.larc.nasa.gov/docs/methodology/data/sources_meteorology/)
  [Guía de referencia de NASA POWER](https://power.larc.nasa.gov/docs/referencing/)
- Referencias de implementación.
  [ECMAScript Number.isFinite](https://tc39.es/ecma262/multipage/numbers-and-dates.html#sec-number.isfinite)
  [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)

### Verificación y publicación

```sh
python3 -m unittest discover -s tests -v
node --test tests/engine.test.mjs
python3 -m pip install playwright==1.62.0
python3 -m playwright install chromium
python3 tests/browser_panel.py http://127.0.0.1:3000/ build/screenshots
```

CI usa Python 3.12, Node.js 24 y Chromium de Playwright 1.62.0. La publicación
manual de `web/` requiere configurar Pages con GitHub Actions como origen.
Ejecuta **Publish demo to Pages** desde `main` tras la verificación. La
aplicación es web adaptable, sin instalación PWA o nativa.
