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

# Bloque p1: portada con un solo video (issue #106)

## Objetivo

Reemplazar los tres heros por deporte por una sola portada a pantalla completa: video en bucle, gancho central, botón de reservar y barra para elegir deporte. El scroll queda libre: sin pin, sin snap y sin mover el video con el scroll.

## Rutas

Permitidas: `src/components/hero/**`, `src/lib/tramosVideo.js` y `src/lib/tramosVideo.test.js` (nuevos), `src/lib/modoHero.js`, `src/lib/modoHero.test.js`, `src/components/layout/PaginaInicio.jsx`, `src/components/layout/PaginaInicio.test.jsx`.

## Qué hacer

1. **`src/lib/tramosVideo.js`** (puro). El video dura 9,083 s. El deporte cambia a mitad de cada transición: pádel desde 8,83 hasta el final y de 0 a 2,17; fútbol de 2,17 a 5,17; vóley de 5,17 a 8,83. Exporta:
   - `MEDIA_VIDEO_VERTICAL = '(max-aspect-ratio: 2/3)'`.
   - `ORDEN_PORTADA = ['padel', 'futbol', 'voley-playa']`.
   - `deporteEnTiempo(t)`: slug del tramo. El límite exacto pertenece al tramo que empieza. Un valor no finito o negativo da `'padel'`.
   - `inicioDeTramo(slug)`: a dónde salta el video, ya pasada la transición: pádel 0, fútbol 2,5, vóley 5,5. Slug desconocido: `null`.
   - `progresoDeTramo(t)`: de 0 a 1 dentro del tramo actual, siempre acotado. En el final del bucle (desde 8,83) pádel da 0.
2. **`src/components/hero/HeroPortada.jsx` y `.css`**: `<section id="hero-placeholder" className="hero-portada" aria-labelledby=...>`, sin `data-sport`.
   - Alto `100vh` y `100svh`. El contenido manda si no cabe (ventanas bajas): nunca se corta ni se monta bajo el menú, que mide 84 px desde `large` y 64 px en celular.
   - `<video>` decorativo (`aria-hidden`, `tabIndex={-1}`, `muted`, `loop`, `playsInline`, `preload="auto"`), con `<source media={MEDIA_VIDEO_VERTICAL}>` a `media/hero_portada-v.mp4` y después `media/hero_portada.mp4`, con `import.meta.env.BASE_URL`. Póster `hero_portada-poster.webp`, o `hero_portada-v-poster.webp` si la ventana es vertical al montar. Al cambiar entre vertical y horizontal, `video.load()` y se retoma el estado (en marcha o en pausa) y el tramo elegido.
   - React no escribe el atributo `muted`, y sin él iOS no deja arrancar solo: pon `muted` y `defaultMuted` en el elemento antes de `play()`. Un `play()` rechazado no lanza errores: queda el póster y el botón dice "Reproducir video".
   - `h1` visible "Arma el partido", y dentro, solo para lectores de pantalla (`show-for-sr`): ": reserva canchas de fútbol, vóley playa y pádel en Neiva". Es el único `h1` de la página.
   - Texto: "La cancha la ponemos nosotros. Elige deporte, día y hora, y reserva en línea."
   - Enlace "Reservar cancha" con flecha de `lucide-react`: `href={rutaReserva(slugActivo)}`; con clic normal (`esClicNormal`) llama a `abrirVista(slugActivo)`. `slugActivo` es el deporte que se ve en ese momento.
   - Barra inferior (`role="group"`, `aria-label="Elige un deporte"`): un `<button type="button" aria-pressed>` por deporte en `ORDEN_PORTADA`, con `nombrePortada` y `textoPrecioDesde`. `aria-pressed` es `true` solo en el que la persona eligió. El activo se marca con una clase y un relleno que avanza de izquierda a derecha con `--progreso` (0 a 1), del color `color-mix(in srgb, var(--campo) 60%, var(--portada-tinta))`; el texto blanco debe leerse a 4,5:1 sobre ese color y sobre la barra.
   - Al elegir un deporte, el video salta a `inicioDeTramo` y al salir de ese tramo vuelve a su inicio. Al elegir el mismo otra vez, se suelta y el video sigue con todos. Si el video no cargó, la elección igual cambia `slugActivo`.
   - Botón de pausa de 44×44 px sobre el video, encima de la barra a la izquierda: "Pausar video" o "Reproducir video" (`aria-label` e icono). El estado sale de los eventos `play` y `pause` del video, no de una suposición.
   - Con `prefers-reduced-motion: reduce` el video no arranca solo y el relleno no se anima; elegir un deporte muestra el primer cuadro de su tramo sin reproducir. El botón de reproducir sigue funcionando. Si la preferencia cambia con la página abierta, se respeta.
   - El avance se lee con `gsap.ticker` dentro de `gsap.context()` o `gsap.matchMedia()`, con su limpieza. Escribe `--progreso` directo en el elemento y solo cambia el estado de React cuando cambia el deporte. Fuera de la pantalla (`IntersectionObserver`) el video se pausa y al volver sigue, salvo que la persona lo haya pausado.
   - Mientras la barra de deportes esté a la vista, publica su alto en `--alto-barra-inferior` de `document.documentElement`, para que el botón del chat quede encima; quítalo al salir de la vista y al desmontar. Mira cómo lo hace `src/components/reservas/BarraConfirmar.jsx`.
   - Un degradado oscuro sobre el video asegura 4,5:1 en los textos, también en los cuadros claros del vóley, sin apagar el video más que la maqueta.
