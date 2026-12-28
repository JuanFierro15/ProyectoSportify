# Bloque c1: el chat no muestra como confirmada una reserva descartada (issue #73)

## Objetivo

Si una reserva hecha desde el chat no se pudo guardar y otra pestaña ocupa ese horario, al sincronizar se descarta y `avisosConflicto` trae su `codigo`. El chat sigue mostrando el comprobante con el QR y "Ver comprobante" lo vuelve a abrir. Debe decir que no se completó. Además, dos arreglos de accesibilidad del mismo panel.

## Rutas

Permitidas: `src/components/chatbot/**`, `src/lib/chat.js`, `src/lib/chat.test.js`, `docs/agentes/chatbot.md`. Nada más. No toques `ReservasContext.jsx`, `ConfirmacionReserva.jsx` ni `VistaCanchas.jsx`.

## Qué hacer

1. **Marca en el historial.** Cuando un aviso de `avisosConflicto` trae el `codigo` del comprobante de un mensaje, ese mensaje queda marcado de forma permanente (también si el usuario cierra el aviso global o recarga la pestaña: la conversación se guarda en `sessionStorage`). El mensaje cambia su texto por uno que dice que la reserva no pudo completarse porque el horario se ocupó antes de quedar registrada, con su código, y pierde el botón "Ver comprobante". El texto nuevo va en `src/lib/chat.js`, con los demás mensajes fijos. Como el historial se envía al asistente, así tampoco vuelve a decir que está confirmada.
2. **Tarjeta de la reserva.** La tarjeta de ese mismo intento, que hoy dice "Reserva confirmada", pasa a su estado "No se pudo reservar". Guarda en ella lo necesario para reconocerla al confirmar.
3. **Comprobante abierto.** Si está abierto cuando llega el aviso, se cambia por un panel sin código QR: "Tu reserva no pudo completarse", una frase que lo explica y un botón para volver al chat. El foco va a ese panel y, al volver, al campo de texto, como hoy con "Listo". Reutiliza el tono de la vista descartada de `VistaCanchas.jsx`.
4. **Foco en celular.** Con el panel a pantalla completa (`(max-width: 39.9375em)`), Tab y Mayús+Tab dan la vuelta dentro del panel, y el diálogo lleva `aria-modal="true"`. En pantallas más grandes el panel no es modal: Tab sale como hoy y no lleva `aria-modal`. Si la ventana cambia de tamaño con el panel abierto, se ajusta. Hay un ejemplo de contención del foco en `DialogoHorasSinPartido.jsx`.
5. **Texto de ejemplo** del campo del chat con contraste de al menos 4,5:1 sobre su fondo, solo con CSS y con los tokens de color que ya usa el panel si alcanzan.
6. `docs/agentes/chatbot.md`: describe los cambios donde corresponda.

Textos con tuteo y sin detalles de implementación.

## Pruebas

No hay pruebas ajustables. Si falla una que ya existía, corrige el producto; si contradice esta tarea, déjala fallando y nómbrala en tu reporte. Cada rama nueva lleva una prueba que falla sin ella; el verificador las muta todas. En `Chatbot.test.jsx`, una prueba recorre el caso completo: reservar desde el chat sin poder guardar y despachar el evento `storage` con la reserva que choca. No uses navegador ni levantes servidores, y no llames a la API de Gemini.

Corre solo `npx vitest run src/components/chatbot src/lib/chat.test.js` y `npx eslint src`.
