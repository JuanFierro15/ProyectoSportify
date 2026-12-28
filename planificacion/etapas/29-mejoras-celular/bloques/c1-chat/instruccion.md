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

## Criterios de aceptación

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
