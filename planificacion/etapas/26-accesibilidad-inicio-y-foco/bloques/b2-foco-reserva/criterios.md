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
