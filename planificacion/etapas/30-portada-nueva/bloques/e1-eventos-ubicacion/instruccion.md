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

---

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

## Criterios de aceptación

Nivel: normal, porque cambia dos secciones públicas y el pie de las dos páginas. Si crees que es más alto, dilo en el resumen.

Qué bloquea: un hallazgo que se reproduce bloquea solo si pasa en el uso normal (también valores límite, el segundo y el último elemento, repetir la acción o que falle la red), hace un daño grave o incumple un criterio. Lo demás es un caso raro y va como detalle.

- C1: `EventoCTA` muestra el título, el texto, el enlace y los tres tipos de evento con el `label` y el `detalle` de `negocio.json`, y ya no tiene rótulo, cifras ni galería.
- C2: "Reserva un evento" abre `/reservar/voley-playa?modo=torneo` con clic normal y es un enlace normal con Ctrl o botón central.
- C3: Las entradas ocultan solo con opacidad, el foco las completa, el `reverse` no oculta lo enfocado, y al desmontar se quita todo. Con movimiento reducido no se anima.
- C4: `Ubicacion.test.jsx` pasa sin cambios. Se ven la dirección, la zona, la ciudad, el horario, el teléfono con su enlace `tel:` y "Cómo llegar" en pestaña nueva, todo desde los datos.
- C5: El orden del foco en Ubicación coincide con lo que se ve, en los dos tamaños, y el mapa conserva su `title` y su carga diferida.
- C6: `AccordionGallery` ya no existe y nada lo importa. `npm run build` termina bien.
- C7: El pie conserva columnas, enlaces, nombres y destinos, con el logo y su texto accesible, en las dos páginas.
- C8: Los textos se leen a 4,5:1 sobre naranja, tinta y sus variantes, incluidos los secundarios y los enlaces.
- C9: Sin desplazamiento horizontal desde 320 px, también mientras el mapa espera su animación. Desde `large`, el panel queda alineado con el contenido y el mapa llega al borde derecho, también a 1920 px.
- C90: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo lo que pida la instrucción para las ajustables; cambiar su entrada o su expectativa; agregar al producto texto o lógica puestos solo para satisfacer una aserción; dejar pruebas enfocadas (`only`, `fit`, `fdescribe`); agregar `eslint-disable` ni comentarios que apaguen controles; cambiar la configuración del lint, de las pruebas o de Vite, ni agregar dependencias.
  Cómo comprobarlo: `git status`, `git diff HEAD` de todo el bloque y la sección "Señales del script". Toda línea cambiada o borrada en una prueba que ya existía es de una ajustable de la instrucción.
- C91: `npx eslint .` termina con 0 errores y 0 avisos, y el texto visible está en español con tildes y tuteo, sin detalles de implementación.
- C92: `node <detector de diseño>/detect.mjs --json <archivos>` sobre los archivos de interfaz que cambió el bloque no reporta hallazgos nuevos frente a `HEAD`, salvo los que pide la maqueta aprobada (letra condensada en mayúsculas, negro sobre naranja).
  Cómo comprobarlo: correrlo sobre cada archivo y sobre su versión de `HEAD` copiada a la carpeta de pruebas del verificador. En un archivo nuevo, todo hallazgo cuenta.
