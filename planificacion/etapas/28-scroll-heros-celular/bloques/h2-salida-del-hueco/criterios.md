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
