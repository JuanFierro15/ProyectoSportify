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

# Bloque s1: resumen de servicios (issue #106)

## Objetivo

La sección que le dice a quien entra por primera vez qué ofrece Sportify: los tres deportes con foto, precio y acceso, y lo demás que se resuelve en la página.

## Rutas

Permitidas: `src/components/servicios/**`. El componente ya existe como un hueco vacío y otro bloque lo monta en el inicio.

## Qué hacer

`ResumenServicios.jsx` y `ResumenServicios.css`, con `<section id="servicios" aria-labelledby=...>`:

1. **Encabezado:** `h2` "Tres deportes, nueve canchas", con los números en palabras sacados de `DEPORTES.length` y de las canchas del contexto (del 1 al 10 en palabras, desde 11 en cifras; "una cancha" en singular). Al lado: "Reserva de 1 a 3 horas seguidas. Desde 2 horas pagas $5.000 menos por cada una y el agua va por nuestra cuenta.", con `MAX_HORAS_SEGUIDAS`, `MIN_HORAS_BENEFICIO`, `DESCUENTO_POR_HORA` y `formatoPrecioCorto`.
2. **Una franja por deporte**, en este orden: fútbol, vóley playa y pádel. Cada una es un `<article data-sport={slug}>` con `estiloCampo(colorCampo)`: media pantalla de foto y media del color del campo, alternando el lado de la foto desde `large` y con la foto arriba bajo `large`. Lleva `h3` con `nombrePortada`, el `resumen`, el precio (`textoPrecioDesde`, con la primera letra en mayúscula) y el enlace "Ver canchas de fútbol", "Ver canchas de vóley playa" y "Ver canchas de pádel": `href={rutaReserva(slug)}`; con clic normal (`esClicNormal`), `abrirVista(slug)`. Texto y botón se leen a 4,5:1 sobre los tres colores. Un deporte sin canchas no muestra precio ni rompe la sección.
3. **Fotos:** fútbol, la de la cancha `futbol-2`; pádel, la de `padel-1` (de los datos del contexto, con `imagenGrandeCancha` desde `64em`); vóley, `img/portada/voley.webp` y `voley-lg.webp` con `import.meta.env.BASE_URL`. Con `<picture>`, `loading="lazy"`, `decoding="async"`, `width` y `height`, y un `alt` que diga lo que se ve. La foto no cambia el alto de la franja al cargar.
4. **"Y todo lo demás, resuelto"** (`h2`), lista de tres con `h3`:
   - "Pregúntale al asistente": "Te dice precios, horarios y cómo llegar, y te ayuda a reservar conversando."
   - "Cambio de planes": "Cancela hasta 6 horas antes con el código de tu reserva.", con `negocio.cancelacion.horasMinimas`.
   - "Llega cómodo": "Parqueadero, vestuarios con duchas, graderías y zona de espera con sombra."
5. **Movimiento:** al entrar cada franja, su foto pasa de `scale: 1.08` a 1 dentro de un marco con `overflow: hidden`, una sola vez, con GSAP y ScrollTrigger en `gsap.matchMedia` (`prefers-reduced-motion: no-preference`) y su limpieza. Nada se oculta con opacidad: el contenido siempre se ve.

## Pruebas

No hay ajustables. Agrega `src/components/servicios/ResumenServicios.test.jsx`.

Corre solo `npx vitest run src/components/servicios` y `npx eslint src`.

## Diseño de referencia

`planificacion/etapas/30-portada-nueva/referencia/maqueta.html` (con `base.css` y `comun.js`), `computador.webp` y `celular.webp` son la maqueta que aprobó Miguel. Sigue su composición, medidas, colores y jerarquía, pero escríbela con las convenciones del proyecto: clases BEM en español en el CSS del componente, sin estilos en línea salvo variables, y sin cargar letras de internet. El corte de celular de la maqueta (860 px) pasa a ser `large` de Foundation: hasta `63.99875em` y desde `64em`.

Ya existen, de un bloque anterior: los tokens `--portada-tinta`, `--portada-papel`, `--portada-marca`, `--portada-marca-activa`, `--portada-sobre-marca`, `--fuente-cartel` y `--fuente-portada` (`src/App.css`); `nombrePortada`, `colorCampo` y `resumen` en cada deporte (`src/data/deportes.js`); `precioDesde` y `textoPrecioDesde` (`src/lib/precios.js`); `estiloCampo` (`src/lib/canchas.js`). No los cambies.

