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

# Bloque v1: «Tu reserva», confirmación y reserva descartada (issue #108)

## Objetivo

Vestir el tiquete y la confirmación como en `cancha-d.webp` (columna derecha), `cancha-m.webp` y `confirma-*.webp`. La base ya está en la rama: tokens `--reserva-*` claros, `--reserva-suave`, `--reserva-separador`, `--reserva-radio`, `--reserva-titulo`, la clase `tema-tiquete` (fondo oscuro, redefine esos tokens), `--accent` (color del deporte), `--accent-contrast` (texto encima) y `--accent-text` (texto de color sobre blanco, no sobre oscuro). Lee `src/App.css` y las reglas comunes de `src/components/canchas/VistaCanchas.css` antes de escribir: los campos y botones de Foundation ya están vestidos ahí.

## Rutas

Permitidas: `src/components/reservas/VoucherReserva.*`, `src/components/reservas/ConfirmacionReserva.*` y `src/components/canchas/VistaCanchas.jsx` (solo el bloque de la confirmación y de la reserva descartada). `VistaCanchas.css` y `Chatbot.*` son de otros bloques.

## Qué hacer

1. **Tiquete:** `tema-tiquete` en la raíz; recto y sin sombra. El tipo de reserva va encima del título, en una etiqueta recta con `--accent` y `--accent-contrast` (con `column-reverse` el orden de lectura no cambia). Título con `--fuente-cartel` de 3 rem y línea 0,9; filas de 17 px; total de 3,6 rem con `--fuente-cartel`, que cabe con siete cifras en la columna más angosta. Agua y descuentos en `--tiquete-destacado`. Las muescas quedan del color de la página. "Confirmar reserva": naranja, 58 px y 20 px de letra; desactivado, gris con texto a 4,5:1 y el motivo debajo. "Limpiar selección": borde blanco de 2 px, 50 px. Sigue fijo al desplazarse en computador, como hoy.
2. **Confirmación:** `tema-tiquete` en la raíz de `ConfirmacionReserva`, porque también se usa dentro del chat, donde nadie más lo pone. Título de cartel `clamp(3.4rem, 7vw, 5rem)`; código en un bloque recto con `--accent`, de 3,4 rem, con "Copiar código" a su lado (debajo si no cabe); QR sobre blanco y recto; resumen y condiciones separados por `--reserva-separador`; total de 3 rem; "Listo" naranja y "Descargar QR" con borde blanco, de 56 px.
3. **Dos columnas** desde `64em` en cancha y cumpleaños: a la izquierda visto, título, código, QR y aviso; a la derecha resumen, condiciones y acciones, ocupando todo el ancho de 1240 px. Agrupa en dos contenedores para que una columna no estire los espacios de la otra; el orden de lectura no cambia. En torneo va una sola columna, con las llaves a todo el ancho. Dentro del chat (panel angosto) siempre va una columna, sin importar el ancho de la ventana.
4. **Reserva descartada:** `tema-tiquete`, título de cartel, texto de 18 px y botón naranja.
5. **Contenedor** `vista-canchas__confirmacion`: recto, sin sombra ni fondo repetido; 48 px de aire en computador y 20 px en celular.

## Pruebas

No hay pruebas ajustables. Agrega una que compruebe que `tema-tiquete` está en la raíz de la confirmación y del tiquete, y otra de que en torneo no se arman dos columnas, si eso depende de una rama nueva.

Corre solo `npx vitest run src/components/reservas/ConfirmacionReserva.test.jsx src/components/reservas/Torneo.test.jsx src/components/canchas src/components/chatbot` y `npx eslint src`.

## Diseño de referencia

`planificacion/etapas/31-reservas-estilo-nuevo/referencia/` tiene la muestra que aprobó Miguel: las imágenes `-d.webp` (computador) y `-m.webp` (celular), y `muestra.css`, la hoja que las produce encima de la app. Úsala para medidas, colores y jerarquía, pero escríbela bien: cambia las reglas del componente en vez de pisarlas, sin `!important` salvo contra Foundation, con clases BEM en español, tokens en vez de colores sueltos y sin estilos en línea salvo variables. El corte de celular es `large` de Foundation: hasta `63.99875em` y desde `64em`.

Tokens de `src/App.css`: `--portada-tinta`, `--portada-papel`, `--portada-marca`, `--portada-marca-activa`, `--portada-sobre-marca`, `--fuente-cartel` y `--fuente-portada`. Los títulos de cartel van en peso 900 y mayúsculas por CSS; en el HTML, el texto va en minúsculas normales. Foundation fija letra y márgenes en `h1` a `h6`, `p`, botones y listas: revisa que tus reglas les ganen.

