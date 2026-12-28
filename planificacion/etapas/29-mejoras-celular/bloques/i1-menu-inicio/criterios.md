Nivel: normal, porque cambia la interfaz sin tocar datos guardados, contratos ni despliegue. Si crees que es más alto, dilo en el resumen.

Qué bloquea: lo que pasa en el uso normal (también valores límite, repetir la acción, el primer y el último elemento), un daño grave o un criterio sin cumplir. Un caso raro es un detalle y no bloquea.

Las medidas en píxeles se comprueban por lectura y cálculo de las reglas CSS; la comprobación en navegador la hace otra persona al final. No levantes navegadores ni servidores.

- C1: Hasta 640 px, en las tres variantes del menú, "Mis reservas" queda en la fila del logo y los cuatro enlaces en la segunda; el alto calculado es de 104 px o menos y nada se desborda a 320 px.
- C2: Todos los enlaces del menú y "Mis reservas" tienen al menos 44 px de alto por debajo de `64em`, y "Mis reservas" al menos 44 de ancho.
- C3: Entre 641 px y `64em`, el menú no se parte en filas y la letra no baja de 14 px.
- C4: Con hasta 480 px de alto, el texto del hero empieza debajo del menú y el botón cabe en la pantalla.
- C5: "Ver canchas" mide al menos 44 px de alto en celular.
- C6: El texto de ejemplo de "Mis reservas" tiene al menos 4,5:1 (calcúlalo con los colores reales) y su error no se monta sobre el campo.
- C7: El inicio tiene un solo `h1`, con el texto pedido y `show-for-sr`; la página de reserva sigue con el suyo y nunca hay dos a la vez.
- C8: Desde `64em` con más de 480 px de alto, ninguna regla nueva cambia el aspecto del menú, los heros ni "Mis reservas", salvo el color del texto de ejemplo y la separación del error.
- C9: El orden del foco es lógico y no hay controles duplicados. Los contornos de foco siguen visibles en las tres variantes.
- C10: `npx vitest run src/components/layout src/App.test.jsx` pasa y `npx eslint src` termina sin errores ni avisos.
- C11: `docs/agentes/pagina-reserva.md` describe el menú y el `h1` sin contradecir el código. No queda CSS sin uso de las reglas reemplazadas.
- C99: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, ni cambiar su entrada o su expectativa; dejar pruebas enfocadas; agregar `eslint-disable`; cambiar configuración o dependencias; agregar al producto lógica puesta solo para una prueba.
  Cómo comprobarlo: `git status`, `git diff HEAD` y la sección "Señales del script" de `verificacion.md`.
