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

# Bloque r1: total y Confirmar a la vista en la reserva en celular (issue #98)

## Objetivo

En celular, el total y "Confirmar reserva" quedan casi una pantalla más abajo de las horas. Una barra fija abajo los muestra en cuanto hay horas elegidas. Además, textos y botones pequeños de esa página.

## Rutas

Permitidas: `src/components/reservas/BarraConfirmar.jsx` (nuevo), `src/components/reservas/BarraConfirmar.css` (nuevo), `src/components/reservas/BarraConfirmar.test.jsx` (nuevo), `src/components/reservas/VoucherReserva.jsx`, `src/components/reservas/VoucherReserva.css`, `src/components/reservas/ConfirmacionReserva.jsx`, `src/components/reservas/CanchasElegidas.jsx`, `src/components/reservas/FormularioReserva.jsx`, `src/components/reservas/TarjetaCanchaCarrusel.jsx`, `src/components/reservas/TarjetaCanchaCarrusel.css`, `src/components/canchas/VistaCanchas.jsx`, `src/components/canchas/VistaCanchas.css`, `src/components/canchas/VistaCanchas.test.jsx`, `src/components/shared/SelectorDia.jsx`, `src/components/shared/SelectorDia.css`, `src/components/shared/SelectorDia.test.jsx`, `docs/agentes/pagina-reserva.md`. Nada más. No toques `useReserva.js`.

## Qué hacer

1. **`BarraConfirmar`**, en los modos cancha y cumpleaños (el torneo en celular ya tiene su asistente con barra; en torneo no se muestra). Solo por debajo de `64em`, donde el resumen va debajo del formulario:
   - Aparece cuando hay horas elegidas y un total, y desaparece mientras el resumen ("Tu reserva") está a la vista (`IntersectionObserver`), al confirmar y al limpiar la selección. Si no existe `IntersectionObserver`, se muestra igual.
   - Contenido: el total con `formatoPrecio`, las horas en corto (por ejemplo, "14:00 a 16:00") y un botón de al menos 44 px.
   - Si `puedeConfirmar`, el botón dice "Confirmar" y llama a `reserva.confirmar`. Si no, muestra `motivoBloqueo` y el botón dice "Continuar": lleva el foco al primer campo de "Tus datos" que falte o tenga error y, si no hay ninguno, desplaza hasta el resumen. Con movimiento reducido, sin desplazamiento suave.
   - Usa la misma convención de `AsistenteTorneo.jsx`: publica su alto en `--alto-barra-inferior` (así el botón del chat sube solo), lo quita al desaparecer, y usa `--z-barra-asistente`. La página deja espacio al final para que la barra no tape contenido. Respeta `env(safe-area-inset-bottom)`.
   - Es una región con nombre accesible. El nombre del botón se distingue del "Confirmar reserva" del resumen, y la aparición de la barra no mueve el foco.
   - En pruebas, `matchMedia` responde `matches: false`: la barra no se monta, así que las pruebas actuales no deberían verla.
2. **`SelectorDia`:** con una sola hora dice "1 libre" (también en el `aria-label`). En celular, "N libres" se ve a 11 px como mínimo y completo, aunque ocupe dos líneas; "completo" y "bloqueado", a 10 px como mínimo y sin recortarse, desde 360 px de ancho de ventana. Las siete casillas siguen con la misma altura entre sí.
3. **"Agregar al evento"** y "Quitar del evento" en la tarjeta del carrusel: al menos 44 px de alto, sin que la tarjeta recorte su contenido.
4. **Encabezados en orden:** bajo el `h1`, los títulos de la tarjeta de cancha, del resumen, de las canchas elegidas, del visor y de la confirmación pasan de `h3` a `h2`, y los que cuelgan de ellos bajan un solo nivel. Conservan su aspecto exacto: si alguna regla (también de Foundation) depende de la etiqueta, fija en la clase el tamaño, la fuente y los márgenes de hoy. No toques los de `torneo/`.
5. **Subtítulo:** "Elige la cancha, el día…" no se muestra cuando la reserva ya está confirmada o descartada.
6. `docs/agentes/pagina-reserva.md`: describe la barra y lo que cambie. No toques la viñeta larga de `DeporteHero` ni lo que describe el menú, que otra persona edita a la vez.

## Pruebas

No hay pruebas ajustables. Si falla una que ya existía, corrige el producto; si contradice esta tarea, déjala fallando y nómbrala en tu reporte. Cada rama nueva lleva una prueba que falla sin ella; el verificador las muta todas. No uses navegador ni levantes servidores: esa comprobación la hace otra persona al final.

Corre solo `npx vitest run src/components/reservas src/components/canchas src/components/shared` y `npx eslint src`.

## Criterios de aceptación

Nivel: normal, porque cambia la interfaz sin tocar datos guardados, contratos ni despliegue. Si crees que es más alto, dilo en el resumen.

Qué bloquea: lo que pasa en el uso normal (también valores límite, repetir la acción, el primer y el último elemento), un daño grave o un criterio sin cumplir. Un caso raro es un detalle y no bloquea.

Las medidas en píxeles se comprueban por lectura y cálculo de las reglas CSS; la comprobación en navegador la hace otra persona al final. No levantes navegadores ni servidores.

- C1: Por debajo de `64em`, en modo cancha y en cumpleaños, la barra aparece al elegir la primera hora, con el total y el horario correctos para 1, 2 y 3 horas (descuento incluido), y se actualiza al cambiar la selección. Sin horas no está. Desde `64em` y en torneo no se monta.
- C2: Se oculta mientras el resumen está a la vista y vuelve al salir de él. Desaparece al confirmar y al limpiar.
- C3: Con todo listo, "Confirmar" crea la misma reserva que el botón del resumen, una sola vez aunque se toque dos veces seguidas.
- C4: Si falta un dato, muestra el motivo y "Continuar" lleva el foco al primer campo que falta o tiene error (nombre vacío, nombre inválido, teléfono inválido, invitados en cumpleaños). No confirma nada.
- C5: Publica `--alto-barra-inferior` mientras está y lo quita al ocultarse y al desmontar. No debe: borrar el valor que puso `AsistenteTorneo` al cambiar de modo.
- C6: La barra es una región con nombre, no roba el foco al aparecer y no tapa el final de la página.
- C7: "1 libre", "2 libres", "completo" y "bloqueado" salen bien en texto y en `aria-label`. La letra calculada cumple los mínimos pedidos desde 360 px de ancho sin recortarse.
- C8: Los botones del evento de la tarjeta miden al menos 44 px de alto.
- C9: En la página de reserva, en el visor y en la confirmación, los encabezados no saltan de nivel, y sus reglas de tamaño, fuente y margen dan el mismo resultado que en `HEAD`. En el chat, que reutiliza la confirmación, tampoco saltan.
- C10: El subtítulo no aparece con la reserva confirmada ni descartada, y vuelve al empezar otra.
- C11: `npx vitest run src/components/reservas src/components/canchas src/components/shared src/components/chatbot src/App.test.jsx` pasa y `npx eslint src` termina sin errores ni avisos.
- C12: `docs/agentes/pagina-reserva.md` describe la barra sin contradecir el código. Textos visibles con tuteo, tildes y sin detalles de implementación. Colores desde los tokens que ya existen.
- C99: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, ni cambiar su entrada o su expectativa; dejar pruebas enfocadas; agregar `eslint-disable`; cambiar configuración o dependencias; agregar al producto lógica puesta solo para una prueba.
  Cómo comprobarlo: `git status`, `git diff HEAD` y la sección "Señales del script" de `verificacion.md`.