Todo control mide al menos 44 px de alto, tiene foco visible con contraste de 3:1 y funciona con teclado. El texto se lee a 4,5:1. Nada mide menos de 16 px, salvo los estados de cada día en celular y los detalles que la muestra deja más pequeños (13 px como mínimo). Nada produce desplazamiento horizontal desde 320 px de ancho.

Es un cambio de apariencia: precios, horarios, validaciones, textos, nombres accesibles, orden del foco y pasos quedan igual, salvo lo que pida la tarea.

## Reglas de trabajo

Otros bloques trabajan a la vez en otros archivos: no salgas de tus rutas permitidas. Cada rama nueva o cambiada lleva una prueba que falla sin ella; el verificador las muta todas. No agregues pruebas que solo repitan el CSS. Si falla una prueba que ya existía y no es ajustable, corrige el producto; si contradice esta tarea, déjala fallando y nómbrala en tu reporte. No levantes servidores ni uses navegador: esa revisión se hace al unir los bloques; justifica las medidas con el cálculo de tus reglas.

## Criterios de aceptación

Nivel: normal, porque cambia el resumen de precios y la confirmación. Si crees que es más alto, dilo en el resumen.

Qué bloquea: un hallazgo que se reproduce bloquea solo si pasa en el uso normal (también valores límite, el segundo y el último elemento, repetir la acción o que falle la red), hace un daño grave o incumple un criterio. Lo demás es un caso raro y va como detalle.

- C1: El tiquete se lee a 4,5:1 en todos sus estados: vacío, con una cancha, con varias, con descuento, con agua, torneo con todas las fases, cumpleaños con invitados, bloqueado y listo para confirmar, en los tres deportes.
- C2: El total y los nombres largos no se cortan ni se salen de la columna más angosta de computador ni a 320 px.
  Cómo comprobarlo: calcular el ancho de la columna a 1024 px y a 320 px, y el del texto "$ 1.234.000" a 3,6 rem (0,42 em por carácter).
- C3: La confirmación va en dos columnas desde `64em` en cancha y cumpleaños, y en una en torneo, en celular y dentro del chat.
  Cómo comprobarlo: revisar las reglas para `ConfirmacionReserva` fuera de `.vista-canchas`, con la ventana de 1920 px.
- C4: Dentro del chat, la confirmación se lee entera: no depende de ninguna regla ni variable de `.vista-canchas`.
- C5: Copiar código, descargar QR y Listo funcionan igual; el foco va al título al confirmar; el orden de lectura y de foco no cambia; los mensajes "¡Copiado!" y "No se pudo copiar" caben y se anuncian.
- C6: Las llaves dentro de la confirmación se ven a todo el ancho y se desplazan dentro de su caja en celular.
- C7: La reserva descartada se lee, recibe el foco y su botón lleva a elegir otro horario.
- C8: Cada variable usada en los `.css` cambiados está definida donde se usa, y no quedan colores sueltos que tengan token. `--accent-text` no se usa sobre fondo oscuro.
- C90: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo lo que pida la instrucción para las ajustables; cambiar su entrada o su expectativa; agregar al producto texto o lógica puestos solo para satisfacer una aserción; dejar pruebas enfocadas (`only`, `fit`, `fdescribe`); agregar `eslint-disable` ni comentarios que apaguen controles; cambiar la configuración del lint, de las pruebas o de Vite, ni agregar dependencias.
  Cómo comprobarlo: `git status`, `git diff HEAD` de todo el bloque y la sección "Señales del script". Toda línea cambiada o borrada en una prueba que ya existía es de una ajustable de la instrucción.
- C91: `npx eslint .` termina con 0 errores y 0 avisos, y el texto visible está en español con tildes y tuteo, sin detalles de implementación.
- C92: `node <detector de diseño>/detect.mjs --json <archivos>` sobre los archivos de interfaz que cambió el bloque no reporta hallazgos nuevos frente a `HEAD`, salvo los que pide la maqueta aprobada (letra condensada en mayúsculas, negro sobre naranja).
  Cómo comprobarlo: correrlo sobre cada archivo y sobre su versión de `HEAD` copiada a la carpeta de pruebas del verificador. En un archivo nuevo, todo hallazgo cuenta.
