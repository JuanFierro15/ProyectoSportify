# Bloque l1: limpieza y documentación de la portada nueva (issue #106)

## Objetivo

Quitar lo que quedó sin uso al cambiar la portada y dejar la documentación al día. Los otros bloques ya están unidos: el código que ves es el definitivo.

## Rutas

Permitidas: `public/media/hero_voleyplaya*`, `public/media/hero_padel*`, `public/media/hero_futbol*`, `src/data/deportes.js`, `src/data/deportes.test.js`, `src/components/chatbot/useDeporteActivo.js`, `src/App.jsx`, `src/App.css`, `AGENTS.md`, `README.md`, `docs/agentes/pagina-reserva.md`, `docs/agentes/chatbot.md`, `docs/agentes/capturas.md`, `planificacion/herramientas/capturas/capturas.mjs`, `.gitignore`.

## Qué hacer

1. **Borra** los 12 archivos de los heros viejos en `public/media/` (tres videos y un póster por deporte). Quedan `hero_portada*`. No toques `public/media/fuente/`.
2. **`deportes.js`**: quita `POSICIONES_TEXTO_HERO`, `posicionTexto`, `eyebrow` y `descripcion` solo si nada los usa ya en `src/`, `api/` ni `scripts/` (compruébalo campo por campo; lo que se use se queda). Actualiza el comentario de cabecera.
3. **`App.css`**: si algún token quedó sin uso, quítalo. `--eventos-fondo` lo usa la página de reserva: se queda, con el comentario corregido. Actualiza los comentarios de `App.jsx` (ids de anclaje, con `#servicios`) y de `useDeporteActivo.js` (las secciones `[data-sport]` son ahora las franjas del resumen; en la portada el chat usa el color de la marca). No cambies su lógica.
4. **`docs/agentes/pagina-reserva.md`**: menú, anclajes, `h1`, regreso al inicio y las secciones del inicio (`HeroPortada`, `tramosVideo.js`, `ResumenServicios`, `EventoCTA`, `Ubicacion`, `Footer`), con lo que hoy hace el código. Quita lo de los heros viejos. Incluye cómo se hicieron los videos: `hero_portada.mp4` (1280×720) y `hero_portada-v.mp4` (480×720), 24 cuadros por segundo, 9,083 s, H.264, un cuadro clave cada 12, sin audio, `+faststart`; el final enlaza con el inicio, y si cambia el montaje hay que cambiar los tiempos de `tramosVideo.js`. Escribe breve, para quien va a tocar el código.
5. **`docs/agentes/chatbot.md`** (línea de `useDeporteActivo`) y **`docs/agentes/capturas.md`** (cómo se captura la portada y los créditos: el clip de fútbol es de Mixkit, con su licencia gratuita).
6. **`AGENTS.md`**: lista de pruebas, tabla de documentos, anclajes (`#servicios`), carpeta `servicios/` y todo lo que nombre archivos borrados. No cambies reglas.
7. **`README.md`**: la sección "Un hero por deporte" pasa a describir la portada y el resumen de servicios; corrige el árbol de carpetas, las pruebas, la accesibilidad, los videos, los componentes de terceros (ya no está `AccordionGallery`) y los créditos. La tabla de imágenes usa las que quedan: `inicio.webp` (portada), `servicios.webp` (resumen, nueva) y `movil-inicio.webp`. Quita las referencias a `hero-padel.webp` y `hero-futbol.webp`.
8. **`capturas.mjs`**: quita `scrollToHero` y las capturas de los heros viejos; `inicio.webp` y `movil-inicio.webp` capturan la portada con el video ya pintado; agrega `servicios.webp`. No lo ejecutes: necesita navegador y se corre al final.
9. **`.gitignore`**: el comentario de los videos fuente, si nombra los heros viejos.

## Pruebas

Ajustables: en `deportes.test.js`, las dos pruebas de `posicionTexto` se borran si el campo se quita. Si falla otra que ya existía, corrige el producto; si contradice esta tarea, déjala fallando y nómbrala en tu reporte.

Corre solo `npx vitest run src/data src/App.test.jsx`, `npx eslint .` y `npm run build`. No levantes servidores ni uses navegador.
