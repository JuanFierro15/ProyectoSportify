# Bloque n1: menú de la portada nueva (issue #106)

## Objetivo

Un menú con los enlaces a la izquierda, el logo al centro y las acciones a la derecha, con el botón "Reservar" siempre a la mano. En celular, los enlaces van en un panel desplegable.

## Rutas

Permitidas: `src/components/layout/Navbar.jsx`, `src/components/layout/Navbar.css`, `src/components/layout/Navbar.test.jsx`.

## Qué hacer

1. **Estructura**, en este orden del DOM y del foco: `<nav aria-label="Principal">` con la lista "Canchas", "Eventos" y "Ubicación"; la marca (`LogoSportify` y `<span className="show-for-sr">Sportify</span>`); las acciones: "Mis reservas" (el botón de hoy, con su ref, su `aria-label` y el mismo diálogo), "Reservar" y, solo bajo `large`, el botón que abre el panel. Ningún control está dos veces en el DOM.
2. **Enlaces:** "Canchas" va a `#servicios`, "Eventos" a `#eventos` y "Ubicación" a `#ubicacion`, con `irASeccion` y clic normal. El enlace "Inicio" desaparece: el logo hace lo mismo que hacía. "Reservar" es un enlace a `rutaReserva(DEPORTES[0].slug)` con `useIrACanchas` y `aria-current="page"` en la página de reserva.
3. **Aspecto:** 84 px de alto desde `large` y 64 px por debajo. Transparente con texto blanco sobre `#hero-placeholder` (con un degradado oscuro propio hacia abajo que dé 4,5:1 sobre cualquier cuadro del video) y fondo `--portada-tinta` después. En la página de reserva conserva el fondo `#0d0d0d` y el borde de hoy. "Reservar" lleva fondo `--portada-marca`, texto `--portada-sobre-marca` y esquinas de 4 px. Desaparece la variante clara.
4. **Visibilidad:** en el inicio el menú queda siempre visible. En la página de reserva sigue como hoy: se oculta al bajar y vuelve al subir, al acercar el cursor o al recibir el foco.
5. **Celular (bajo `large`):** una sola fila: logo a la izquierda; a la derecha "Mis reservas" en icono (44×44), "Reservar" y el botón del panel (44×44, `aria-expanded`, `aria-controls`, `aria-label` "Abrir menú" o "Cerrar menú"). Cabe desde 320 px sin partirse. El panel se despliega bajo la barra, a todo el ancho, con enlaces de 48 px o más, fondo tinta y letra de cartel grande; si no cabe en alto, se desplaza por dentro. Cerrado, sus enlaces no reciben foco ni los leen los lectores de pantalla (con CSS). Al abrirlo, el foco pasa al primer enlace. Se cierra al elegir un enlace, con Escape (el foco vuelve al botón), al tocar fuera, cuando el foco sale del panel y del botón, al cambiar de página y al pasar a `large`. Mientras está abierto, la barra es sólida.
6. `#hero-placeholder` y `#eventos` tienen `scroll-margin-top: 80px`: inclúyelo también para `#servicios` y `#ubicacion`, con el alto del menú en cada tamaño (0 en `#hero-placeholder`).
7. Simplifica `Navbar.css`: sin la variante clara y sin `!important` donde no haga falta. Actualiza el comentario de cabecera.

`Footer` lo cambia otro bloque a la vez, pero sus enlaces conservan nombre y destino.

## Pruebas

Ajustables en `Navbar.test.jsx`, con este cambio exacto:
- "el header no tiene aria-hidden ni enlaces fuera del orden…": tras el scroll, en el inicio, el header **no** tiene `site-header--hidden`. Lo demás queda igual.
- 'el clic en "Canchas" del navbar navega a la pagina de reserva' y 'al estar en la pagina de reserva, el clic en "Canchas" hace scroll al tope': el enlace se busca como "Reservar".
- Las dos de "Inicio" del navbar (suave y `auto`): el enlace se busca como "Sportify".

Agrega pruebas del panel (cada forma de cerrarlo, foco al abrir y al cerrar, segundo abrir y cerrar), de "Canchas" hacia `#servicios` en el inicio y desde la reserva, y de que en la reserva el menú sí se oculta al bajar.

Corre solo `npx vitest run src/components/layout src/App.test.jsx` y `npx eslint src`.

## Diseño de referencia

`planificacion/etapas/30-portada-nueva/referencia/maqueta.html` (con `base.css` y `comun.js`), `computador.webp` y `celular.webp` son la maqueta que aprobó Miguel. Sigue su composición, medidas, colores y jerarquía, pero escríbela con las convenciones del proyecto: clases BEM en español en el CSS del componente, sin estilos en línea salvo variables, y sin cargar letras de internet. El corte de celular de la maqueta (860 px) pasa a ser `large` de Foundation: hasta `63.99875em` y desde `64em`.

Ya existen, de un bloque anterior: los tokens `--portada-tinta`, `--portada-papel`, `--portada-marca`, `--portada-marca-activa`, `--portada-sobre-marca`, `--fuente-cartel` y `--fuente-portada` (`src/App.css`); `nombrePortada`, `colorCampo` y `resumen` en cada deporte (`src/data/deportes.js`); `precioDesde` y `textoPrecioDesde` (`src/lib/precios.js`); `estiloCampo` (`src/lib/canchas.js`). No los cambies.

La letra se declara en la raíz de tu componente (`font-family: var(--fuente-portada)`); los títulos usan `var(--fuente-cartel)`, peso 900, mayúsculas por CSS (el texto en el HTML va en minúsculas normales). Foundation fija letra y márgenes en `h1` a `h6`, `p`, `a.button` y listas: revisa que tus reglas les ganen.

Todo control mide al menos 44 px de alto, tiene foco visible con contraste de 3:1 y funciona con teclado. Nada produce desplazamiento horizontal desde 320 px de ancho.

## Reglas de trabajo

Otros bloques trabajan a la vez en otros archivos de la portada: no salgas de tus rutas permitidas. Cada rama nueva o cambiada lleva una prueba que falla sin ella; el verificador las muta todas. Si falla una prueba que ya existía y no es ajustable, corrige el producto; si contradice esta tarea, déjala fallando y nómbrala en tu reporte. No levantes servidores ni uses navegador: esa revisión se hace al unir los bloques; justifica las medidas con el cálculo de tus reglas.