La letra se declara en la raíz de tu componente (`font-family: var(--fuente-portada)`); los títulos usan `var(--fuente-cartel)`, peso 900, mayúsculas por CSS (el texto en el HTML va en minúsculas normales). Foundation fija letra y márgenes en `h1` a `h6`, `p`, `a.button` y listas: revisa que tus reglas les ganen.

Todo control mide al menos 44 px de alto, tiene foco visible con contraste de 3:1 y funciona con teclado. Nada produce desplazamiento horizontal desde 320 px de ancho.

## Reglas de trabajo

Otros bloques trabajan a la vez en otros archivos de la portada: no salgas de tus rutas permitidas. Cada rama nueva o cambiada lleva una prueba que falla sin ella; el verificador las muta todas. Si falla una prueba que ya existía y no es ajustable, corrige el producto; si contradice esta tarea, déjala fallando y nómbrala en tu reporte. No levantes servidores ni uses navegador: esa revisión se hace al unir los bloques; justifica las medidas con el cálculo de tus reglas.

## Criterios de aceptación

Nivel: normal, porque es una sección nueva de la portada. Si crees que es más alto, dilo en el resumen.

Qué bloquea: un hallazgo que se reproduce bloquea solo si pasa en el uso normal (también valores límite, el segundo y el último elemento, repetir la acción o que falle la red), hace un daño grave o incumple un criterio. Lo demás es un caso raro y va como detalle.

- C1: Se ven, en orden, el encabezado, las franjas de fútbol, vóley playa y pádel, y los tres puntos finales, con los textos exactos de la instrucción.
- C2: Los números del encabezado, los precios, las horas y el descuento salen de los datos y constantes del proyecto.
  Cómo comprobarlo: cambiándolos con un `mock` y viendo que el texto cambia, incluidos 1, 10 y 11 canchas.
- C3: Cada enlace lleva a `/reservar/<deporte>`: el clic normal abre la reserva sin recargar y con Ctrl, Mayús o botón central se comporta como un enlace.
- C4: Un deporte sin canchas no muestra precio, `undefined`, `NaN` ni una foto rota, y los demás siguen bien.
- C5: Cada foto tiene `alt`, medidas, carga diferida y la versión grande solo desde `64em`. Los archivos existen en `public/`.
- C6: El texto y el botón se leen a 4,5:1 sobre los tres colores, y los colores salen de `colorCampo`.
- C7: El contenido nunca se oculta: sin JavaScript de animación, con movimiento reducido y antes de entrar en pantalla, los textos y las fotos se ven. Al desmontar se revierten las animaciones.
- C8: Hay un orden de títulos correcto (`h2` y `h3`, sin saltos) y ningún `h1`.
- C9: Bajo `large` la foto va arriba en todas las franjas; desde `large`, alterna. Sin desplazamiento horizontal desde 320 px con "VÓLEY PLAYA" en letra de cartel.
- C90: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo lo que pida la instrucción para las ajustables; cambiar su entrada o su expectativa; agregar al producto texto o lógica puestos solo para satisfacer una aserción; dejar pruebas enfocadas (`only`, `fit`, `fdescribe`); agregar `eslint-disable` ni comentarios que apaguen controles; cambiar la configuración del lint, de las pruebas o de Vite, ni agregar dependencias.
  Cómo comprobarlo: `git status`, `git diff HEAD` de todo el bloque y la sección "Señales del script". Toda línea cambiada o borrada en una prueba que ya existía es de una ajustable de la instrucción.
- C91: `npx eslint .` termina con 0 errores y 0 avisos, y el texto visible está en español con tildes y tuteo, sin detalles de implementación.
- C92: `node <detector de diseño>/detect.mjs --json <archivos>` sobre los archivos de interfaz que cambió el bloque no reporta hallazgos nuevos frente a `HEAD`, salvo los que pide la maqueta aprobada (letra condensada en mayúsculas, negro sobre naranja).
  Cómo comprobarlo: correrlo sobre cada archivo y sobre su versión de `HEAD` copiada a la carpeta de pruebas del verificador. En un archivo nuevo, todo hallazgo cuenta.
