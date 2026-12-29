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

# Bloque c1: carrusel, tarjeta, foto en grande y canchas elegidas (issue #108)

## Objetivo

Vestir la elección de cancha como en `cancha-d.webp`, `cancha-m.webp`, `voley-*.webp` y `cumple-*.webp`. La base ya está en la rama: tokens `--reserva-*` claros, `--reserva-suave`, `--reserva-separador`, `--reserva-radio`, `--reserva-titulo`, la clase `tema-tiquete` (fondo oscuro, redefine esos tokens), `--accent` (color del deporte), `--accent-contrast` (texto encima) y `--accent-text` (texto de color sobre blanco, no sobre oscuro). Lee `src/App.css` y las reglas comunes de `src/components/canchas/VistaCanchas.css` antes de escribir: los campos y botones de Foundation ya están vestidos ahí.

## Rutas

Permitidas: `src/components/canchas/VistaCanchas.css`, `src/components/canchas/VistaCanchas.test.jsx`, `src/components/reservas/TarjetaCanchaCarrusel.*`, `src/components/reservas/CanchasElegidas.*`, `src/components/reactbits/DepthCarousel.css` y `DepthCarousel.test.jsx`. `VistaCanchas.jsx` y `DepthCarousel.jsx` no se tocan. De `VistaCanchas.css` solo cambia lo del carrusel, la cuadrícula, el visor y el mensaje sin canchas: el encabezado, las pestañas y los controles comunes ya están terminados.

## Qué hacer

1. **Carrusel:** tarjetas con esquinas rectas y sin sombra ni brillo de color. El `radius` llega en línea desde `VistaCanchas.jsx`: contra ese valor sí vale `!important`. Flechas cuadradas de 52 px en tinta con icono blanco y esquinas de 4 px; puntos como rayas de 22 por 5 px (el activo, 34 px y tinta), sin caja alrededor, con zona de toque de 44 px de alto.
2. **Celular** (menos de `64em`): flechas y puntos en una fila debajo de la foto, flechas en los extremos; la tarjeta es más alta (ver `cancha-m.webp`) y se ven los bordes de las vecinas. Entre esa fila y lo que sigue queda espacio: nada se monta desde 320 px.
3. **Tarjeta:** deporte en una etiqueta recta con `--accent` y `--accent-contrast`; nombre con `--fuente-cartel` en mayúsculas, 3,4 rem (2,6 rem en celular), línea 0,9; precio de 1,25 rem y disponibilidad de 1,0625 rem. El texto se lee sobre cualquier foto: conserva un velo oscuro abajo. En celular se ocultan características y descripción. "Cancha elegida" va en blanco con texto tinta; "Agregar al evento", en `--portada-marca`; "Quitar del evento", en blanco con texto tinta; desactivado, gris legible con su motivo completo. El visto de la esquina mide 36 px, con `--accent`. Las tarjetas que no están al frente muestran solo el nombre, como hoy.
4. **Cuadrícula** (cuando el filtro deja pocas canchas) y mensaje sin canchas: mismos bordes, letra y colores sobre blanco; la elegida se distingue por algo más que el color.
5. **Visor de foto en grande:** panel recto; título de cartel; acción principal naranja; botones con borde de 2 px y esquinas de 4 px; foco visible sobre la foto y sobre el panel. No cambia cómo se abre, se cierra ni se amplía.
6. **Canchas elegidas:** separador `--reserva-separador` arriba, sin caja; título con `--reserva-titulo`; cada cancha en una ficha con `--accent` y `--accent-contrast`, con "Quitar" de 44 px de zona de toque; nota y "Agregar todas" de 17 px sobre blanco. Con muchas canchas, las fichas bajan de fila y un nombre largo no se sale.

## Pruebas

No hay pruebas ajustables. Agrega pruebas solo si cambias lógica en los `.jsx` permitidos.

Corre solo `npx vitest run src/components/canchas src/components/reactbits src/components/reservas/Torneo.test.jsx` y `npx eslint src`.

## Diseño de referencia

`planificacion/etapas/31-reservas-estilo-nuevo/referencia/` tiene la muestra que aprobó Miguel: las imágenes `-d.webp` (computador) y `-m.webp` (celular), y `muestra.css`, la hoja que las produce encima de la app. Úsala para medidas, colores y jerarquía, pero escríbela bien: cambia las reglas del componente en vez de pisarlas, sin `!important` salvo contra Foundation, con clases BEM en español, tokens en vez de colores sueltos y sin estilos en línea salvo variables. El corte de celular es `large` de Foundation: hasta `63.99875em` y desde `64em`.

