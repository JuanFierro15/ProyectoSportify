Nivel: normal, porque cambia la portada pública sin tocar datos guardados ni contratos. Si crees que es más alto, dilo en el resumen.

Qué bloquea: un hallazgo que se reproduce bloquea solo si pasa en el uso normal (también valores límite, el segundo y el último elemento, repetir la acción o que falle la red), hace un daño grave o incumple un criterio. Lo demás es un caso raro y va como detalle.

- C1: `deporteEnTiempo`, `inicioDeTramo` y `progresoDeTramo` dan lo que pide la instrucción en cada límite exacto (0; 2,17; 5,17; 8,83; 9,083), justo antes de cada uno, y con valores negativos, `NaN` e infinito.
- C2: La portada muestra un solo `h1` visible con "Arma el partido", el texto, el enlace "Reservar cancha" y tres botones de deporte con su precio real.
- C3: "Reservar cancha" abre la reserva del deporte que se ve: cambia al avanzar el video y al elegir uno, y con clic con Ctrl o botón central se comporta como un enlace normal.
- C4: Elegir un deporte salta a su tramo y lo repite; elegir otro cambia; elegir el mismo lo suelta. `aria-pressed` solo es `true` en el elegido.
  Cómo comprobarlo: prueba con varias elecciones seguidas y con el tiempo del video cruzando el final del tramo, incluido el paso del final del video al inicio en pádel.
- C5: El botón de pausa refleja el estado real del video tras `play`, `pause` y un `play()` rechazado, y una pausa de la persona se respeta al salir de la pantalla y volver.
- C6: Con movimiento reducido el video no arranca solo, elegir un deporte no lo pone en marcha y el botón de reproducir funciona. Si la preferencia cambia con la página abierta, se respeta.
- C7: Si el video falla o nunca carga, se ve el póster y elegir deporte y reservar siguen funcionando, sin errores en consola.
- C8: `muted` está puesto en el elemento antes de llamar a `play()`, y hay `playsInline` y `loop`. Al girar entre vertical y horizontal se recarga la fuente y se conservan el deporte elegido y la pausa.
- C9: `--alto-barra-inferior` se publica solo mientras la barra se ve y se quita al salir de la vista y al desmontar.
  No debe: borrar el valor que publique la página de reserva después de cambiar de página.
- C10: Al desmontar no quedan funciones en `gsap.ticker`, observadores ni listeners, también con StrictMode. React no se vuelve a pintar en cada cuadro, solo al cambiar el deporte.
- C11: `PaginaInicio` pone portada, servicios, eventos y ubicación en ese orden. El regreso desde la reserva va a la sección o a la posición guardada, una sola vez, también con StrictMode, y sin esperar al video.
- C12: Los archivos del hero viejo ya no existen y nada los importa. `npm run build` termina bien.
  No debe: borrar los videos viejos ni cambiar `deportes.js`.
- C13: El contraste calculado de los textos sobre el degradado, la barra y el relleno es de al menos 4,5:1 (3:1 en el título), suponiendo un cuadro claro de arena `#c8a878` detrás.
- C14: En 1440×900, 1024×600, 390×844, 320×568 y 844×390 el contenido cabe o la portada crece: nada se corta, se monta bajo el menú ni produce desplazamiento horizontal.
  Cómo comprobarlo: con el cálculo de las reglas CSS; la revisión con navegador se hace al unir.
- C90: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo lo que pida la instrucción para las ajustables; cambiar su entrada o su expectativa; agregar al producto texto o lógica puestos solo para satisfacer una aserción; dejar pruebas enfocadas (`only`, `fit`, `fdescribe`); agregar `eslint-disable` ni comentarios que apaguen controles; cambiar la configuración del lint, de las pruebas o de Vite, ni agregar dependencias.
  Cómo comprobarlo: `git status`, `git diff HEAD` de todo el bloque y la sección "Señales del script". Toda línea cambiada o borrada en una prueba que ya existía es de una ajustable de la instrucción.
- C91: `npx eslint .` termina con 0 errores y 0 avisos, y el texto visible está en español con tildes y tuteo, sin detalles de implementación.
- C92: `node <detector de diseño>/detect.mjs --json <archivos>` sobre los archivos de interfaz que cambió el bloque no reporta hallazgos nuevos frente a `HEAD`, salvo los que pide la maqueta aprobada (letra condensada en mayúsculas, negro sobre naranja).
  Cómo comprobarlo: correrlo sobre cada archivo y sobre su versión de `HEAD` copiada a la carpeta de pruebas del verificador. En un archivo nuevo, todo hallazgo cuenta.
