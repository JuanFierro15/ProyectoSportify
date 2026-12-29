Nivel: normal, porque es una sección nueva de la portada. Si crees que es más alto, dilo en el resumen.

Qué bloquea: un hallazgo que se reproduce bloquea solo si pasa en el uso normal (también valores límite, el segundo y el último elemento, repetir la acción o que falle la red), hace un daño grave o incumple un criterio. Lo demás es un caso raro y va como detalle.

- C1: Se ven, en orden, el encabezado, las franjas de fútbol, vóley playa y pádel, y los tres puntos finales, con los textos exactos de la instrucción.
- C2: Los números del encabezado, los precios, las horas y el descuento salen de los datos y constantes del proyecto.
  Cómo comprobarlo: cambiándolos con un `mock` y viendo que el texto cambia, incluidos 1, 10 y 11 canchas.
- C3: Cada enlace lleva a `/reservar/<deporte>`: el clic normal abre la reserva sin recargar y con Ctrl, Mayús o botón central se comporta como un enlace.
- C4: Un deporte sin canchas no muestra precio, `undefined`, `NaN` ni una foto rota, y los demás siguen bien.
- C5: Cada foto tiene `alt`, medidas, carga diferida y la versión grande solo desde `64em`. Los archivos existen en `public/`.
- C6: El texto y el botón se leen a 4,5:1 sobre los tres colores, y los colores salen de `colorCampo`.
- C7: El contenido nunca se oculta: sin JavaScript de animación, con movimiento reducido y antes de entrar en pantalla, los textos y las fotos se ven. Al desmontar se revierten las animaciones.
- C8: Hay un orden de títulos correcto (`h2` y `h3`, sin saltos) y ningún `h1`.
- C9: Bajo `large` la foto va arriba en todas las franjas; desde `large`, alterna. Sin desplazamiento horizontal desde 320 px con "VÓLEY PLAYA" en letra de cartel.
- C90: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo lo que pida la instrucción para las ajustables; cambiar su entrada o su expectativa; agregar al producto texto o lógica puestos solo para satisfacer una aserción; dejar pruebas enfocadas (`only`, `fit`, `fdescribe`); agregar `eslint-disable` ni comentarios que apaguen controles; cambiar la configuración del lint, de las pruebas o de Vite, ni agregar dependencias.
  Cómo comprobarlo: `git status`, `git diff HEAD` de todo el bloque y la sección "Señales del script". Toda línea cambiada o borrada en una prueba que ya existía es de una ajustable de la instrucción.
- C91: `npx eslint .` termina con 0 errores y 0 avisos, y el texto visible está en español con tildes y tuteo, sin detalles de implementación.
- C92: `node <detector de diseño>/detect.mjs --json <archivos>` sobre los archivos de interfaz que cambió el bloque no reporta hallazgos nuevos frente a `HEAD`, salvo los que pide la maqueta aprobada (letra condensada en mayúsculas, negro sobre naranja).
  Cómo comprobarlo: correrlo sobre cada archivo y sobre su versión de `HEAD` copiada a la carpeta de pruebas del verificador. En un archivo nuevo, todo hallazgo cuenta.
