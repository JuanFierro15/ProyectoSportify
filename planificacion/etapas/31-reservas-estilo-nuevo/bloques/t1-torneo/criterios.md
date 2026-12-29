Nivel: normal, porque cambia la navegación del torneo en celular. Si crees que es más alto, dilo en el resumen.

Qué bloquea: un hallazgo que se reproduce bloquea solo si pasa en el uso normal (también valores límite, el segundo y el último elemento, repetir la acción o que falle la red), hace un daño grave o incumple un criterio. Lo demás es un caso raro y va como detalle.

- C1: Los pasos se distinguen en sus cuatro estados (actual, completo, pendiente y bloqueado) sin depender solo del color, en los tres deportes, y caben a 320 px con seis pasos.
- C2: El calendario cumple el punto 2 con 2, 3 y 4 fases, con 1 y con 9 canchas, y con fases completas, vacías y bloqueadas; el texto se lee a 4,5:1.
- C3: Las llaves se leen con 4, 8 y 16 equipos sobre blanco y dentro de `tema-tiquete`: cajas, final, nombres, horas, "Por definir" y líneas (3:1).
  Cómo comprobarlo: seguir cada variable de `Bracket.css` y de los `stroke` en los dos entornos.
- C4: El bracket conserva su ancho fijo y `contain: inline-size`, y no ensancha la página en celular. La animación de las líneas sigue y se limpia al desmontar.
- C5: El asistente del celular cumple el punto 5 en los seis pasos, con el motivo más largo a 320 px, y sigue publicando el alto de su barra. La barra no tapa el final del contenido.
- C6: El diálogo atrapa el foco, se cierra y responde igual que antes, y cabe a 320 px con varios mensajes.
- C7: No cambia ninguna función, texto, id ni orden de foco.
- C8: Cada variable usada en los `.css` cambiados está definida donde se usa, y no quedan colores sueltos que tengan token. `--accent-text` no se usa sobre fondo oscuro.
- C90: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo lo que pida la instrucción para las ajustables; cambiar su entrada o su expectativa; agregar al producto texto o lógica puestos solo para satisfacer una aserción; dejar pruebas enfocadas (`only`, `fit`, `fdescribe`); agregar `eslint-disable` ni comentarios que apaguen controles; cambiar la configuración del lint, de las pruebas o de Vite, ni agregar dependencias.
  Cómo comprobarlo: `git status`, `git diff HEAD` de todo el bloque y la sección "Señales del script". Toda línea cambiada o borrada en una prueba que ya existía es de una ajustable de la instrucción.
- C91: `npx eslint .` termina con 0 errores y 0 avisos, y el texto visible está en español con tildes y tuteo, sin detalles de implementación.
- C92: `node <detector de diseño>/detect.mjs --json <archivos>` sobre los archivos de interfaz que cambió el bloque no reporta hallazgos nuevos frente a `HEAD`, salvo los que pide la maqueta aprobada (letra condensada en mayúsculas, negro sobre naranja).
  Cómo comprobarlo: correrlo sobre cada archivo y sobre su versión de `HEAD` copiada a la carpeta de pruebas del verificador. En un archivo nuevo, todo hallazgo cuenta.
