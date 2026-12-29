Nivel: normal, porque cambia tokens y colores que usan todas las pantallas de reserva. Si crees que es más alto, dilo en el resumen.

Qué bloquea: un hallazgo que se reproduce bloquea solo si pasa en el uso normal (también valores límite, el segundo y el último elemento, repetir la acción o que falle la red), hace un daño grave o incumple un criterio. Lo demás es un caso raro y va como detalle.

- C1: No queda "Voley" sin tilde en `src`, `api`, `scripts` ni `index.html` (salvo ids, slugs y claves), y ninguna cancha menciona el mar. El chat recibe los nombres nuevos.
  No debe: cambiar `id`, `slug`, precios ni horas ocupadas de `canchas.json`.
- C2: `colorAcento` no existe en el repositorio (fuera de `planificacion/` y `.engram/`). Chat, tarjetas, canchas elegidas, visor, pestañas y página usan `colorCampo`.
- C3: `--accent-text` da 4,5:1 o más sobre `#ffffff` y `#eef0f2`, y `--accent-contrast` 4,5:1 o más sobre `--accent`, en los tres deportes y en el color de respaldo. Las pruebas lo calculan aparte.
- C4: Los tokens del punto 3 y la clase `tema-tiquete` existen con los valores pedidos, y no queda ningún uso de `--reserva-sobre-acento` ni de `--eventos-fondo`.
  Cómo comprobarlo: listar cada `var(--…)` de los `.css` de reserva y comprobar que está definida donde se usa, también en la confirmación dentro del chat y en las llaves dentro de "Mis reservas".
- C5: Tras el bloque, ningún texto de la página de reserva queda claro sobre blanco ni oscuro sobre tinta: se revisan los colores escritos a mano que quedan en los `.css` permitidos.
  Cómo comprobarlo: buscar colores hexadecimales y `rgba` que daban contraste sobre el fondo negro (`#f2f2f2`, `#c4c4c4`, `#fca5a5`…) y ver dónde se usan. Los que quedan sobre una foto son correctos.
- C6: El encabezado cumple el punto 6 en los tres modos, en la confirmación y sin foto, de 320 a 1920 px, con textos largos ("Reserva tu cumpleaños") que no se salen del campo ni tapan la foto.
  Cómo comprobarlo: calcular el ancho del título con su `clamp` a 1024, 1280 y 1920 px y en 320 px. La letra mide cerca de 0,42 em de ancho medio por carácter en mayúsculas.
- C7: El selector de modo y las pestañas caben en una fila a 320 px, el elemento activo se distingue en los tres deportes sin depender solo del color, y siguen funcionando con teclado igual que antes.
- C8: El contenido de la página queda en 1240 px con 20 px a los lados, alineado con el menú en 320, 768, 1024, 1280, 1440 y 1920 px. El menú no tapa el encabezado.
- C9: Campos, etiquetas, botones, errores y avisos comunes cumplen el punto 10 en reposo, foco, error y desactivado, sobre blanco y dentro de `tema-tiquete`.
- C10: Mover reglas entre archivos (punto 11) no cambia cuáles ganan.
  Cómo comprobarlo: comparar especificidad y orden de carga de cada regla movida.
- C11: Ninguna función, texto accesible, orden de foco ni paso cambia. Las pruebas de `src/components`, `src/lib` y `api` pasan.
- C90: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo lo que pida la instrucción para las ajustables; cambiar su entrada o su expectativa; agregar al producto texto o lógica puestos solo para satisfacer una aserción; dejar pruebas enfocadas (`only`, `fit`, `fdescribe`); agregar `eslint-disable` ni comentarios que apaguen controles; cambiar la configuración del lint, de las pruebas o de Vite, ni agregar dependencias.
  Cómo comprobarlo: `git status`, `git diff HEAD` de todo el bloque y la sección "Señales del script". Toda línea cambiada o borrada en una prueba que ya existía es de una ajustable de la instrucción.
- C91: `npx eslint .` termina con 0 errores y 0 avisos, y el texto visible está en español con tildes y tuteo, sin detalles de implementación.

- C92: `node <detector de diseño>/detect.mjs --json <archivos>` sobre los archivos de interfaz que cambió el bloque no reporta hallazgos nuevos frente a `HEAD`, salvo los que pide la maqueta aprobada (letra condensada en mayúsculas, negro sobre naranja).
  Cómo comprobarlo: correrlo sobre cada archivo y sobre su versión de `HEAD` copiada a la carpeta de pruebas del verificador. En un archivo nuevo, todo hallazgo cuenta.
