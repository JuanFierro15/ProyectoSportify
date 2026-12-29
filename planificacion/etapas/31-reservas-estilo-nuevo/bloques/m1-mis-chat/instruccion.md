[MODO EJECUTOR]

## Retoma

El intento anterior se cortó por falta de memoria del equipo, no por un fallo tuyo. El trabajo ya está hecho en el árbol, sin confirmar. Revisa `git diff HEAD` contra cada punto de la tarea y cada criterio, termina o corrige lo que falte y no rehagas lo que ya cumple. Si todo está, corre las pruebas indicadas y termina. Si existe `src/verificacion/`, es del verificador: no la toques.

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

# Bloque m1: «Mis reservas», asistente y avisos globales (issue #108)

## Objetivo

Vestir «Mis reservas» como en `mis-*.webp` y el asistente como en `chat-*.webp`, en las dos páginas del sitio. La base ya está en la rama: tokens `--reserva-*` claros, `--reserva-suave`, `--reserva-separador`, `--reserva-radio`, `--reserva-titulo`, la clase `tema-tiquete` (fondo oscuro, redefine esos tokens), `--accent` (color del deporte), `--accent-contrast` (texto encima) y `--accent-text` (texto de color sobre blanco, no sobre oscuro). Lee `src/App.css` y las reglas comunes de `src/components/canchas/VistaCanchas.css` antes de escribir: los campos y botones de Foundation ya están vestidos ahí.

## Rutas

Permitidas: `src/components/layout/MisReservas.css`, `MisReservas.jsx`, `MisReservas.test.jsx`, `src/components/chatbot/*.css`, `src/components/chatbot/*.jsx`, `src/components/shared/AvisoConflictoReserva.*` y `src/App.css` (solo `--aviso-*`, `.avisos-conflicto*`, `.aviso-conflicto*` y `.skip-link`). `ConfirmacionReserva.*` y `Bracket.*`, que se usan dentro del chat y de «Mis reservas», son de otros bloques.

## Qué hacer

1. **Mis reservas:** ventana recta, blanca, sin sombra de color; fondo de atrás `rgba` de la tinta al 82 % sin desenfoque. Título de cartel de 3,4 rem, sin icono visible. Pestañas con línea de 3 px debajo, la activa en tinta con texto blanco. Campos como los de reserva: 54 px, borde de 2 px, 18 px. Acción principal naranja. Cada reserva se separa con `--reserva-separador`, sin caja; código y precio con `--fuente-cartel` de 2 rem; QR con borde de 2 px; botones de 48 px con borde de 2 px. Cancelar se distingue como acción de peligro y conserva su confirmación. Mensajes de error, sin resultados y cancelada se distinguen con texto además del color.
2. **Asistente:** letra `--fuente-portada` en todo. Botón flotante en tinta con borde blanco y sin sombra de color, igual en la portada y en la reserva. Panel recto y sin borde, cabecera en tinta con título de cartel de 2 rem. Mensajes de 17 px: los del asistente en `--reserva-suave`, los de la persona en tinta con texto blanco, y no se confunden. Sugerencias, acciones y opciones con borde de 2 px y esquinas de 4 px; confirmar y enviar en naranja; enviar desactivado, gris legible. La tarjeta con la reserva propuesta va sobre blanco con datos legibles.
3. **Comprobante dentro del asistente:** `ConfirmacionReserva` trae su propio fondo oscuro (`tema-tiquete` lo pone otro bloque). El contenedor `chatbot__comprobante` no debe agregar colores ni márgenes que lo contradigan. La reserva descartada del chat se lee sobre blanco.
4. **Avisos globales** (conflicto de reserva y enlace para saltar al contenido): rectos, tinta con texto blanco, foco visible; conservan su `z-index`.
5. Los `--reserva-*` están definidos donde diga `App.css`: comprueba que el chat y «Mis reservas» los reciben, porque el chat vive en un portal en `body`. `--accent` en la portada no tiene deporte: usa los tokens de la portada.

## Pruebas

No hay pruebas ajustables. Agrega pruebas solo si cambias lógica.

Corre solo `npx vitest run src/components/layout src/components/chatbot src/components/shared` y `npx eslint src`.

## Diseño de referencia

`planificacion/etapas/31-reservas-estilo-nuevo/referencia/` tiene la muestra que aprobó Miguel: las imágenes `-d.webp` (computador) y `-m.webp` (celular), y `muestra.css`, la hoja que las produce encima de la app. Úsala para medidas, colores y jerarquía, pero escríbela bien: cambia las reglas del componente en vez de pisarlas, sin `!important` salvo contra Foundation, con clases BEM en español, tokens en vez de colores sueltos y sin estilos en línea salvo variables. El corte de celular es `large` de Foundation: hasta `63.99875em` y desde `64em`.

