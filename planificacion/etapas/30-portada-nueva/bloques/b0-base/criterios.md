Nivel: ligero, porque agrega datos, estilos y funciones puras que aún no usa ninguna página. Si crees que es más alto, dilo en el resumen.

Qué bloquea: un hallazgo que se reproduce bloquea solo si pasa en el uso normal (también valores límite, el segundo y el último elemento, repetir la acción o que falle la red), hace un daño grave o incumple un criterio. Lo demás es un caso raro y va como detalle.

- C1: Cada deporte tiene `nombrePortada`, `colorCampo` y `resumen` con los valores exactos de la instrucción, y conserva todos sus campos anteriores.
- C2: `precioDesde` y `textoPrecioDesde` dan, con la semilla real, `$45.000 la hora` (vóley), `$65.000 la hora` (pádel) y `desde $100.000 la hora` (fútbol).
- C3: Con un deporte sin canchas, un arreglo vacío o `undefined`, `precioDesde` da `null` y `textoPrecioDesde` da cadena vacía.
  No debe: lanzar un error ni devolver `Infinity`, `NaN` o "$0".
- C4: `estiloCampo` da el color y un texto con contraste de al menos 4,5:1 sobre cada `colorCampo`.
- C5: `npm run build` termina bien y los dos `.woff2` quedan en `dist/`.
  No debe: cambiar la letra de `body` ni el aspecto de ninguna página.
- C6: Los tokens de `src/App.css` tienen los nombres y valores exactos de la instrucción.
- C90: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo lo que pida la instrucción para las ajustables; cambiar su entrada o su expectativa; agregar al producto texto o lógica puestos solo para satisfacer una aserción; dejar pruebas enfocadas (`only`, `fit`, `fdescribe`); agregar `eslint-disable` ni comentarios que apaguen controles; cambiar la configuración del lint, de las pruebas o de Vite, ni agregar dependencias.
  Cómo comprobarlo: `git status`, `git diff HEAD` de todo el bloque y la sección "Señales del script". Toda línea cambiada o borrada en una prueba que ya existía es de una ajustable de la instrucción.
- C91: `npx eslint .` termina con 0 errores y 0 avisos, y el texto visible está en español con tildes y tuteo, sin detalles de implementación.
