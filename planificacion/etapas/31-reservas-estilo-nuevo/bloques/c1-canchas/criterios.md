Nivel: normal, porque cambia controles que se usan en toda reserva. Si crees que es más alto, dilo en el resumen.

Qué bloquea: un hallazgo que se reproduce bloquea solo si pasa en el uso normal (también valores límite, el segundo y el último elemento, repetir la acción o que falle la red), hace un daño grave o incumple un criterio. Lo demás es un caso raro y va como detalle.

- C1: Flechas, puntos y tarjetas cumplen los puntos 1 y 2 de 320 a 1920 px. En celular, la fila de controles no tapa la tarjeta ni se monta con lo que sigue.
  Cómo comprobarlo: calcular con las reglas el alto del carrusel, de la tarjeta y de la fila de controles a 320, 375, 390, 768 y 1023 px.
- C2: La tarjeta se lee sobre fotos claras y oscuras, con el nombre más largo ("Vóley playa 3"), en sus estados: elegida, para agregar, agregada, desactivada con motivo largo y sin horarios libres.
  No debe: cortar el motivo ni sacar el botón de la tarjeta a 320 px.
- C3: Características y descripción se ocultan en celular y siguen en computador en los deportes que las muestran.
- C4: La cuadrícula, el mensaje sin canchas y el visor se leen a 4,5:1; la cancha elegida se distingue sin depender del color; el foco se ve en todos sus controles.
- C5: Las canchas elegidas cumplen el punto 6 con 1 y con 9 canchas, y en los tres deportes.
- C6: Ningún cambio en cómo se elige, agrega, quita, amplía o recorre una cancha, con ratón, teclado o deslizando. Con movimiento reducido todo sigue como antes.
- C7: Cada variable usada en los `.css` cambiados está definida donde se usa, y no quedan colores sueltos que tengan token.
- C90: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo lo que pida la instrucción para las ajustables; cambiar su entrada o su expectativa; agregar al producto texto o lógica puestos solo para satisfacer una aserción; dejar pruebas enfocadas (`only`, `fit`, `fdescribe`); agregar `eslint-disable` ni comentarios que apaguen controles; cambiar la configuración del lint, de las pruebas o de Vite, ni agregar dependencias.
  Cómo comprobarlo: `git status`, `git diff HEAD` de todo el bloque y la sección "Señales del script". Toda línea cambiada o borrada en una prueba que ya existía es de una ajustable de la instrucción.
- C91: `npx eslint .` termina con 0 errores y 0 avisos, y el texto visible está en español con tildes y tuteo, sin detalles de implementación.
- C92: `node <detector de diseño>/detect.mjs --json <archivos>` sobre los archivos de interfaz que cambió el bloque no reporta hallazgos nuevos frente a `HEAD`, salvo los que pide la maqueta aprobada (letra condensada en mayúsculas, negro sobre naranja).
  Cómo comprobarlo: correrlo sobre cada archivo y sobre su versión de `HEAD` copiada a la carpeta de pruebas del verificador. En un archivo nuevo, todo hallazgo cuenta.
