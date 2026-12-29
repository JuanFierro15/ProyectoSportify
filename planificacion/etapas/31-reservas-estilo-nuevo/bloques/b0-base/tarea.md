# Bloque b0: base del estilo nuevo de reservas (issue #108)

## Objetivo

Dejar listos los colores, la letra, los márgenes, el encabezado y los controles comunes de la página de reserva con el estilo de la portada. Después de este bloque, otros cinco terminan cada parte a la vez: la página puede quedar a medio vestir, pero todo se lee y funciona.

## Rutas

Permitidas: `src/App.css`, `src/data/deportes.js`, `src/data/deportes.test.js`, `src/data/canchas.json`, `src/lib/canchas.js`, `src/lib/canchas.test.js`, `src/lib/cancelacion.test.js`, `src/lib/chat.test.js`, `src/components/canchas/VistaCanchas.*`, los `.css` de `src/components/reservas/` y `src/components/reservas/torneo/`, `src/components/reservas/SelectorModo.jsx`, `CanchasElegidas.jsx`, `TarjetaCanchaCarrusel.jsx` y `Torneo.test.jsx`, `src/components/shared/SelectorDia.css`, `src/components/chatbot/Chatbot.jsx`, `src/components/layout/Navbar.css`, `api/_lib/__snapshots__/instrucciones.test.js.snap` y `scripts/probar-chat.mjs`.

## Qué hacer

1. **Textos de vóley.** `nombre` del deporte: "Vóley playa" (y donde se escriba a mano). En `canchas.json`: "Cancha Vóley playa 1", 2 y 3. `voley-1`: `caracteristicas` = `["Arena blanca", "Postes acolchados", "Al aire libre"]` y `descripcion` = "Cancha abierta sobre arena blanca, con postes acolchados. Ideal para torneos y partidos al aire libre." Los `id` y `slug` no cambian. Actualiza los nombres en `scripts/probar-chat.mjs`.
2. **Un color por deporte.** Quita `colorAcento` de `deportes.js`; `estiloAcento` recibe `colorCampo` en todos sus usos, y también la variable de las pestañas. Así `--accent` es el color de la portada y `--accent-contrast` el texto encima. `--accent-text` (texto de color sobre blanco) debe dar 4,5:1 o más sobre `#ffffff` y sobre `#eef0f2` en los tres deportes y en el color de respaldo: ajusta la mezcla si hace falta. Pruébalo con el cálculo de contraste WCAG hecho en la prueba, no con la función del producto. Quita `--accent-text: var(--accent) !important` de `.vista-canchas`.
3. **Tokens en `App.css`.** `--reserva-*` claros: `fondo`, `seccion`, `control`, `campo` `#ffffff`; `texto` y `control-borde` y `campo-borde` `var(--portada-tinta)`; `texto-2` `#3a434b`; `texto-tenue` `#56606a`; `linea` `#a9b1b8`; `reservada` `#6b747c`; `seccion-borde` `transparent`; `elevada` y `elevada-borde` `var(--portada-tinta)`. Nuevos: `--reserva-suave: #eef0f2` (fondos apagados), `--reserva-separador: 3px solid var(--portada-tinta)`, `--reserva-radio: 4px` y `--reserva-titulo: 900 clamp(2.125rem, 5vw, 2.625rem) / 1 var(--fuente-cartel)` (para `font` en títulos de sección, siempre con mayúsculas por CSS). Desaparecen `--reserva-sobre-acento` (usa `var(--accent-contrast)`) y `--eventos-fondo`.
4. **Clase `tema-tiquete`** en `App.css`: fondo tinta, texto blanco y los `--reserva-*` redefinidos para fondo oscuro (`texto` `#ffffff`, `texto-2` `#d5dade`, `texto-tenue` `#b4bcc3`, `linea` `#4d565e`, `control-borde` `#ffffff`, `fondo`, `seccion`, `control`, `campo` y `elevada` tinta, `suave` `#1c2329`, `separador` 3 px blanco) y `--tiquete-destacado: #ffb27d` (agua y descuentos). Nadie la usa todavía: la agregan los bloques siguientes.
5. **Reemplazo mecánico** en los `.css` permitidos: `var(--reserva-x, #hex)` pasa a `var(--reserva-x)`, `var(--reserva-sobre-acento…)` a `var(--accent-contrast)`, y `var(--accent, #hex)` a `var(--accent)`. Conserva el respaldo solo donde el componente se use fuera de un elemento que defina `--accent`.
6. **Encabezado** (`cancha-d.webp` y `cancha-m.webp`): sin velo. Desde `64em`, campo del color del deporte a la izquierda y la foto en la mitad derecha, de borde a borde; por debajo, la foto arriba (190 px) y el campo debajo, a todo el ancho. La altura sale del contenido en los tres modos y en la confirmación. Título con `--fuente-cartel` en mayúsculas, `clamp(4rem, 8.6vw, 7.75rem)` y línea 0,86. "Volver al inicio", subtítulo y modos van en el color de contraste del campo, a 4,5:1. El orden de lectura no cambia. Si no hay foto, el campo ocupa todo.
7. **Selector de modo:** tres segmentos unidos, borde de 2 px del color de contraste y esquinas de 4 px solo en las puntas; el activo va invertido y se distingue en los tres deportes. En celular ocupa todo el ancho en una fila y cabe desde 320 px sin cortar "Cumpleaños".
8. **Pestañas y filtro:** nombres con la letra del cartel (2 rem; 1,75 rem en celular; menos a 320 px para que las tres quepan en una fila), línea de 3 px debajo, la activa en fondo tinta y texto blanco. El interruptor y su texto se leen sobre blanco encendidos y apagados.
9. **Márgenes:** los `.grid-container` de la página miden 80 rem con 1,25 rem a los lados, así el contenido queda en 1240 px, igual que el menú. El relleno de arriba es el alto del menú: 64 px y 84 px desde `64em`.
10. **Reglas comunes de `.vista-canchas`** (campos y botones de Foundation): letra `var(--fuente-portada)`; campos de 54 px, borde de 2 px, radio de 4 px y texto de 18 px; etiquetas de 17 px; `.button.success` en `--portada-marca` con texto `--portada-sobre-marca` y, desactivado, gris con texto a 4,5:1; `.button.hollow` y `.button.clear.secondary` con borde de 2 px `var(--reserva-control-borde)`, para que sirvan también dentro de `tema-tiquete`; errores y avisos legibles sobre blanco. Quita los `!important` que ya no hagan falta.
11. **Reparto:** mueve los estilos de `vista-canchas__descartada*` a `ConfirmacionReserva.css`, y a `FormularioReserva.css`, `VoucherReserva.css` y `SeccionLlaves.css` las reglas de `VistaCanchas.css` que solo afectan a esas clases, sin cambiar lo que hacen. Al terminar, `VistaCanchas.css` solo tiene la página, el encabezado, las pestañas, los campos y botones comunes, el carrusel, la cuadrícula y el visor.
12. **Menú:** en la página de reserva, `Navbar.css` usa `--portada-tinta` y blanco en vez de `#0d0d0d` y `#f2f2f2`.

