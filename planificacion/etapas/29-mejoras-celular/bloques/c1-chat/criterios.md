Nivel: normal, porque cambia la interfaz sin tocar datos guardados, contratos ni despliegue. Si crees que es más alto, dilo en el resumen.

Qué bloquea: lo que pasa en el uso normal (también valores límite, repetir la acción, el primer y el último elemento), un daño grave o un criterio sin cumplir. Un caso raro es un detalle y no bloquea.

- C1: Con el comprobante abierto, al llegar el choque desaparecen el código QR y "Reserva confirmada", y se ve que la reserva no pudo completarse. El foco queda en ese panel, y al volver al chat pasa al campo de texto.
- C2: Con el comprobante cerrado, el mensaje del historial cambia su texto y ya no ofrece "Ver comprobante". La tarjeta del mismo intento dice "No se pudo reservar".
- C3: La marca sobrevive a cerrar el aviso global y a recargar la pestaña (sesión guardada).
- C4: Con dos reservas hechas desde el chat, solo cambia la que chocó. Un aviso sin `codigo`, o de una reserva que no se hizo en el chat, no cambia nada. Recibir el mismo aviso otra vez no repite cambios ni entra en un bucle de renders.
- C5: Lo que se envía al asistente después del choque no afirma que esa reserva está confirmada.
- C6: Una reserva normal del chat se comporta igual que en `HEAD`: comprobante, QR, "Ver comprobante" y cancelación.
- C7: En pantallas de hasta 39,9375em, Tab desde el último control va al primero y Mayús+Tab desde el primero al último, con mensajes, sugerencias, botón de enviar deshabilitado, comprobante o panel de descarte a la vista; el diálogo tiene `aria-modal="true"`. En pantallas mayores, Tab no se intercepta y no hay `aria-modal`.
- C8: El texto de ejemplo del campo del chat tiene un contraste de al menos 4,5:1 (calcúlalo con los colores reales).
- C9: `npx vitest run src/components/chatbot src/lib/chat.test.js src/App.test.jsx` pasa y `npx eslint src` termina sin errores ni avisos.
- C10: `docs/agentes/chatbot.md` describe el comportamiento nuevo sin contradecir el código. Los textos visibles usan tuteo, tildes y ningún detalle de implementación.
- C99: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, ni cambiar su entrada o su expectativa; dejar pruebas enfocadas; agregar `eslint-disable`; cambiar configuración o dependencias; agregar al producto lógica puesta solo para una prueba.
  Cómo comprobarlo: `git status`, `git diff HEAD` y la sección "Señales del script" de `verificacion.md`.
