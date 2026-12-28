# Bloque b1: contenido del inicio siempre accesible (issue #88)

## Objetivo

Al cargar el inicio, casi todo el contenido está en `visibility: hidden` porque GSAP anima `autoAlpha`. El teclado y los lectores de pantalla no lo encuentran. El contenido tiene que existir siempre y, si el foco entra a algo que aún no se ve, tiene que verse. Lo que ve quien usa mouse o toque no cambia.

En la carpeta de este bloque está `prototipo.patch`: un prototipo ya probado en el navegador. Úsalo como base (`git apply`), revísalo y complétalo: le faltan los puntos 4 y 5, las pruebas, los comentarios y la documentación.

## Rutas

Permitidas: `src/components/hero/**`, `src/components/eventos/**`, `src/components/ubicacion/**`, `README.md`, `docs/agentes/pagina-reserva.md`. Nada más.

## Qué hacer

1. `DeporteHero.jsx`, `EventoCTA.jsx` y `Ubicacion.jsx`: `opacity` en vez de `autoAlpha` en las animaciones de scroll. Mismos valores, tiempos y disparadores.
2. `controladorSnapHero.js`: exportar `mostrarHeroEnfocado(seccion)`. Busca el hero registrado, cancela lo que esté en curso (`cancelar()`), lleva el scroll a `reposoDeTramo(hero.st)`, actualiza `ScrollTrigger` y deja el video en reposo (`pausarEnReposo`). Devuelve `true` si lo hizo y `false` si la sección no está registrada o no hay reposo.
3. `DeporteHero.jsx`, solo con `no-preference`:
   - Al recibir `focusin` en `.deporte-hero__bloque`, llamar `mostrarHeroEnfocado(seccion)` si ese hero se está reproduciendo o si la opacidad del bloque es menor que 1. Si el texto ya se ve quieto, no mover el scroll.
   - Con opacidad 0, el bloque lleva `pointer-events: none`; con cualquier otra, nada. Debe quedar bien también al montar, antes del primer scroll.
   - Limpiar el listener y el estilo al desmontar.
4. `EventoCTA.jsx` y `Ubicacion.jsx`, solo con `no-preference`: si el foco entra a un elemento cuya animación de entrada no ha terminado, esa animación pasa a su estado final de inmediato, y sigue visible mientras el foco esté ahí. Cuidado con `toggleActions: 'play none none reverse'`, que se conserva. Limpiar los listeners al desmontar.
5. `EventoCTA.jsx`, cifras: el número animado va en un `<span aria-hidden="true">` y al lado un `<span className="show-for-sr">` con el valor final fijo. La cifra de texto (horario) no cuenta y queda como está. El lector lee cada valor una sola vez.
6. Actualizar los comentarios del código que nombren `autoAlpha`, y `docs/agentes/pagina-reserva.md` y la sección "Accesibilidad y rendimiento" del README con una frase corta cada uno.

## Pruebas

- `DeporteHero.test.jsx`, ajustables: solo las dos pruebas "anima fade y escala sobre .deporte-hero__bloque y los limpia al desmontar" y "con textoVisibleAlInicio arranca visible en progreso 0…". Cambio exacto: `vars.autoAlpha` pasa a `vars.opacity`, y la aserción `visibility` `toBe('hidden')` pasa a `not.toBe('hidden')` más `pointerEvents` `'none'`. El resto de esas pruebas queda igual.
- Nuevas: `mostrarHeroEnfocado` en `controladorSnapHero.test.js`; foco y `pointer-events` en `DeporteHero.test.jsx`; `EventoCTA.test.jsx` y `Ubicacion.test.jsx` (archivos nuevos).
- Cada rama nueva o cambiada lleva una prueba que falla sin ella; el verificador las muta todas.
- Si falla otra prueba que ya existía, no la toques: corrige el producto. Si contradice esta tarea, déjala fallando y nómbrala en tu reporte.
- Corre solo las pruebas de estos archivos: `npx vitest run src/components/hero src/components/eventos src/components/ubicacion`. Después, `npm run lint`.
- Navegador: `node "<carpeta de este bloque>/navegador.mjs"`, corrido desde la raíz del repositorio. Compila aparte y recorre el inicio en unos 45 s. Termina con código 0 si todo pasa.