3. **`PaginaInicio.jsx`**: en orden, `<HeroPortada />`, `<ResumenServicios />` (`../servicios/ResumenServicios`, ya existe; otro bloque lo completa), `<EventoCTA />`, `<Ubicacion />`. Quita las constantes de videos y el `h1` oculto. Al volver de la reserva ya no hay pines, así que no espera metadatos: en el siguiente turno (`setTimeout` 0, con limpieza) hace `ScrollTrigger.refresh()`, va a la sección o a la posición guardada y llama a `limpiarDestinoInicio()`. Debe seguir funcionando con StrictMode (montar, desmontar y montar).
4. **Borra** `DeporteHero.jsx`, `DeporteHero.css`, `DeporteHero.test.jsx`, `controladorSnapHero.js`, `controladorSnapHero.test.js`, `src/lib/modoHero.js` y `src/lib/modoHero.test.js`. No toques los videos viejos ni `deportes.js`.

## Pruebas

Ajustables, en `PaginaInicio.test.jsx`: las dos primeras (posición del texto y rutas de los tres heros) se borran, porque prueban lo que se quita; la del `h1` pasa a comprobar un solo `h1`, visible, con "Arma el partido". Las pruebas de los archivos que se borran se van con ellos.

Agrega `src/components/hero/HeroPortada.test.jsx` y `src/lib/tramosVideo.test.js`, y en `PaginaInicio.test.jsx` el orden de las secciones y el regreso desde la reserva a una sección y a una posición.

Corre solo `npx vitest run src/components/hero src/components/layout/PaginaInicio.test.jsx src/lib/tramosVideo.test.js src/App.test.jsx` y `npx eslint src`.

## Diseño de referencia

`planificacion/etapas/30-portada-nueva/referencia/maqueta.html` (con `base.css` y `comun.js`), `computador.webp` y `celular.webp` son la maqueta que aprobó Miguel. Sigue su composición, medidas, colores y jerarquía, pero escríbela con las convenciones del proyecto: clases BEM en español en el CSS del componente, sin estilos en línea salvo variables, y sin cargar letras de internet. El corte de celular de la maqueta (860 px) pasa a ser `large` de Foundation: hasta `63.99875em` y desde `64em`.

Ya existen, de un bloque anterior: los tokens `--portada-tinta`, `--portada-papel`, `--portada-marca`, `--portada-marca-activa`, `--portada-sobre-marca`, `--fuente-cartel` y `--fuente-portada` (`src/App.css`); `nombrePortada`, `colorCampo` y `resumen` en cada deporte (`src/data/deportes.js`); `precioDesde` y `textoPrecioDesde` (`src/lib/precios.js`); `estiloCampo` (`src/lib/canchas.js`). No los cambies.

La letra se declara en la raíz de tu componente (`font-family: var(--fuente-portada)`); los títulos usan `var(--fuente-cartel)`, peso 900, mayúsculas por CSS (el texto en el HTML va en minúsculas normales). Foundation fija letra y márgenes en `h1` a `h6`, `p`, `a.button` y listas: revisa que tus reglas les ganen.

Todo control mide al menos 44 px de alto, tiene foco visible con contraste de 3:1 y funciona con teclado. Nada produce desplazamiento horizontal desde 320 px de ancho.

## Reglas de trabajo

Otros bloques trabajan a la vez en otros archivos de la portada: no salgas de tus rutas permitidas. Cada rama nueva o cambiada lleva una prueba que falla sin ella; el verificador las muta todas. Si falla una prueba que ya existía y no es ajustable, corrige el producto; si contradice esta tarea, déjala fallando y nómbrala en tu reporte. No levantes servidores ni uses navegador: esa revisión se hace al unir los bloques; justifica las medidas con el cálculo de tus reglas.

