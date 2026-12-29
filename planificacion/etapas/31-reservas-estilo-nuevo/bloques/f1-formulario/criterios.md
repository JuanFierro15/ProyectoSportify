Nivel: normal, porque cambia los controles con los que se reserva. Si crees que es más alto, dilo en el resumen.

Qué bloquea: un hallazgo que se reproduce bloquea solo si pasa en el uso normal (también valores límite, el segundo y el último elemento, repetir la acción o que falle la red), hace un daño grave o incumple un criterio. Lo demás es un caso raro y va como detalle.

- C1: Las secciones cumplen el punto 1 en cancha, torneo y cumpleaños, y en cada `seccion` que usa el asistente del celular, sin separadores dobles.
- C2: Un día y una hora se distinguen en todos sus estados (libre, elegido, ocupado, pasado, desactivado, con foco y al pasar el ratón) en los tres deportes, a 4,5:1 y sin depender solo del color.
  No debe: el estado al pasar el ratón borrar el de elegido, ni quedarse pegado en pantallas táctiles.
- C3: En celular hay cuatro horas por fila de 320 a 1023 px o las que quepan sin cortar el texto, de al menos 44 px de alto, y las franjas con 1 o 5 horas no se deforman.
  Cómo comprobarlo: calcular el ancho de cada botón a 320 px con los márgenes de la página.
- C4: `SelectorDia` se ve bien en el formulario y en las fechas del torneo, con todos los días y sin desbordar la página.
- C5: Pastillas, métricas, desempate, sorteo, asignación manual, alerta y torneos guardados se leen a 4,5:1 sobre su fondo, con textos largos.
- C6: La barra de confirmar cumple el punto 7 con el motivo más largo y con el total de una reserva de tres horas, y sigue publicando su alto para el botón del chat.
- C7: No cambia ninguna función, etiqueta, id, orden de foco ni mensaje. El foco es visible sobre blanco, sobre `--accent` y sobre tinta.
- C8: Cada variable usada en los `.css` cambiados está definida donde se usa, y no quedan colores sueltos que tengan token.
- C90: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo lo que pida la instrucción para las ajustables; cambiar su entrada o su expectativa; agregar al producto texto o lógica puestos solo para satisfacer una aserción; dejar pruebas enfocadas (`only`, `fit`, `fdescribe`); agregar `eslint-disable` ni comentarios que apaguen controles; cambiar la configuración del lint, de las pruebas o de Vite, ni agregar dependencias.
  Cómo comprobarlo: `git status`, `git diff HEAD` de todo el bloque y la sección "Señales del script". Toda línea cambiada o borrada en una prueba que ya existía es de una ajustable de la instrucción.
- C91: `npx eslint .` termina con 0 errores y 0 avisos, y el texto visible está en español con tildes y tuteo, sin detalles de implementación.
- C92: `node <detector de diseño>/detect.mjs --json <archivos>` sobre los archivos de interfaz que cambió el bloque no reporta hallazgos nuevos frente a `HEAD`, salvo los que pide la maqueta aprobada (letra condensada en mayúsculas, negro sobre naranja).
  Cómo comprobarlo: correrlo sobre cada archivo y sobre su versión de `HEAD` copiada a la carpeta de pruebas del verificador. En un archivo nuevo, todo hallazgo cuenta.
