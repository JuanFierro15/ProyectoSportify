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