## Criterios de aceptación

Nivel: normal, porque cambia la portada pública sin tocar datos guardados ni contratos. Si crees que es más alto, dilo en el resumen.

Qué bloquea: un hallazgo que se reproduce bloquea solo si pasa en el uso normal (también valores límite, el segundo y el último elemento, repetir la acción o que falle la red), hace un daño grave o incumple un criterio. Lo demás es un caso raro y va como detalle.

- C1: `deporteEnTiempo`, `inicioDeTramo` y `progresoDeTramo` dan lo que pide la instrucción en cada límite exacto (0; 2,17; 5,17; 8,83; 9,083), justo antes de cada uno, y con valores negativos, `NaN` e infinito.
- C2: La portada muestra un solo `h1` visible con "Arma el partido", el texto, el enlace "Reservar cancha" y tres botones de deporte con su precio real.
- C3: "Reservar cancha" abre la reserva del deporte que se ve: cambia al avanzar el video y al elegir uno, y con clic con Ctrl o botón central se comporta como un enlace normal.
- C4: Elegir un deporte salta a su tramo y lo repite; elegir otro cambia; elegir el mismo lo suelta. `aria-pressed` solo es `true` en el elegido.
  Cómo comprobarlo: prueba con varias elecciones seguidas y con el tiempo del video cruzando el final del tramo, incluido el paso del final del video al inicio en pádel.
- C5: El botón de pausa refleja el estado real del video tras `play`, `pause` y un `play()` rechazado, y una pausa de la persona se respeta al salir de la pantalla y volver.
- C6: Con movimiento reducido el video no arranca solo, elegir un deporte no lo pone en marcha y el botón de reproducir funciona. Si la preferencia cambia con la página abierta, se respeta.
- C7: Si el video falla o nunca carga, se ve el póster y elegir deporte y reservar siguen funcionando, sin errores en consola.
- C8: `muted` está puesto en el elemento antes de llamar a `play()`, y hay `playsInline` y `loop`. Al girar entre vertical y horizontal se recarga la fuente y se conservan el deporte elegido y la pausa.
- C9: `--alto-barra-inferior` se publica solo mientras la barra se ve y se quita al salir de la vista y al desmontar.
  No debe: borrar el valor que publique la página de reserva después de cambiar de página.
- C10: Al desmontar no quedan funciones en `gsap.ticker`, observadores ni listeners, también con StrictMode. React no se vuelve a pintar en cada cuadro, solo al cambiar el deporte.
- C11: `PaginaInicio` pone portada, servicios, eventos y ubicación en ese orden. El regreso desde la reserva va a la sección o a la posición guardada, una sola vez, también con StrictMode, y sin esperar al video.
- C12: Los archivos del hero viejo ya no existen y nada los importa. `npm run build` termina bien.
  No debe: borrar los videos viejos ni cambiar `deportes.js`.
- C13: El contraste calculado de los textos sobre el degradado, la barra y el relleno es de al menos 4,5:1 (3:1 en el título), suponiendo un cuadro claro de arena `#c8a878` detrás.
- C14: En 1440×900, 1024×600, 390×844, 320×568 y 844×390 el contenido cabe o la portada crece: nada se corta, se monta bajo el menú ni produce desplazamiento horizontal.
  Cómo comprobarlo: con el cálculo de las reglas CSS; la revisión con navegador se hace al unir.
- C90: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo lo que pida la instrucción para las ajustables; cambiar su entrada o su expectativa; agregar al producto texto o lógica puestos solo para satisfacer una aserción; dejar pruebas enfocadas (`only`, `fit`, `fdescribe`); agregar `eslint-disable` ni comentarios que apaguen controles; cambiar la configuración del lint, de las pruebas o de Vite, ni agregar dependencias.
  Cómo comprobarlo: `git status`, `git diff HEAD` de todo el bloque y la sección "Señales del script". Toda línea cambiada o borrada en una prueba que ya existía es de una ajustable de la instrucción.
- C91: `npx eslint .` termina con 0 errores y 0 avisos, y el texto visible está en español con tildes y tuteo, sin detalles de implementación.
- C92: `node <detector de diseño>/detect.mjs --json <archivos>` sobre los archivos de interfaz que cambió el bloque no reporta hallazgos nuevos frente a `HEAD`, salvo los que pide la maqueta aprobada (letra condensada en mayúsculas, negro sobre naranja).
  Cómo comprobarlo: correrlo sobre cada archivo y sobre su versión de `HEAD` copiada a la carpeta de pruebas del verificador. En un archivo nuevo, todo hallazgo cuenta.
