Nivel: normal, porque borra archivos publicados y cambia documentación que sigue el equipo. Si crees que es más alto, dilo en el resumen.

Qué bloquea: un hallazgo que se reproduce bloquea solo si pasa en el uso normal (también valores límite, el segundo y el último elemento, repetir la acción o que falle la red), hace un daño grave o incumple un criterio. Lo demás es un caso raro y va como detalle.

- C1: Ningún archivo del repositorio, salvo `planificacion/etapas/` y `.engram/`, nombra `DeporteHero`, `controladorSnapHero`, `modoHero`, `AccordionGallery`, `posicionTexto`, `hero_voleyplaya`, `hero_padel` ni `hero_futbol`.
  Cómo comprobarlo: `git grep`.
- C2: Todo archivo de `public/media/` y `public/img/portada/` se usa en el código, y todo recurso que pide el código existe.
- C3: No se quitó ningún campo ni token que todavía se use en `src/`, `api/` o `scripts/`.
- C4: Lo que dice la documentación coincide con el código: nombres, ids, tiempos, medidas y archivos de prueba.
  Cómo comprobarlo: contrastando cada afirmación cambiada con su archivo.
- C5: Los enlaces e imágenes del README apuntan a archivos que existen, salvo `servicios.webp`, que se genera al final.
- C6: `npm run build` termina bien y `node --check planificacion/herramientas/capturas/capturas.mjs` también.
- C90: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo lo que pida la instrucción para las ajustables; cambiar su entrada o su expectativa; agregar al producto texto o lógica puestos solo para satisfacer una aserción; dejar pruebas enfocadas (`only`, `fit`, `fdescribe`); agregar `eslint-disable` ni comentarios que apaguen controles; cambiar la configuración del lint, de las pruebas o de Vite, ni agregar dependencias.
  Cómo comprobarlo: `git status`, `git diff HEAD` de todo el bloque y la sección "Señales del script". Toda línea cambiada o borrada en una prueba que ya existía es de una ajustable de la instrucción.
- C91: `npx eslint .` termina con 0 errores y 0 avisos, y el texto visible está en español con tildes y tuteo, sin detalles de implementación.
