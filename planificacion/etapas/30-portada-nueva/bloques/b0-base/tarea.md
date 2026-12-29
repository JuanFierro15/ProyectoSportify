# Bloque b0: base compartida de la portada nueva (issue #106)

## Objetivo

Dejar listo lo que usarán a la vez los otros bloques: letra, colores, textos por deporte y dos funciones. La página se ve igual que hoy al terminar.

## Rutas

Permitidas: `src/fuentes.css` (nuevo), `src/main.jsx`, `src/App.css`, `src/data/deportes.js`, `src/data/deportes.test.js`, `src/lib/precios.js`, `src/lib/precios.test.js`, `src/lib/canchas.js`, `src/lib/canchas.test.js`, `src/components/servicios/ResumenServicios.jsx` (nuevo). Los archivos de `src/assets/fuentes/` ya están: no los toques.

## Qué hacer

1. `src/fuentes.css`: dos `@font-face` con `font-display: swap`, importado en `src/main.jsx` antes de `./index.css`:
   - `'Sofia Sans Extra Condensed'`, peso 900, `./assets/fuentes/sofia-sans-extra-condensed-900.woff2`.
   - `'Sofia Sans'`, `font-weight: 1 1000`, `./assets/fuentes/sofia-sans-variable.woff2`.
   No cambies la letra de `body`: la página de reserva sigue igual.
2. Tokens en `:root` de `src/App.css`, con un comentario que diga que son de la portada:
   ```css
   --portada-tinta: #0e1216;
   --portada-papel: #ffffff;
   --portada-marca: #f16c13;
   --portada-marca-activa: #ff8534;
   --portada-sobre-marca: #1b0c02;
   --fuente-cartel: 'Sofia Sans Extra Condensed', 'Arial Narrow', Arial, sans-serif;
   --fuente-portada: 'Sofia Sans', -apple-system, 'Segoe UI', Roboto, Arial, sans-serif;
   ```
3. `src/data/deportes.js`: agrega a cada deporte, sin quitar nada:
   - `nombrePortada`: `'Vóley playa'`, `'Pádel'`, `'Fútbol'`.
   - `colorCampo`: vóley `'#f2b84b'`, pádel `'#1557c7'`, fútbol `'#1f7a45'`.
   - `resumen`: vóley "Tres canchas de arena con red reglamentaria y postes con protección."; pádel "Tres pistas de cristal templado y césped azul, con rebote uniforme e iluminación LED."; fútbol "Una cancha de fútbol 11 y dos de fútbol 7, con césped sintético e iluminación para jugar de noche."
4. `src/lib/precios.js`: `precioDesde(canchas, slug)` devuelve `{ precio, varia }`: el `precioHora` más bajo de las canchas de ese deporte y si hay más de un precio distinto. Sin canchas de ese deporte, `canchas` vacío o que no sea arreglo, devuelve `null`. Y `textoPrecioDesde(canchas, slug)`: `'$45.000 la hora'` si no varía, `'desde $100.000 la hora'` si varía, `''` si es `null`. Usa `formatoPrecioCorto`.
5. `src/lib/canchas.js`: `estiloCampo(color)` devuelve `{ '--campo': color, '--campo-contraste': colorContraste(color) }`. Sin color, usa el mismo respaldo que `estiloAcento`.
6. `src/components/servicios/ResumenServicios.jsx`: por ahora solo `<section id="servicios" />` como componente por defecto. No lo montes en ninguna página: otro bloque lo hace.

## Pruebas

Agrega pruebas de lo nuevo en los archivos de prueba permitidos, sin tocar las que ya existen. No hay pruebas ajustables. Si falla otra prueba que ya existía, corrige el producto; si contradice esta tarea, déjala fallando y nómbrala en tu reporte. Cada rama nueva lleva una prueba que falla sin ella; el verificador las muta todas.

Corre solo `npx vitest run src/data src/lib/precios.test.js src/lib/canchas.test.js` y `npx eslint src`. No levantes servidores ni uses navegador.
