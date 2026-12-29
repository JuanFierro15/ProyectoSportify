Nivel: normal, porque cambia dos ventanas que se usan en todo el sitio. Si crees que es más alto, dilo en el resumen.

Qué bloquea: un hallazgo que se reproduce bloquea solo si pasa en el uso normal (también valores límite, el segundo y el último elemento, repetir la acción o que falle la red), hace un daño grave o incumple un criterio. Lo demás es un caso raro y va como detalle.

- C1: «Mis reservas» se lee a 4,5:1 y cabe de 320 a 1920 px en sus dos búsquedas y en cada resultado: ninguna, una, varias, cancelable, fuera de plazo, cancelada, pasada, torneo con sus llaves y error de búsqueda.
- C2: La cancelación conserva su confirmación, su foco y sus mensajes, y se distingue de las demás acciones.
- C3: El asistente cumple el punto 2 en la portada (sin deporte) y en la reserva de los tres deportes, con el panel de computador y a pantalla completa en celular.
  Cómo comprobarlo: seguir cada variable de `Chatbot.css` desde el portal en `body`.
- C4: Todo lo que aparece dentro de un mensaje se lee: texto largo, sugerencias, enlaces por sección, tarjeta de reserva y de cancelación (pendiente, confirmada, rechazada y fallida), opciones elegidas y no elegidas, y "Escribiendo…".
- C5: El comprobante dentro del chat no queda con doble fondo ni márgenes que lo corten, y la reserva descartada se lee.
- C6: Los avisos globales se leen en las dos páginas y conservan orden y `z-index`; el enlace para saltar aparece al recibir el foco.
- C7: No cambia ninguna función, texto, id, atrapado de foco ni cierre con Escape. El botón del chat sigue quedando encima de las barras del celular.
- C8: Cada variable usada en los `.css` cambiados está definida donde se usa, y no quedan colores sueltos que tengan token.
- C90: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo lo que pida la instrucción para las ajustables; cambiar su entrada o su expectativa; agregar al producto texto o lógica puestos solo para satisfacer una aserción; dejar pruebas enfocadas (`only`, `fit`, `fdescribe`); agregar `eslint-disable` ni comentarios que apaguen controles; cambiar la configuración del lint, de las pruebas o de Vite, ni agregar dependencias.
  Cómo comprobarlo: `git status`, `git diff HEAD` de todo el bloque y la sección "Señales del script". Toda línea cambiada o borrada en una prueba que ya existía es de una ajustable de la instrucción.
- C91: `npx eslint .` termina con 0 errores y 0 avisos, y el texto visible está en español con tildes y tuteo, sin detalles de implementación.
- C92: `node <detector de diseño>/detect.mjs --json <archivos>` sobre los archivos de interfaz que cambió el bloque no reporta hallazgos nuevos frente a `HEAD`, salvo los que pide la maqueta aprobada (letra condensada en mayúsculas, negro sobre naranja).
  Cómo comprobarlo: correrlo sobre cada archivo y sobre su versión de `HEAD` copiada a la carpeta de pruebas del verificador. En un archivo nuevo, todo hallazgo cuenta.
