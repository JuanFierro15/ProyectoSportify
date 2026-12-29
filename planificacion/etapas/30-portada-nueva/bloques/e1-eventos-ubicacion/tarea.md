# Bloque e1: eventos, ubicación y pie de página (issue #106)

## Objetivo

Dar a las dos secciones que ya existen y al pie el estilo de la portada nueva, con la misma información.

## Rutas

Permitidas: `src/components/eventos/**`, `src/components/ubicacion/**`, `src/components/layout/Footer.jsx`, `src/components/layout/Footer.css`, `src/components/reactbits/AccordionGallery.jsx`, `AccordionGallery.css` y `AccordionGallery.test.jsx`.

## Qué hacer

1. **`EventoCTA` (`#eventos`)**: campo naranja (`--portada-marca`) con texto `--portada-sobre-marca`. A la izquierda, `h2` "¿Torneo o cumpleaños?", el texto de hoy ("Reserva varias canchas y una franja completa para tu evento, en un solo paso.") y el enlace "Reserva un evento", con el mismo destino y comportamiento, en fondo tinta. A la derecha, una lista de definiciones (`.evento-cta__lista`) con `negocio.eventos`: `label` como título de cartel y `detalle`, separados por líneas. Bajo `large`, todo en una columna. Se van el rótulo superior, las cifras con su conteo, la galería y su texto de ayuda. La sección ya no mide `100vh` por obligación.
2. Conserva las dos entradas con GSAP (texto y lista en vez de galería), con `opacity`, `mantenerVisibleConFoco`, el listener de `focusin` y su limpieza, como hoy. La clase `.evento-cta__accion` sigue.
3. **Borra** `AccordionGallery` (los tres archivos): solo la usaba esta sección. Compruébalo antes.
4. **`Ubicacion` (`#ubicacion`)**: desde `large`, un panel tinta de unos 440 px a la izquierda, alineado con el contenido de la página, y el mapa ocupando el resto del ancho hasta el borde, 600 px de alto. Bajo `large`, el mapa arriba (320 px) y el panel debajo, **sin cambiar el orden del DOM** respecto a hoy si eso altera el foco: si lo inviertes a la vista, el orden del foco debe seguir teniendo sentido. `h2` "Visítanos", dirección, zona y ciudad, horario y teléfono (enlace `tel:`), legibles y sin iconos en cajas, y "Cómo llegar" en naranja. Se van el rótulo superior y el texto introductorio. Toda la lógica de foco del mapa se conserva, con las clases `.ubicacion__accion` y `.ubicacion__mapa`.
5. **`Footer`**: fondo tinta, el logo (`LogoSportify`, con texto accesible) en vez del nombre escrito, y las mismas columnas y enlaces, con los mismos nombres y destinos. En "Navegación", "Canchas" sigue abriendo la reserva. El texto final de derechos queda igual. Se ve también en la página de reserva.

## Pruebas

Ajustables, solo en `EventoCTA.test.jsx`:
- El ayudante `montar()` y las pruebas que usan la galería pasan a `.evento-cta__lista`.
- Se borran "el foco en un panel completa solo la entrada de la galería", la fila "un panel" de "al subir con el foco en %s", "las cifras exponen al lector solo el valor final…" y todo el grupo "fotos de la galería" con su `vi.mock`, porque prueban lo que se quita.
- `AccordionGallery.test.jsx` se va con su componente.

`Ubicacion.test.jsx` y las pruebas de `Footer` en `Navbar.test.jsx` pasan sin cambios. Agrega pruebas de los textos y datos de las dos secciones y del pie (`src/components/layout/Footer.test.jsx`, también permitida).

Corre solo `npx vitest run src/components/eventos src/components/ubicacion src/components/layout/Footer.test.jsx src/components/layout/Navbar.test.jsx src/App.test.jsx` y `npx eslint src`.

## Diseño de referencia

`planificacion/etapas/30-portada-nueva/referencia/maqueta.html` (con `base.css` y `comun.js`), `computador.webp` y `celular.webp` son la maqueta que aprobó Miguel. Sigue su composición, medidas, colores y jerarquía, pero escríbela con las convenciones del proyecto: clases BEM en español en el CSS del componente, sin estilos en línea salvo variables, y sin cargar letras de internet. El corte de celular de la maqueta (860 px) pasa a ser `large` de Foundation: hasta `63.99875em` y desde `64em`.

Ya existen, de un bloque anterior: los tokens `--portada-tinta`, `--portada-papel`, `--portada-marca`, `--portada-marca-activa`, `--portada-sobre-marca`, `--fuente-cartel` y `--fuente-portada` (`src/App.css`); `nombrePortada`, `colorCampo` y `resumen` en cada deporte (`src/data/deportes.js`); `precioDesde` y `textoPrecioDesde` (`src/lib/precios.js`); `estiloCampo` (`src/lib/canchas.js`). No los cambies.

La letra se declara en la raíz de tu componente (`font-family: var(--fuente-portada)`); los títulos usan `var(--fuente-cartel)`, peso 900, mayúsculas por CSS (el texto en el HTML va en minúsculas normales). Foundation fija letra y márgenes en `h1` a `h6`, `p`, `a.button` y listas: revisa que tus reglas les ganen.

Todo control mide al menos 44 px de alto, tiene foco visible con contraste de 3:1 y funciona con teclado. Nada produce desplazamiento horizontal desde 320 px de ancho.

## Reglas de trabajo

Otros bloques trabajan a la vez en otros archivos de la portada: no salgas de tus rutas permitidas. Cada rama nueva o cambiada lleva una prueba que falla sin ella; el verificador las muta todas. Si falla una prueba que ya existía y no es ajustable, corrige el producto; si contradice esta tarea, déjala fallando y nómbrala en tu reporte. No levantes servidores ni uses navegador: esa revisión se hace al unir los bloques; justifica las medidas con el cálculo de tus reglas.
