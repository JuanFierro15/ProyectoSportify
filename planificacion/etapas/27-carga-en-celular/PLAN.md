# Etapa 27: fotos y caché en celular

Estado: **cerrada** (plan corregido y aprobado por Miguel el 28-12-2026). Responsable: Miguel Medina.

Issue: #92. Un PR, rama `perf/carga-inicio-celular`, bloque `c1`. Nivel alto por la caché de `vercel.json` (despliegue), sin tocar datos.

## Qué se pidió y qué hay hoy

Mejorar el rendimiento sin cambiar cómo se ve la página. En celular, la reserva descarga fotos de 1440 px en el encabezado, en el carrusel (pantallas 3×) y en el visor cerrado, y la galería de Eventos usa las tres grandes. Producción sirve todo con `max-age=0`.

## Decisiones

- Encabezado de reserva y galería de Eventos: `<picture>` con la foto de 720 px en celular y la de 1440 px desde `medium` (encabezado) o `large` (galería).
- Carrusel: `sizes` más chico que el ancho real en celular, para que una pantalla densa elija la de 720 px, que sigue teniendo más del doble de píxeles que el ancho de la tarjeta activa.
- Visor: la foto grande se pide al abrirlo. La precarga queda solo desde `medium`.
- Caché: `/assets` un año e inmutable (el nombre cambia con el contenido); `/img` y `/media` un día (su nombre no cambia).

## Medición del prototipo

Reserva de pádel en Edge, 390×844 a 3×, 1,6 Mbps y 300 ms, mediana de 3: contenido principal de 6,2 s a 2,9 s y fotos de 991 KB a 256 KB.

Descartado al medir:

- Cargar el mapa y las fotos del inicio al acercarse: Lighthouse estimaba 94 puntos en vez de 85, pero con la red limitada en el navegador el inicio tarda lo mismo, porque la carga diferida nativa ya los aplaza casi siempre.
- Dividir el código (39 KB, sin mejora medible en el inicio) y precargar la portada del primer hero (sin efecto).

## Verificación

- Pruebas nuevas, suite completa, lint y build.
- Navegador: qué foto pide cada parte a 1×, 2× y 3×, y el visor.
- Capturas del encabezado, el carrusel y Eventos, antes y después, a 3×.
- Caché: cabeceras en producción después de fusionar (la vista previa pide iniciar sesión).

## Fuera de esta etapa

Heros, videos, mapa, división del código y CSS de Foundation.
