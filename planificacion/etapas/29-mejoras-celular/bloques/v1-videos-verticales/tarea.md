# Bloque v1: videos verticales de los heros en celular (issue #96)

## Objetivo

En una pantalla vertical, los heros descargan un video de 1280×720 del que solo se ve un cuarto. Ya existen `public/media/hero_<deporte>-v.mp4` (recorte central de 480×720, 30 fps, un keyframe por cuadro). Hay que usarlos en pantallas verticales sin cambiar nada en las demás.

## Rutas

Permitidas: `src/components/hero/DeporteHero.jsx`, `src/components/hero/DeporteHero.test.jsx`, `src/components/hero/controladorSnapHero.js`, `src/components/hero/controladorSnapHero.test.js`, `src/lib/modoHero.js`, `src/lib/modoHero.test.js`, `src/components/layout/PaginaInicio.jsx`, `docs/agentes/pagina-reserva.md`, `README.md`. Nada más; los videos no se tocan.

## Qué hacer

1. `modoHero.js`: `MEDIA_VIDEO_VERTICAL = '(max-aspect-ratio: 2/3)'`, junto a `MEDIA_VIDEO_GRANDE`, con su comentario (480×720 es 2/3: en una ventana más ancha el recorte perdería imagen).
2. `DeporteHero.jsx`: prop opcional `videoSrcVertical`. Las fuentes van en este orden: 1080p (`MEDIA_VIDEO_GRANDE`), vertical (`MEDIA_VIDEO_VERTICAL`) y 720p. Sin la prop, el marcado queda igual que hoy. Documenta la prop en la cabecera.
3. `PaginaInicio.jsx`: `VIDEOS_VERTICAL` con los tres archivos, y su comentario.
4. **Giro del celular:** el navegador elige el `<source>` solo al cargar, así que al girar se quedaría con el recorte vertical estirado. Cuando cambie `matchMedia(MEDIA_VIDEO_VERTICAL)` y haya `videoSrcVertical`, llama a `video.load()` para que vuelva a elegir. Cuidados:
   - Mientras recarga, `video.duration` es `NaN` y el largo del pin caería a 1 segundo: la página saltaría. Guarda la última duración válida y úsala como respaldo en el cálculo de `end`; el valor de 1 segundo queda solo para cuando nunca hubo duración.
   - Si ese hero se está reproduciendo, cancela antes la reproducción para que el controlador no quede esperando un `ended` que no llegará. Exporta para eso lo mínimo desde `controladorSnapHero.js`, sin afectar la reproducción de otro hero.
   - Quita el listener en el cleanup. Va dentro del `gsap.matchMedia` que ya existe, pero la recarga también debe ocurrir con movimiento reducido (ahí el video está quieto, pero se ve): resuélvelo sin duplicar lógica.
5. Documentos: la viñeta de `DeporteHero` en `docs/agentes/pagina-reserva.md` (los tres juegos de videos, cómo se hizo el vertical: `ffmpeg -an -vf "crop=720:1080,scale=480:720:flags=lanczos" -c:v libx264 -preset slow -crf 20 -g 1 -keyint_min 1 -sc_threshold 0 -bf 0 -pix_fmt yuv420p -movflags +faststart` desde los `-lg`, unos 6,7 MB entre los tres, y el giro) y, si el README habla de los videos, su frase.

## Pruebas

No hay pruebas ajustables. Si falla una que ya existía, corrige el producto; si contradice esta tarea, déjala fallando y nómbrala en tu reporte. Cada rama nueva lleva una prueba que falla sin ella; el verificador las muta todas. No uses navegador ni levantes servidores: esa comprobación la hace otra persona al final.

Corre solo `npx vitest run src/components/hero src/components/layout src/lib/modoHero.test.js` y `npx eslint src`.
