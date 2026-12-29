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

## Criterios de aceptación

Nivel: normal, porque el menú se usa en las dos páginas. Si crees que es más alto, dilo en el resumen.

Qué bloquea: un hallazgo que se reproduce bloquea solo si pasa en el uso normal (también valores límite, el segundo y el último elemento, repetir la acción o que falle la red), hace un daño grave o incumple un criterio. Lo demás es un caso raro y va como detalle.

- C1: El orden del DOM es enlaces, marca y acciones, y ningún control está repetido: un solo "Mis reservas", un solo "Reservar" y un solo enlace por sección.
- C2: En el inicio, "Canchas", "Eventos" y "Ubicación" bajan a su sección dos veces seguidas; desde la reserva vuelven al inicio y piden esa sección. "Reservar" abre `/reservar/voley-playa` y en la reserva sube al tope con `aria-current="page"`. El logo sube al inicio, suave o `auto` según la preferencia.
- C3: "Mis reservas" abre el mismo diálogo y al cerrarlo el foco vuelve al botón. `MisReservas.test.jsx` pasa sin cambios.
- C4: En el inicio el menú no se oculta al bajar. En la reserva se oculta al bajar y vuelve al subir, con el cursor arriba y con el foco. Al pasar de una página a la otra el estado es el correcto.
- C5: El panel se abre y se cierra con el botón, un enlace, Escape, un toque fuera, la salida del foco, el cambio de página y el paso a `large`. `aria-expanded` y el nombre del botón van al día. Se puede repetir abrir y cerrar.
  No debe: cerrarse y volverse a abrir con un mismo toque en el botón, ni mover el foco cuando ya estaba cerrado.
- C6: Al abrir, el foco pasa al primer enlace; con Escape vuelve al botón. Cerrado, bajo `large`, los enlaces no reciben foco ni se leen.
- C7: Bajo `large` la barra mide 64 px en una sola fila y cabe en 320 px con todos sus controles de 44 px. Desde `large` mide 84 px con el logo centrado de verdad.
  Cómo comprobarlo: sumando anchos, espacios y rellenos de las reglas.
- C8: Los textos del menú se leen a 4,5:1 en los tres fondos: sobre el video (con su degradado y un cuadro claro `#c8a878`), tinta y reserva.
- C9: Los `scroll-margin-top` evitan que el menú tape el inicio de cada sección en los dos tamaños.
- C10: Al desmontar no quedan listeners. Con movimiento reducido no hay animaciones de desplazamiento.
- C90: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo lo que pida la instrucción para las ajustables; cambiar su entrada o su expectativa; agregar al producto texto o lógica puestos solo para satisfacer una aserción; dejar pruebas enfocadas (`only`, `fit`, `fdescribe`); agregar `eslint-disable` ni comentarios que apaguen controles; cambiar la configuración del lint, de las pruebas o de Vite, ni agregar dependencias.
  Cómo comprobarlo: `git status`, `git diff HEAD` de todo el bloque y la sección "Señales del script". Toda línea cambiada o borrada en una prueba que ya existía es de una ajustable de la instrucción.
- C91: `npx eslint .` termina con 0 errores y 0 avisos, y el texto visible está en español con tildes y tuteo, sin detalles de implementación.
- C92: `node <detector de diseño>/detect.mjs --json <archivos>` sobre los archivos de interfaz que cambió el bloque no reporta hallazgos nuevos frente a `HEAD`, salvo los que pide la maqueta aprobada (letra condensada en mayúsculas, negro sobre naranja).
  Cómo comprobarlo: correrlo sobre cada archivo y sobre su versión de `HEAD` copiada a la carpeta de pruebas del verificador. En un archivo nuevo, todo hallazgo cuenta.
