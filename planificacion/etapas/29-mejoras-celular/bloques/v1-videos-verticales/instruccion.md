[MODO EJECUTOR]

# Base común para las instrucciones de agy — Sportify

Eres el desarrollador de un bloque del proyecto Sportify (proyecto final de
Lenguajes para la Web, Universidad Surcolombiana): página de un local
deportivo para reservar canchas de vóley playa, pádel y fútbol, con torneos,
cumpleaños, eventos especiales y un chatbot.

- Stack fijo: React + Vite, Foundation (foundation-sites), GSAP con
  ScrollTrigger, sin base de datos (estado de React + localStorage + JSON
  semilla), chatbot con Gemini detrás de una función de Vercel (`/api/chat`).
- La guía completa del proyecto está en `AGENTS.md` (raíz, versionado): léela
  antes de empezar y respétala. La parte del plan que te toca va copiada en tu
  tarea.
- Todo el texto en español, con tildes correctas y tuteo neutro (nada de
  voseo).
- **No hagas commits ni push**, ni cambies ramas. Solo edita los archivos que
  tu tarea permite.
- **Nunca imprimas ni copies el valor de una API key o secreto** (`.env`,
  `.env.local`).
- No ejecutes `npm run dev`, `vercel dev` ni `npm run preview` a la vez: el
  equipo tiene poca RAM.
- Al terminar, responde con un resumen de qué archivos cambiaste.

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

## Criterios de aceptación

Nivel: normal, porque cambia la interfaz sin tocar datos guardados, contratos ni despliegue. Si crees que es más alto, dilo en el resumen.

Qué bloquea: lo que pasa en el uso normal (también valores límite, repetir la acción, el primer y el último elemento), un daño grave o un criterio sin cumplir. Un caso raro es un detalle y no bloquea.

- C1: Con `videoSrcVertical` y `videoSrcLg`, el `<video>` tiene tres `<source>` en el orden 1080p, vertical y 720p, con sus `media`. Solo con `videoSrcVertical`, tiene la vertical y la 720p. Sin `videoSrcVertical`, el marcado es idéntico al de `HEAD`.
- C2: Los tres heros del inicio reciben su archivo `-v.mp4`, y los tres archivos existen en `public/media/`.
- C3: Al cambiar `(max-aspect-ratio: 2/3)`, en los dos sentidos y repetidas veces, se llama a `video.load()` una vez por cambio. Sin `videoSrcVertical` no se llama. También ocurre con movimiento reducido.
- C4: Mientras el video recarga (duración `NaN`), el largo del pin conserva la última duración válida. Si nunca hubo duración, usa 1 segundo, como hoy.
- C5: Si el hero se está reproduciendo al girar, la reproducción se cancela y el controlador acepta el siguiente gesto. No debe: cancelar la reproducción ni el deslizamiento de otro hero.
- C6: Al desmontar se quitan todos los listeners nuevos.
- C7: El comportamiento con rueda, teclado y dedo no cambia frente a `HEAD` fuera del giro.
- C8: Las pruebas de `src/components/hero`, `src/components/layout`, `src/lib/modoHero.test.js` y `src/App.test.jsx` pasan, y `npx eslint src` termina sin errores ni avisos.
- C9: Los documentos y comentarios describen el comportamiento nuevo sin contradecir el código.
- C99: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, ni cambiar su entrada o su expectativa; dejar pruebas enfocadas; agregar `eslint-disable`; cambiar configuración o dependencias; agregar al producto lógica puesta solo para una prueba.
  Cómo comprobarlo: `git status`, `git diff HEAD` y la sección "Señales del script" de `verificacion.md`.
