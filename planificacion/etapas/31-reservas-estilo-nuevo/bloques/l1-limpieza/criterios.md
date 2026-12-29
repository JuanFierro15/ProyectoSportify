Nivel: ligero, porque solo quita estilos sin uso y actualiza documentos. Si crees que es más alto, dilo en el resumen.

Qué bloquea: un hallazgo que se reproduce bloquea solo si pasa en el uso normal (también valores límite, el segundo y el último elemento, repetir la acción o que falle la red), hace un daño grave o incumple un criterio. Lo demás es un caso raro y va como detalle.

- C1: Ningún archivo, salvo `planificacion/etapas/`, `.engram/`, `odd/` y las pruebas que comprueban su ausencia, nombra `colorAcento`, `--eventos-fondo`, `--reserva-sobre-acento`, `vista-canchas__encabezado-velo` ni "voley playa" sin tilde (ids, slugs, claves y nombres de archivo no cuentan).
  Cómo comprobarlo: `git grep -i`.
- C2: No se quitó ninguna clase ni variable que todavía se use, incluidas las que se arman por partes, las de Foundation y las que llegan en línea.
  No debe: cambiar qué regla gana en ningún elemento que exista.
  Cómo comprobarlo: buscar cada clase y variable borrada en `src/`, y comparar el CSS compilado de `HEAD` con el nuevo.
- C3: Lo que dice la documentación coincide con el código: nombres, tokens, medidas y archivos.
- C4: Los enlaces e imágenes del README apuntan a archivos que existen. `AGENTS.md` conserva todas sus reglas.
- C5: `npm run build` termina bien y `node --check planificacion/herramientas/capturas/capturas.mjs` también.
- C90: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo lo que pida la instrucción para las ajustables; cambiar su entrada o su expectativa; agregar al producto texto o lógica puestos solo para satisfacer una aserción; dejar pruebas enfocadas (`only`, `fit`, `fdescribe`); agregar `eslint-disable` ni comentarios que apaguen controles; cambiar la configuración del lint, de las pruebas o de Vite, ni agregar dependencias.
  Cómo comprobarlo: `git status`, `git diff HEAD` de todo el bloque y la sección "Señales del script". Toda línea cambiada o borrada en una prueba que ya existía es de una ajustable de la instrucción.
- C91: `npx eslint .` termina con 0 errores y 0 avisos, y el texto visible está en español con tildes y tuteo, sin detalles de implementación.