Tokens de `src/App.css`: `--portada-tinta`, `--portada-papel`, `--portada-marca`, `--portada-marca-activa`, `--portada-sobre-marca`, `--fuente-cartel` y `--fuente-portada`. Los títulos de cartel van en peso 900 y mayúsculas por CSS; en el HTML, el texto va en minúsculas normales. Foundation fija letra y márgenes en `h1` a `h6`, `p`, botones y listas: revisa que tus reglas les ganen.

Todo control mide al menos 44 px de alto, tiene foco visible con contraste de 3:1 y funciona con teclado. El texto se lee a 4,5:1. Nada mide menos de 16 px, salvo los estados de cada día en celular y los detalles que la muestra deja más pequeños (13 px como mínimo). Nada produce desplazamiento horizontal desde 320 px de ancho.

Es un cambio de apariencia: precios, horarios, validaciones, textos, nombres accesibles, orden del foco y pasos quedan igual, salvo lo que pida la tarea.

## Reglas de trabajo

Otros bloques trabajan a la vez en otros archivos: no salgas de tus rutas permitidas. Cada rama nueva o cambiada lleva una prueba que falla sin ella; el verificador las muta todas. No agregues pruebas que solo repitan el CSS. Si falla una prueba que ya existía y no es ajustable, corrige el producto; si contradice esta tarea, déjala fallando y nómbrala en tu reporte. No levantes servidores ni uses navegador: esa revisión se hace al unir los bloques; justifica las medidas con el cálculo de tus reglas.

## Criterios de aceptación

Nivel: normal, porque cambia controles que se usan en toda reserva. Si crees que es más alto, dilo en el resumen.

Qué bloquea: un hallazgo que se reproduce bloquea solo si pasa en el uso normal (también valores límite, el segundo y el último elemento, repetir la acción o que falle la red), hace un daño grave o incumple un criterio. Lo demás es un caso raro y va como detalle.

- C1: Flechas, puntos y tarjetas cumplen los puntos 1 y 2 de 320 a 1920 px. En celular, la fila de controles no tapa la tarjeta ni se monta con lo que sigue.
  Cómo comprobarlo: calcular con las reglas el alto del carrusel, de la tarjeta y de la fila de controles a 320, 375, 390, 768 y 1023 px.
- C2: La tarjeta se lee sobre fotos claras y oscuras, con el nombre más largo ("Vóley playa 3"), en sus estados: elegida, para agregar, agregada, desactivada con motivo largo y sin horarios libres.
  No debe: cortar el motivo ni sacar el botón de la tarjeta a 320 px.
- C3: Características y descripción se ocultan en celular y siguen en computador en los deportes que las muestran.
- C4: La cuadrícula, el mensaje sin canchas y el visor se leen a 4,5:1; la cancha elegida se distingue sin depender del color; el foco se ve en todos sus controles.
- C5: Las canchas elegidas cumplen el punto 6 con 1 y con 9 canchas, y en los tres deportes.
- C6: Ningún cambio en cómo se elige, agrega, quita, amplía o recorre una cancha, con ratón, teclado o deslizando. Con movimiento reducido todo sigue como antes.
- C7: Cada variable usada en los `.css` cambiados está definida donde se usa, y no quedan colores sueltos que tengan token.
- C90: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo lo que pida la instrucción para las ajustables; cambiar su entrada o su expectativa; agregar al producto texto o lógica puestos solo para satisfacer una aserción; dejar pruebas enfocadas (`only`, `fit`, `fdescribe`); agregar `eslint-disable` ni comentarios que apaguen controles; cambiar la configuración del lint, de las pruebas o de Vite, ni agregar dependencias.
  Cómo comprobarlo: `git status`, `git diff HEAD` de todo el bloque y la sección "Señales del script". Toda línea cambiada o borrada en una prueba que ya existía es de una ajustable de la instrucción.
- C91: `npx eslint .` termina con 0 errores y 0 avisos, y el texto visible está en español con tildes y tuteo, sin detalles de implementación.
- C92: `node <detector de diseño>/detect.mjs --json <archivos>` sobre los archivos de interfaz que cambió el bloque no reporta hallazgos nuevos frente a `HEAD`, salvo los que pide la maqueta aprobada (letra condensada en mayúsculas, negro sobre naranja).
  Cómo comprobarlo: correrlo sobre cada archivo y sobre su versión de `HEAD` copiada a la carpeta de pruebas del verificador. En un archivo nuevo, todo hallazgo cuenta.