No cambies el carrusel, la tarjeta, el visor, el formulario, el tiquete, la confirmación, el torneo, "Mis reservas" ni el chat más allá de los puntos 2, 5 y 11.

## Pruebas

Ajustables: en `deportes.test.js`, `canchas.test.js`, `cancelacion.test.js`, `chat.test.js`, `Torneo.test.jsx` y el snapshot de `api/_lib`, solo el nombre "Voley Playa" por "Vóley playa", los textos de `voley-1` y el color que recibe `estiloAcento`. Nada más.

Agrega pruebas de: contraste de `--accent-text` y `--accent-contrast` por deporte; ningún deporte tiene `colorAcento`; ninguna cancha menciona el mar ni "Voley" sin tilde.

Corre solo `npx vitest run src/data src/lib src/components/canchas src/components/reservas src/App.test.jsx api` y `npx eslint src api scripts`.

## Diseño de referencia

`planificacion/etapas/31-reservas-estilo-nuevo/referencia/` tiene la muestra que aprobó Miguel: las imágenes `-d.webp` (computador) y `-m.webp` (celular), y `muestra.css`, la hoja que las produce encima de la app. Úsala para medidas, colores y jerarquía, pero escríbela bien: cambia las reglas del componente en vez de pisarlas, sin `!important` salvo contra Foundation, con clases BEM en español, tokens en vez de colores sueltos y sin estilos en línea salvo variables. El corte de celular es `large` de Foundation: hasta `63.99875em` y desde `64em`.

Tokens de `src/App.css`: `--portada-tinta`, `--portada-papel`, `--portada-marca`, `--portada-marca-activa`, `--portada-sobre-marca`, `--fuente-cartel` y `--fuente-portada`. Los títulos de cartel van en peso 900 y mayúsculas por CSS; en el HTML, el texto va en minúsculas normales. Foundation fija letra y márgenes en `h1` a `h6`, `p`, botones y listas: revisa que tus reglas les ganen.

Todo control mide al menos 44 px de alto, tiene foco visible con contraste de 3:1 y funciona con teclado. El texto se lee a 4,5:1. Nada mide menos de 16 px, salvo los estados de cada día en celular y los detalles que la muestra deja más pequeños (13 px como mínimo). Nada produce desplazamiento horizontal desde 320 px de ancho.

Es un cambio de apariencia: precios, horarios, validaciones, textos, nombres accesibles, orden del foco y pasos quedan igual, salvo lo que pida la tarea.

## Reglas de trabajo

Otros bloques trabajan a la vez en otros archivos: no salgas de tus rutas permitidas. Cada rama nueva o cambiada lleva una prueba que falla sin ella; el verificador las muta todas. No agregues pruebas que solo repitan el CSS. Si falla una prueba que ya existía y no es ajustable, corrige el producto; si contradice esta tarea, déjala fallando y nómbrala en tu reporte. No levantes servidores ni uses navegador: esa revisión se hace al unir los bloques; justifica las medidas con el cálculo de tus reglas.
