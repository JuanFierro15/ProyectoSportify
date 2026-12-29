# Bloque l1: limpieza y documentación de las reservas nuevas (issue #108)

## Objetivo

Quitar los estilos que quedaron sin uso y dejar la documentación al día. Los otros bloques ya están unidos: el código que ves es el definitivo.

## Rutas

Permitidas: los `.css` de `src/`, `src/data/deportes.js`, `AGENTS.md`, `README.md`, `docs/agentes/pagina-reserva.md`, `torneo.md`, `chatbot.md`, `reservas.md` y `capturas.md`, y `planificacion/herramientas/capturas/capturas.mjs`.

## Qué hacer

1. **Estilos sin uso:** clases que ningún `.jsx` escribe (ojo con las que se arman por partes, como `chatbot__mensaje--${rol}`, y con las de Foundation), variables que nadie lee, reglas repetidas entre archivos y `!important` que ya no ganan nada. Lo dudoso se queda. No cambia nada de lo que se ve.
2. **Comentarios** de los `.css` y de `deportes.js` que describan el tema oscuro, el velo o colores que ya no existen.
3. **`docs/agentes/pagina-reserva.md`:** color por deporte (`colorCampo`, ya no hay `colorAcento`), tokens `--reserva-*` y clase `tema-tiquete` (dónde va y por qué), encabezado, carrusel, visor, tiquete y confirmación, como hoy funcionan. Breve, para quien va a tocar el código.
4. **`torneo.md`, `chatbot.md`, `reservas.md` y `capturas.md`:** solo lo que haya cambiado, y "vóley playa" con tilde.
5. **`AGENTS.md`:** `colorCampo` en la línea de `deportes.js`, "vóley playa" con tilde y la lista de pruebas si hay archivos nuevos. No cambies reglas.
6. **`README.md`:** la página de reserva y la confirmación ya no son de tema oscuro; nombres "Vóley playa 1, 2 y 3"; colores por deporte; textos alternativos de las capturas según el estilo nuevo.
7. **`capturas.mjs`:** ajusta los selectores que ya no existan. No lo ejecutes.

## Pruebas

No hay pruebas ajustables. Si falla una que ya existía, corrige el producto; si contradice esta tarea, déjala fallando y nómbrala en tu reporte.

Corre solo `npx vitest run src/data src/App.test.jsx`, `npx eslint .` y `npm run build`. No levantes servidores ni uses navegador.
