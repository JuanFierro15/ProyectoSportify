Nivel: alto, porque cambia las cabeceras de caché del despliegue (`vercel.json`). El resto es elegir el tamaño de las fotos, sin tocar reglas de reserva ni datos guardados.

Qué bloquea: lo que pasa en el uso normal (también valores límite, repetir la acción, el primer y el último elemento), un daño grave o un criterio sin cumplir. Un caso raro es un detalle y no bloquea.

- C1: En celular (hasta 639 px de ancho, densidades 1×, 2×, 3× y 4×), abrir la página de reserva en los tres deportes no pide ninguna foto `-lg`: ni el encabezado, ni el carrusel, ni el visor cerrado, ni la precarga. Tampoco al pasar de tarjeta o de deporte.
- C2: El encabezado usa la foto de 720 px bajo `40em` y la `-lg` desde `40em`, en los modos y deportes que muestran foto. Se ve igual que hoy (mismo recorte y tamaño).
- C3: Desde 640 px, el carrusel elige las fotos como hoy.
- C4: Al abrir el visor se ve la foto grande, en celular y en escritorio, también al cerrarlo y abrir el de otra cancha.
- C5: Desde `40em`, la foto grande de la cancha activa se sigue precargando, como hoy.
- C6: La galería de Eventos usa las fotos de 720 px bajo `64em` y las `-lg` desde `64em`. En cada caso se pide solo un tamaño. Los paneles, sus textos, su foco y la carga diferida siguen igual.
- C7: `AccordionGallery` sin `imageLg` se dibuja como antes.
- C8: `vercel.json` sirve `/assets/*` con `public, max-age=31536000, immutable`, y `/img/*` y `/media/*` con `public, max-age=86400`. `framework`, `functions` y `rewrites` quedan igual, y `/`, `/reservar/*` y `/api/*` no reciben ninguna de esas cabeceras.
- C9: `navegador.mjs` termina con código 0.
  Cómo comprobarlo: `node "<carpeta del bloque>/navegador.mjs"` desde la raíz del repositorio.
- C10: Las pruebas de `eventos`, `reactbits`, `canchas`, `layout` y `App.test.jsx` pasan, y `npm run lint` termina sin errores ni avisos.
- C11: El README, `docs/agentes/pagina-reserva.md` y `docs/agentes/despliegue.md` describen el comportamiento nuevo sin contradecir el código. La cabecera de `AccordionGallery.jsx` anota el cambio hecho a mano.
- C12: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar, cambiar o quitar aserciones a pruebas que ya existían; dejar pruebas enfocadas; agregar `eslint-disable`; cambiar dependencias; agregar al producto lógica puesta solo para una prueba.
  Cómo comprobarlo: `git status`, `git diff HEAD` y la sección "Señales del script" de `verificacion.md`.
