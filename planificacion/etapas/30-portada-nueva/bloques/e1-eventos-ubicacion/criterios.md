Nivel: normal, porque cambia dos secciones públicas y el pie de las dos páginas. Si crees que es más alto, dilo en el resumen.

Qué bloquea: un hallazgo que se reproduce bloquea solo si pasa en el uso normal (también valores límite, el segundo y el último elemento, repetir la acción o que falle la red), hace un daño grave o incumple un criterio. Lo demás es un caso raro y va como detalle.

- C1: `EventoCTA` muestra el título, el texto, el enlace y los tres tipos de evento con el `label` y el `detalle` de `negocio.json`, y ya no tiene rótulo, cifras ni galería.
- C2: "Reserva un evento" abre `/reservar/voley-playa?modo=torneo` con clic normal y es un enlace normal con Ctrl o botón central.
- C3: Las entradas ocultan solo con opacidad, el foco las completa, el `reverse` no oculta lo enfocado, y al desmontar se quita todo. Con movimiento reducido no se anima.
- C4: `Ubicacion.test.jsx` pasa sin cambios. Se ven la dirección, la zona, la ciudad, el horario, el teléfono con su enlace `tel:` y "Cómo llegar" en pestaña nueva, todo desde los datos.
- C5: El orden del foco en Ubicación coincide con lo que se ve, en los dos tamaños, y el mapa conserva su `title` y su carga diferida.
- C6: `AccordionGallery` ya no existe y nada lo importa. `npm run build` termina bien.
- C7: El pie conserva columnas, enlaces, nombres y destinos, con el logo y su texto accesible, en las dos páginas.
- C8: Los textos se leen a 4,5:1 sobre naranja, tinta y sus variantes, incluidos los secundarios y los enlaces.
- C9: Sin desplazamiento horizontal desde 320 px, también mientras el mapa espera su animación. Desde `large`, el panel queda alineado con el contenido y el mapa llega al borde derecho, también a 1920 px.
- C90: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo lo que pida la instrucción para las ajustables; cambiar su entrada o su expectativa; agregar al producto texto o lógica puestos solo para satisfacer una aserción; dejar pruebas enfocadas (`only`, `fit`, `fdescribe`); agregar `eslint-disable` ni comentarios que apaguen controles; cambiar la configuración del lint, de las pruebas o de Vite, ni agregar dependencias.
  Cómo comprobarlo: `git status`, `git diff HEAD` de todo el bloque y la sección "Señales del script". Toda línea cambiada o borrada en una prueba que ya existía es de una ajustable de la instrucción.
- C91: `npx eslint .` termina con 0 errores y 0 avisos, y el texto visible está en español con tildes y tuteo, sin detalles de implementación.
- C92: `node <detector de diseño>/detect.mjs --json <archivos>` sobre los archivos de interfaz que cambió el bloque no reporta hallazgos nuevos frente a `HEAD`, salvo los que pide la maqueta aprobada (letra condensada en mayúsculas, negro sobre naranja).
  Cómo comprobarlo: correrlo sobre cada archivo y sobre su versión de `HEAD` copiada a la carpeta de pruebas del verificador. En un archivo nuevo, todo hallazgo cuenta.
