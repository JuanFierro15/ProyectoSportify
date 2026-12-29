Nivel: normal, porque cambia el resumen de precios y la confirmación. Si crees que es más alto, dilo en el resumen.

Qué bloquea: un hallazgo que se reproduce bloquea solo si pasa en el uso normal (también valores límite, el segundo y el último elemento, repetir la acción o que falle la red), hace un daño grave o incumple un criterio. Lo demás es un caso raro y va como detalle.

- C1: El tiquete se lee a 4,5:1 en todos sus estados: vacío, con una cancha, con varias, con descuento, con agua, torneo con todas las fases, cumpleaños con invitados, bloqueado y listo para confirmar, en los tres deportes.
- C2: El total y los nombres largos no se cortan ni se salen de la columna más angosta de computador ni a 320 px.
  Cómo comprobarlo: calcular el ancho de la columna a 1024 px y a 320 px, y el del texto "$ 1.234.000" a 3,6 rem (0,42 em por carácter).
- C3: La confirmación va en dos columnas desde `64em` en cancha y cumpleaños, y en una en torneo, en celular y dentro del chat.
  Cómo comprobarlo: revisar las reglas para `ConfirmacionReserva` fuera de `.vista-canchas`, con la ventana de 1920 px.
- C4: Dentro del chat, la confirmación se lee entera: no depende de ninguna regla ni variable de `.vista-canchas`.
- C5: Copiar código, descargar QR y Listo funcionan igual; el foco va al título al confirmar; el orden de lectura y de foco no cambia; los mensajes "¡Copiado!" y "No se pudo copiar" caben y se anuncian.
- C6: Las llaves dentro de la confirmación se ven a todo el ancho y se desplazan dentro de su caja en celular.
- C7: La reserva descartada se lee, recibe el foco y su botón lleva a elegir otro horario.
- C8: Cada variable usada en los `.css` cambiados está definida donde se usa, y no quedan colores sueltos que tengan token. `--accent-text` no se usa sobre fondo oscuro.
- C90: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo lo que pida la instrucción para las ajustables; cambiar su entrada o su expectativa; agregar al producto texto o lógica puestos solo para satisfacer una aserción; dejar pruebas enfocadas (`only`, `fit`, `fdescribe`); agregar `eslint-disable` ni comentarios que apaguen controles; cambiar la configuración del lint, de las pruebas o de Vite, ni agregar dependencias.
  Cómo comprobarlo: `git status`, `git diff HEAD` de todo el bloque y la sección "Señales del script". Toda línea cambiada o borrada en una prueba que ya existía es de una ajustable de la instrucción.
- C91: `npx eslint .` termina con 0 errores y 0 avisos, y el texto visible está en español con tildes y tuteo, sin detalles de implementación.
- C92: `node <detector de diseño>/detect.mjs --json <archivos>` sobre los archivos de interfaz que cambió el bloque no reporta hallazgos nuevos frente a `HEAD`, salvo los que pide la maqueta aprobada (letra condensada en mayúsculas, negro sobre naranja).
  Cómo comprobarlo: correrlo sobre cada archivo y sobre su versión de `HEAD` copiada a la carpeta de pruebas del verificador. En un archivo nuevo, todo hallazgo cuenta.
