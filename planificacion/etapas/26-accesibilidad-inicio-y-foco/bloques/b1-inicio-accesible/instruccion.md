[MODO EJECUTOR]

# Base común para las instrucciones de agy — Sportify

Eres el desarrollador de un bloque del proyecto Sportify (proyecto final de
Lenguajes para la Web, Universidad Surcolombiana): página de un local
deportivo para reservar canchas de vóley playa, pádel y fútbol, con torneos,
cumpleaños, eventos especiales y un chatbot.

- Stack fijo: React + Vite, Foundation (foundation-sites), GSAP con
  ScrollTrigger, sin base de datos (estado de React + localStorage + JSON
  semilla), chatbot con Gemini detrás de una función de Vercel (`/api/chat`).
- La guía completa del proyecto está en `AGENTS.md` (raíz, versionado): léela
  antes de empezar y respétala. La parte del plan que te toca va copiada en tu
  tarea.
- Todo el texto en español, con tildes correctas y tuteo neutro (nada de
  voseo).
- **No hagas commits ni push**, ni cambies ramas. Solo edita los archivos que
  tu tarea permite.
- **Nunca imprimas ni copies el valor de una API key o secreto** (`.env`,
  `.env.local`).
- No ejecutes `npm run dev`, `vercel dev` ni `npm run preview` a la vez: el
  equipo tiene poca RAM.
- Al terminar, responde con un resumen de qué archivos cambiaste.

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

## Criterios de aceptación

Nivel: normal, porque cambia animaciones y foco de tres componentes y agrega una función al controlador del scroll. Si crees que es más alto, dilo en el resumen.

Qué bloquea: lo que pasa en el uso normal (también valores límite, repetir la acción, el primer y el último elemento), un daño grave o un criterio sin cumplir. Un caso raro es un detalle y no bloquea.

- C1: Al montar el inicio con movimiento normal, ningún título, enlace, panel ni iframe de los heros, Eventos y Ubicación queda en `visibility: hidden`.
  Cómo comprobarlo: pruebas y `navegador.mjs` (el árbol accesible trae los 5 títulos).
- C2: `mostrarHeroEnfocado(seccion)` cancela la reproducción o el deslizamiento en curso, lleva el scroll al reposo de ese hero y devuelve `true`. Con una sección sin registrar devuelve `false`.
  No debe: mover el scroll cuando devuelve `false`.
- C3: Al enfocar el botón de un hero con opacidad menor que 1, o mientras ese hero se reproduce, se llama a `mostrarHeroEnfocado`. Con el texto ya visible y quieto no se mueve el scroll.
  Cómo comprobarlo: pruebas, incluidas dos operaciones seguidas (foco en el segundo hero y después en el primero).
- C4: Con opacidad 0 el bloque del hero tiene `pointer-events: none`, también al montar; al volver a verse, recupera los clics.
- C5: En Eventos y Ubicación, si el foco entra antes de que termine la animación de entrada, el elemento con el foco queda con opacidad 1 de inmediato.
  No debe: cambiar la animación cuando no hay foco ni quitar `toggleActions`.
- C6: Las cifras de Eventos exponen al lector solo el valor final, una vez cada una, también mientras el conteo va en 0.
- C7: Con movimiento reducido no se crean animaciones ni se agregan listeners de foco, y todo está visible.
- C8: Al desmontar no quedan listeners, animaciones ni estilos en línea nuevos.
- C9: `navegador.mjs` termina con código 0: Tab y Shift+Tab en 1440×900 y 390×844, foco durante un video y recorrido con la rueda con las mismas paradas de antes.
  Cómo comprobarlo: `node "<carpeta del bloque>/navegador.mjs"` desde la raíz del repositorio.
- C10: Las pruebas de quienes usan estos componentes siguen pasando: `PaginaInicio.test.jsx` y `App.test.jsx`.
- C11: `npm run lint` termina sin errores ni avisos.
- C12: El README y `docs/agentes/pagina-reserva.md` describen el comportamiento nuevo sin contradecir el código.
- C13: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo los cambios exactos de las dos pruebas ajustables; dejar pruebas enfocadas; agregar `eslint-disable`; cambiar configuración ni dependencias; agregar al producto lógica puesta solo para una prueba.
  Cómo comprobarlo: `git status`, `git diff HEAD` y la sección "Señales del script" de `verificacion.md`.
