Nivel: normal, porque cambia la navegación del inicio, sin tocar datos, contratos ni despliegue. Si crees que es más alto, dilo en el resumen.

Qué bloquea: lo que pasa en el uso normal (también valores límite, repetir la acción, el primer y el último elemento), un daño grave o un criterio sin cumplir. Un caso raro es un detalle y no bloquea.

- C1: Con el dedo, dentro de la zona de los heros, ningún `touchmove` se previene, sea hacia arriba, hacia abajo o con dos dedos, y ninguno reproduce un video ni inicia un deslizamiento. Vale en el primer hero, en el último y entrando desde `#eventos`.
- C2: Después de un `touchstart`, un `scrollEnd` fuera de un punto estable no mueve la página: ni con el dedo abajo, ni tras `touchend` o `touchcancel`, ni al acabar la inercia, por más tiempo que pase. Tampoco al repetir el gesto.
- C3: Un `touchstart` durante la reproducción o durante un deslizamiento los cancela, y la página se queda donde está.
- C4: Un `touchstart` dentro de un hero precarga el video del siguiente (`preload = 'auto'`) y no el de los demás. En el último hero o fuera de la zona no cambia ningún `preload`.
- C5: Tras una entrada táctil, usar la rueda, una tecla de scroll o `pointerdown` con `pointerType` `mouse` devuelve el comportamiento de hoy: el siguiente `scrollEnd` fuera de un punto estable acomoda la página. Con `pointerType` `touch` no lo devuelve.
  No debe: devolverlo `Ctrl` + rueda, la rueda o una tecla en un campo editable, ni una tecla que no es de scroll.
- C6: Al desregistrar todos los heros y volver a registrar uno, no queda recuerdo de la entrada táctil anterior.
- C7: Con rueda, trackpad y teclado, nada cambia frente a `HEAD`: reproducir, deslizar, rebobinar, cancelar y acomodar.
  Cómo comprobarlo: las pruebas de rueda y teclado pasan sin haber sido editadas, y el diff de `alWheel`, `alPresionarTecla`, `ejecutarAccion` y `esMismoGestoWheel` solo agrega la bandera.
  No debe: agregar la aceleración del video ni la pausa de llegada, ni tocar `src/lib/modoHero.js`.
- C8: No queda código sin uso del comportamiento táctil anterior (constantes, variables, funciones ni listeners).
- C9: `npx vitest run src/components/hero src/lib/modoHero.test.js src/App.test.jsx` pasa y `npm run lint` termina sin errores ni avisos.
- C10: El comentario de `DeporteHero.jsx`, `docs/agentes/pagina-reserva.md` y `README.md` describen el comportamiento nuevo sin contradecir el código, en español con tildes y tuteo. El código de `DeporteHero.jsx` no cambia.
- C11: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo el cambio exacto que la tarea pide para cada prueba ajustable; cambiar la entrada o la expectativa de otra prueba existente; dejar pruebas enfocadas; agregar `eslint-disable`; cambiar configuración o dependencias; agregar al producto lógica puesta solo para una prueba.
  Cómo comprobarlo: `git status`, `git diff HEAD` y la sección "Señales del script" de `verificacion.md`. Toda línea cambiada o borrada en el archivo de pruebas es de una prueba ajustable.
