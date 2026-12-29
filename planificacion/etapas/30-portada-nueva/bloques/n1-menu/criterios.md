Nivel: normal, porque el menú se usa en las dos páginas. Si crees que es más alto, dilo en el resumen.

Qué bloquea: un hallazgo que se reproduce bloquea solo si pasa en el uso normal (también valores límite, el segundo y el último elemento, repetir la acción o que falle la red), hace un daño grave o incumple un criterio. Lo demás es un caso raro y va como detalle.

- C1: El orden del DOM es enlaces, marca y acciones, y ningún control está repetido: un solo "Mis reservas", un solo "Reservar" y un solo enlace por sección.
- C2: En el inicio, "Canchas", "Eventos" y "Ubicación" bajan a su sección dos veces seguidas; desde la reserva vuelven al inicio y piden esa sección. "Reservar" abre `/reservar/voley-playa` y en la reserva sube al tope con `aria-current="page"`. El logo sube al inicio, suave o `auto` según la preferencia.
- C3: "Mis reservas" abre el mismo diálogo y al cerrarlo el foco vuelve al botón. `MisReservas.test.jsx` pasa sin cambios.
- C4: En el inicio el menú no se oculta al bajar. En la reserva se oculta al bajar y vuelve al subir, con el cursor arriba y con el foco. Al pasar de una página a la otra el estado es el correcto.
- C5: El panel se abre y se cierra con el botón, un enlace, Escape, un toque fuera, la salida del foco, el cambio de página y el paso a `large`. `aria-expanded` y el nombre del botón van al día. Se puede repetir abrir y cerrar.
  No debe: cerrarse y volverse a abrir con un mismo toque en el botón, ni mover el foco cuando ya estaba cerrado.
- C6: Al abrir, el foco pasa al primer enlace; con Escape vuelve al botón. Cerrado, bajo `large`, los enlaces no reciben foco ni se leen.
- C7: Bajo `large` la barra mide 64 px en una sola fila y cabe en 320 px con todos sus controles de 44 px. Desde `large` mide 84 px con el logo centrado de verdad.
  Cómo comprobarlo: sumando anchos, espacios y rellenos de las reglas.
- C8: Los textos del menú se leen a 4,5:1 en los tres fondos: sobre el video (con su degradado y un cuadro claro `#c8a878`), tinta y reserva.
- C9: Los `scroll-margin-top` evitan que el menú tape el inicio de cada sección en los dos tamaños.
- C10: Al desmontar no quedan listeners. Con movimiento reducido no hay animaciones de desplazamiento.
- C90: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo lo que pida la instrucción para las ajustables; cambiar su entrada o su expectativa; agregar al producto texto o lógica puestos solo para satisfacer una aserción; dejar pruebas enfocadas (`only`, `fit`, `fdescribe`); agregar `eslint-disable` ni comentarios que apaguen controles; cambiar la configuración del lint, de las pruebas o de Vite, ni agregar dependencias.
  Cómo comprobarlo: `git status`, `git diff HEAD` de todo el bloque y la sección "Señales del script". Toda línea cambiada o borrada en una prueba que ya existía es de una ajustable de la instrucción.
- C91: `npx eslint .` termina con 0 errores y 0 avisos, y el texto visible está en español con tildes y tuteo, sin detalles de implementación.
- C92: `node <detector de diseño>/detect.mjs --json <archivos>` sobre los archivos de interfaz que cambió el bloque no reporta hallazgos nuevos frente a `HEAD`, salvo los que pide la maqueta aprobada (letra condensada en mayúsculas, negro sobre naranja).
  Cómo comprobarlo: correrlo sobre cada archivo y sobre su versión de `HEAD` copiada a la carpeta de pruebas del verificador. En un archivo nuevo, todo hallazgo cuenta.