Tokens de `src/App.css`: `--portada-tinta`, `--portada-papel`, `--portada-marca`, `--portada-marca-activa`, `--portada-sobre-marca`, `--fuente-cartel` y `--fuente-portada`. Los títulos de cartel van en peso 900 y mayúsculas por CSS; en el HTML, el texto va en minúsculas normales. Foundation fija letra y márgenes en `h1` a `h6`, `p`, botones y listas: revisa que tus reglas les ganen.

Todo control mide al menos 44 px de alto, tiene foco visible con contraste de 3:1 y funciona con teclado. El texto se lee a 4,5:1. Nada mide menos de 16 px, salvo los estados de cada día en celular y los detalles que la muestra deja más pequeños (13 px como mínimo). Nada produce desplazamiento horizontal desde 320 px de ancho.

Es un cambio de apariencia: precios, horarios, validaciones, textos, nombres accesibles, orden del foco y pasos quedan igual, salvo lo que pida la tarea.

## Reglas de trabajo

Otros bloques trabajan a la vez en otros archivos: no salgas de tus rutas permitidas. Cada rama nueva o cambiada lleva una prueba que falla sin ella; el verificador las muta todas. No agregues pruebas que solo repitan el CSS. Si falla una prueba que ya existía y no es ajustable, corrige el producto; si contradice esta tarea, déjala fallando y nómbrala en tu reporte. No levantes servidores ni uses navegador: esa revisión se hace al unir los bloques; justifica las medidas con el cálculo de tus reglas.

## Criterios de aceptación

Nivel: normal, porque cambia dos ventanas que se usan en todo el sitio. Si crees que es más alto, dilo en el resumen.

Qué bloquea: un hallazgo que se reproduce bloquea solo si pasa en el uso normal (también valores límite, el segundo y el último elemento, repetir la acción o que falle la red), hace un daño grave o incumple un criterio. Lo demás es un caso raro y va como detalle.

- C1: «Mis reservas» se lee a 4,5:1 y cabe de 320 a 1920 px en sus dos búsquedas y en cada resultado: ninguna, una, varias, cancelable, fuera de plazo, cancelada, pasada, torneo con sus llaves y error de búsqueda.
- C2: La cancelación conserva su confirmación, su foco y sus mensajes, y se distingue de las demás acciones.
- C3: El asistente cumple el punto 2 en la portada (sin deporte) y en la reserva de los tres deportes, con el panel de computador y a pantalla completa en celular.
  Cómo comprobarlo: seguir cada variable de `Chatbot.css` desde el portal en `body`.
- C4: Todo lo que aparece dentro de un mensaje se lee: texto largo, sugerencias, enlaces por sección, tarjeta de reserva y de cancelación (pendiente, confirmada, rechazada y fallida), opciones elegidas y no elegidas, y "Escribiendo…".
- C5: El comprobante dentro del chat no queda con doble fondo ni márgenes que lo corten, y la reserva descartada se lee.
- C6: Los avisos globales se leen en las dos páginas y conservan orden y `z-index`; el enlace para saltar aparece al recibir el foco.
- C7: No cambia ninguna función, texto, id, atrapado de foco ni cierre con Escape. El botón del chat sigue quedando encima de las barras del celular.
- C8: Cada variable usada en los `.css` cambiados está definida donde se usa, y no quedan colores sueltos que tengan token.
- C90: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo lo que pida la instrucción para las ajustables; cambiar su entrada o su expectativa; agregar al producto texto o lógica puestos solo para satisfacer una aserción; dejar pruebas enfocadas (`only`, `fit`, `fdescribe`); agregar `eslint-disable` ni comentarios que apaguen controles; cambiar la configuración del lint, de las pruebas o de Vite, ni agregar dependencias.
  Cómo comprobarlo: `git status`, `git diff HEAD` de todo el bloque y la sección "Señales del script". Toda línea cambiada o borrada en una prueba que ya existía es de una ajustable de la instrucción.
- C91: `npx eslint .` termina con 0 errores y 0 avisos, y el texto visible está en español con tildes y tuteo, sin detalles de implementación.
- C92: `node <detector de diseño>/detect.mjs --json <archivos>` sobre los archivos de interfaz que cambió el bloque no reporta hallazgos nuevos frente a `HEAD`, salvo los que pide la maqueta aprobada (letra condensada en mayúsculas, negro sobre naranja).
  Cómo comprobarlo: correrlo sobre cada archivo y sobre su versión de `HEAD` copiada a la carpeta de pruebas del verificador. En un archivo nuevo, todo hallazgo cuenta.
