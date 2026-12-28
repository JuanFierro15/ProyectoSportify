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

# Bloque h2: que el dedo no deje la página entre dos heros (issue #94)

## Objetivo

Entre el final de un hero (`st.end`) y el principio del siguiente (`st.start`), o entre el último y `#eventos`, hay un tramo del alto de la pantalla donde se ven dos secciones a medias. Con el dedo, la página puede quedarse ahí. Al soltar, o cuando la inercia entra a ese tramo, debe deslizarse de inmediato hacia donde iba. Dentro de un hero el scroll con el dedo sigue libre, y con rueda, trackpad y teclado nada cambia.

El comportamiento ya se probó con un prototipo que la persona encargada aprobó en su celular: `prototipo.patch`, en la carpeta de este bloque. Conserva sus tiempos y su sensación (0,65 s, `power2.out`, arranque inmediato). Úsalo como base, con las correcciones de abajo.

## Rutas

Permitidas: `src/lib/modoHero.js`, `src/lib/modoHero.test.js`, `src/components/hero/controladorSnapHero.js`, `src/components/hero/controladorSnapHero.test.js`, `src/components/hero/DeporteHero.jsx`, `src/components/hero/DeporteHero.css`, `src/components/hero/DeporteHero.test.jsx`, `docs/agentes/pagina-reserva.md`, `README.md`. Nada más.

## Qué hacer

1. `modoHero.js`: `indiceEnHueco(y, tramos, limiteZona)`, como en el prototipo.
2. `controladorSnapHero.js`: `touchend` y `touchcancel` (pasivos), el sentido del gesto con holgura de 10 px, la salida del hueco al soltar, durante la inercia y, como respaldo, en `scrollEnd`. Hacia abajo va al reposo del siguiente hero, o a `#eventos` en el último; hacia arriba, al final del hero de arriba.
3. Correcciones sobre el prototipo:
   - **Freno de la inercia:** el prototipo escribe `document.documentElement.style.overflow`, que también guardan y restauran `MisReservas.jsx` y `VistaCanchas.jsx`. Si uno de esos diálogos se abre en esos dos cuadros, guarda `hidden` y deja la página bloqueada al cerrarse. Usa una clase en `<html>` (`frena-inercia`, con `overflow: hidden` en `DeporteHero.css`), nunca el estilo en línea. Se pone solo si el gesto movió la página, no en un toque quieto, y se quita a los dos cuadros y también al desregistrar el último hero.
   - **Ticker:** no registres otra función en `gsap.ticker`: llama a la vigilancia del toque desde `alTick`.
   - **Estado:** `reiniciarEstado` reinicia todas las variables nuevas.
   - Si `irAlSiguiente` y la salida del hueco repiten el cálculo del destino, compártelo.
4. `DeporteHero.jsx`: con la última entrada táctil, el video se detiene 0,1 s antes de su final (`MARGEN_ULTIMO_CUADRO`), como en el prototipo. Con rueda y teclado llega hasta el final, como hoy.
5. Documentos: el comentario de cabecera de `DeporteHero.jsx`, el comentario de la bandera en el controlador (ya no es cierto que nada acomode), la viñeta de `DeporteHero` en `docs/agentes/pagina-reserva.md` y, si hace falta, la frase del README.

Que la página se mueva por un enlace (por ejemplo, «Eventos» en el menú, que baja con scroll suave pasando por esos tramos) no debe activar la salida del hueco: solo la activa el movimiento que empezó con el dedo.

## Pruebas

Ajustable, y solo esta: `registra los listeners globales una sola vez con 2 heros...` en `controladorSnapHero.test.js`. Pasa a comprobar que `touchmove` no se registra, y que `touchend` y `touchcancel` se registran una vez y se quitan con la misma función.

Ninguna otra prueba existente se toca. Si falla otra, corrige el producto; si contradice esta tarea, déjala fallando y nómbrala en tu reporte.

Cada rama nueva lleva una prueba que falla sin ella; el verificador las muta todas.

Corre solo `npx vitest run src/components/hero src/lib/modoHero.test.js` y después `npm run lint`.

## Criterios de aceptación

Nivel: normal, porque cambia la navegación del inicio, sin tocar datos, contratos ni despliegue. Si crees que es más alto, dilo en el resumen.

Qué bloquea: lo que pasa en el uso normal (también valores límite, repetir la acción, el primer y el último elemento), un daño grave o un criterio sin cumplir. Un caso raro es un detalle y no bloquea.

- C1: Con el dedo, al soltar entre dos heros o entre el último y `#eventos`, el deslizamiento empieza en ese mismo evento, sin esperar `scrollEnd` ni un temporizador. Bajando va al reposo del siguiente hero o a `#eventos`; subiendo, al final del hero de arriba.
- C2: Si se suelta dentro de un hero y la inercia lleva la página al hueco, el deslizamiento empieza en el primer cuadro dentro del hueco, en el sentido del movimiento.
- C3: Dentro de un hero, incluidos exactamente `st.start` y `st.end`, soltar no mueve la página. Con el dedo todavía en la pantalla tampoco, aunque esté en el hueco. Con dos dedos, soltar uno no cuenta como soltar.
- C4: Un temblor de hasta 10 px en contra al soltar no cambia el sentido; más de 10 px sí.
- C5: Tocar durante el deslizamiento lo detiene; al soltar sin mover, continúa en el mismo sentido.
- C6: Un desplazamiento que no empezó con el dedo (un enlace del menú, `scrollTo`) y cruza el hueco no se interrumpe, tampoco si antes hubo un gesto táctil que ya terminó.
- C7: El freno de la inercia usa la clase `frena-inercia` y no escribe `style.overflow`. Se quita a los dos cuadros y al desregistrar el último hero. Un toque sin movimiento no la pone.
  No debe: dejar la página bloqueada si `MisReservas` o el visor de `VistaCanchas` se abren y se cierran durante el deslizamiento.
- C8: Con la última entrada táctil, el video no pasa de 0,1 s antes de su final; con rueda o teclado llega hasta el final.
- C9: Con rueda, trackpad y teclado nada cambia frente a `HEAD`, y el deslizamiento de siempre conserva su duración y su curva.
  Cómo comprobarlo: las pruebas de rueda y teclado pasan sin editarse.
- C10: Al desregistrar todos los heros y registrar uno nuevo no queda recuerdo del gesto anterior.
- C11: `npx vitest run src/components/hero src/lib/modoHero.test.js src/App.test.jsx` pasa y `npm run lint` termina sin errores ni avisos. No queda código sin uso.
- C12: Los comentarios y documentos describen el comportamiento nuevo sin contradecir el código, en español con tildes y tuteo.
- C13: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo el cambio exacto de la prueba ajustable; cambiar la entrada o la expectativa de otra prueba existente; dejar pruebas enfocadas; agregar `eslint-disable`; cambiar configuración o dependencias; agregar al producto lógica puesta solo para una prueba.
  Cómo comprobarlo: `git status`, `git diff HEAD` y la sección "Señales del script" de `verificacion.md`.
