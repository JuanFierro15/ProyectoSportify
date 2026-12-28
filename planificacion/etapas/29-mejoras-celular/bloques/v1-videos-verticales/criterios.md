Nivel: normal, porque cambia la interfaz sin tocar datos guardados, contratos ni despliegue. Si crees que es más alto, dilo en el resumen.

Qué bloquea: lo que pasa en el uso normal (también valores límite, repetir la acción, el primer y el último elemento), un daño grave o un criterio sin cumplir. Un caso raro es un detalle y no bloquea.

- C1: Con `videoSrcVertical` y `videoSrcLg`, el `<video>` tiene tres `<source>` en el orden 1080p, vertical y 720p, con sus `media`. Solo con `videoSrcVertical`, tiene la vertical y la 720p. Sin `videoSrcVertical`, el marcado es idéntico al de `HEAD`.
- C2: Los tres heros del inicio reciben su archivo `-v.mp4`, y los tres archivos existen en `public/media/`.
- C3: Al cambiar `(max-aspect-ratio: 2/3)`, en los dos sentidos y repetidas veces, se llama a `video.load()` una vez por cambio. Sin `videoSrcVertical` no se llama. También ocurre con movimiento reducido.
- C4: Mientras el video recarga (duración `NaN`), el largo del pin conserva la última duración válida. Si nunca hubo duración, usa 1 segundo, como hoy.
- C5: Si el hero se está reproduciendo al girar, la reproducción se cancela y el controlador acepta el siguiente gesto. No debe: cancelar la reproducción ni el deslizamiento de otro hero.
- C6: Al desmontar se quitan todos los listeners nuevos.
- C7: El comportamiento con rueda, teclado y dedo no cambia frente a `HEAD` fuera del giro.
- C8: Las pruebas de `src/components/hero`, `src/components/layout`, `src/lib/modoHero.test.js` y `src/App.test.jsx` pasan, y `npx eslint src` termina sin errores ni avisos.
- C9: Los documentos y comentarios describen el comportamiento nuevo sin contradecir el código.
- C99: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, ni cambiar su entrada o su expectativa; dejar pruebas enfocadas; agregar `eslint-disable`; cambiar configuración o dependencias; agregar al producto lógica puesta solo para una prueba.
  Cómo comprobarlo: `git status`, `git diff HEAD` y la sección "Señales del script" de `verificacion.md`.
