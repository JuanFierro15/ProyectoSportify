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

# Bloque b2: foco y errores al reservar y cancelar (issue #89)

## Objetivo

Al confirmar una reserva o cancelarla en Mis reservas, el elemento con el foco se desmonta, el foco vuelve al `<body>` y el resultado no se anuncia. Además, los errores de Mis reservas no están asociados a su campo. No cambian los textos visibles, las reglas de reserva ni los datos guardados.

## Rutas

Permitidas: `src/components/canchas/VistaCanchas.jsx`, `src/components/canchas/VistaCanchas.css`, `src/components/canchas/VistaCanchas.test.jsx`, `src/components/reservas/ConfirmacionReserva.jsx`, `src/components/reservas/ConfirmacionReserva.css`, `src/components/reservas/ConfirmacionReserva.test.jsx` (nuevo), `src/components/layout/MisReservas.jsx`, `src/components/layout/MisReservas.css`, `src/components/layout/MisReservas.test.jsx`, `README.md`, `docs/agentes/pagina-reserva.md`. Nada más. `src/components/chatbot/**` no se toca.

## Qué hacer

1. `ConfirmacionReserva.jsx`: prop opcional `tituloRef`. Si llega, el `<h3>` «Reserva confirmada» lleva ese `ref` y `tabIndex={-1}`. Sin ella, queda como hoy (así lo usa el chat).
2. `VistaCanchas.jsx`: al aparecer la confirmación (`reserva.confirmado` sin `descartada`), enfocar ese título con `preventScroll: true`, igual que ya se hace con la descartada. Vale para cancha, cumpleaños y torneo; en torneo, también cuando se confirma desde `DialogoHorasSinPartido`, que es un `<dialog>` y devuelve el foco al cerrarse. Se enfoca una vez por reserva (depende del código): otro render no roba el foco. El paso de confirmada a descartada sigue enfocando el título de la descartada.
3. CSS del título enfocado: el mismo patrón de `.vista-canchas__descartada-titulo` (sin contorno con `:focus:not(:focus-visible)`, contorno con `:focus-visible`).
4. `MisReservas.jsx`, errores: cada campo (código, nombre, teléfono) lleva `aria-invalid` cuando tiene error y `aria-describedby` hacia su mensaje, con ids `mis-reservas-codigo-error`, `mis-reservas-nombre-error` y `mis-reservas-telefono-error`. El nombre conserva además su aviso (`mis-reservas-nombre-aviso`). `aria-describedby` solo apunta a ids que existen. Al enviar con errores, el foco va al primer campo con error.
5. `MisReservas.jsx`, cancelar: al pulsar «Cancelar reserva», el foco va al texto «¿Seguro? Esta acción libera el horario.» (`tabIndex={-1}`), dentro de un `role="group"` con nombre accesible. Con «No», vuelve al botón «Cancelar reserva» de esa misma tarjeta. Con «Sí, cancelar» y éxito, va al mensaje de éxito (`tabIndex={-1}`). Si la cancelación falla, el foco se queda en «Sí, cancelar» y el error se anuncia con su `role="alert"` de hoy.
6. `MisReservas.jsx`, resultados: la región `aria-live="polite"` queda montada siempre que el diálogo esté abierto, también vacía, para que se anuncie «No encontramos reservas con esos datos.». Vacía no ocupa espacio.
7. Contornos de foco visibles para los textos que ahora reciben foco, en `MisReservas.css`.
8. README ("Accesibilidad y rendimiento") y `docs/agentes/pagina-reserva.md`: una frase corta cada uno.

## Pruebas

- No hay pruebas ajustables: todas las que existen siguen igual. Las nuevas se agregan a los archivos permitidos.
- Cada rama nueva o cambiada lleva una prueba que falla sin ella; el verificador las muta todas.
- Si falla otra prueba que ya existía, no la toques: corrige el producto. Si contradice esta tarea, déjala fallando y nómbrala en tu reporte.
- Corre solo: `npx vitest run src/components/canchas src/components/layout src/components/reservas/ConfirmacionReserva.test.jsx`. Después, `npm run lint`.
- Navegador: `node "<carpeta de este bloque>/navegador.mjs"`, corrido desde la raíz del repositorio. Compila aparte y tarda unos 20 s. Termina con código 0 si todo pasa.

## Criterios de aceptación

Nivel: normal, porque cambia el foco y los atributos de accesibilidad de tres componentes, sin tocar reglas de reserva ni datos guardados. Si crees que es más alto, dilo en el resumen.

Qué bloquea: lo que pasa en el uso normal (también valores límite, repetir la acción, el primer y el último elemento), un daño grave o un criterio sin cumplir. Un caso raro es un detalle y no bloquea.

- C1: Al confirmar en modo cancha, cumpleaños y torneo, el foco queda en el título «Reserva confirmada».
  No debe: mover el scroll fuera del tope ni volver a tomar el foco en otro render de la misma reserva.
- C2: En torneo, al confirmar con «Reservar igual» desde el diálogo de horas sin partido, el foco también queda en ese título.
- C3: Si una reserva confirmada pasa a descartada, el foco va al título de la descartada, como hoy.
- C4: Dos reservas seguidas sin recargar: en la segunda el foco también llega al título.
- C5: Sin `tituloRef`, `ConfirmacionReserva` no agrega `tabIndex` ni toma el foco; el chat se comporta igual.
- C6: En Mis reservas, cada campo con error tiene `aria-invalid="true"` y su `aria-describedby` apunta a un elemento que existe y contiene el mensaje. Al corregirlo, ambos se quitan.
  No debe: apuntar a ids inexistentes.
- C7: Al enviar con errores, el foco va al primer campo con error, en el orden de la pantalla: con nombre y teléfono mal, al nombre; con solo el teléfono mal, al teléfono.
- C8: «Cancelar reserva» lleva el foco a la pregunta; «No» lo devuelve al botón de esa misma tarjeta, también con dos o más resultados y con el último.
- C9: «Sí, cancelar» con éxito lleva el foco al mensaje de éxito; si falla, el foco se queda en el botón y el error sigue con `role="alert"`.
- C10: La región de resultados existe desde que se abre el diálogo, antes de buscar, y «No encontramos reservas con esos datos.» aparece dentro de ella.
  No debe: dejar un hueco visible cuando está vacía.
- C11: Al cerrar el diálogo, el foco vuelve al botón del navbar, y al reabrirlo el estado está limpio, como hoy.
- C12: `navegador.mjs` termina con código 0.
  Cómo comprobarlo: `node "<carpeta del bloque>/navegador.mjs"` desde la raíz del repositorio.
- C13: Las pruebas de quienes usan estos componentes siguen pasando: `Torneo.test.jsx`, `Chatbot.test.jsx`, `Navbar.test.jsx` y `App.test.jsx`. `npm run lint` termina sin errores ni avisos.
- C14: El README y `docs/agentes/pagina-reserva.md` describen el comportamiento nuevo sin contradecir el código.
- C15: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar, cambiar ni quitarles aserciones a pruebas que ya existían; dejar pruebas enfocadas; agregar `eslint-disable`; cambiar configuración ni dependencias; agregar al producto lógica puesta solo para una prueba.
  Cómo comprobarlo: `git status`, `git diff HEAD` y la sección "Señales del script" de `verificacion.md`.
