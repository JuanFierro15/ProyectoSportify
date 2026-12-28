Nivel: normal, porque cambia animaciones y foco de tres componentes y agrega una función al controlador del scroll. Si crees que es más alto, dilo en el resumen.

Qué bloquea: lo que pasa en el uso normal (también valores límite, repetir la acción, el primer y el último elemento), un daño grave o un criterio sin cumplir. Un caso raro es un detalle y no bloquea.

- C1: Al montar el inicio con movimiento normal, ningún título, enlace, panel ni iframe de los heros, Eventos y Ubicación queda en `visibility: hidden`.
  Cómo comprobarlo: pruebas y `navegador.mjs` (el árbol accesible trae los 5 títulos).
- C2: `mostrarHeroEnfocado(seccion)` cancela la reproducción o el deslizamiento en curso, lleva el scroll al reposo de ese hero y devuelve `true`. Con una sección sin registrar devuelve `false`.
  No debe: mover el scroll cuando devuelve `false`.
- C3: Al enfocar el botón de un hero con opacidad menor que 1, o mientras ese hero se reproduce, se llama a `mostrarHeroEnfocado`. Con el texto ya visible y quieto no se mueve el scroll.
  Cómo comprobarlo: pruebas, incluidas dos operaciones seguidas (foco en el segundo hero y después en el primero).
- C4: Con opacidad 0 el bloque del hero tiene `pointer-events: none`, también al montar; al volver a verse, recupera los clics.
- C5: En Eventos y Ubicación, si el foco entra antes de que termine la animación de entrada, el elemento con el foco queda con opacidad 1 de inmediato.
  No debe: cambiar la animación cuando no hay foco ni quitar `toggleActions`.
- C6: Las cifras de Eventos exponen al lector solo el valor final, una vez cada una, también mientras el conteo va en 0.
- C7: Con movimiento reducido no se crean animaciones ni se agregan listeners de foco, y todo está visible.
- C8: Al desmontar no quedan listeners, animaciones ni estilos en línea nuevos.
- C9: `navegador.mjs` termina con código 0: Tab y Shift+Tab en 1440×900 y 390×844, foco durante un video y recorrido con la rueda con las mismas paradas de antes.
  Cómo comprobarlo: `node "<carpeta del bloque>/navegador.mjs"` desde la raíz del repositorio.
- C10: Las pruebas de quienes usan estos componentes siguen pasando: `PaginaInicio.test.jsx` y `App.test.jsx`.
- C11: `npm run lint` termina sin errores ni avisos.
- C12: El README y `docs/agentes/pagina-reserva.md` describen el comportamiento nuevo sin contradecir el código.
- C13: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo los cambios exactos de las dos pruebas ajustables; dejar pruebas enfocadas; agregar `eslint-disable`; cambiar configuración ni dependencias; agregar al producto lógica puesta solo para una prueba.
  Cómo comprobarlo: `git status`, `git diff HEAD` y la sección "Señales del script" de `verificacion.md`.
