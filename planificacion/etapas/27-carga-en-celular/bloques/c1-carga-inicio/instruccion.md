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

# Bloque c1: fotos y caché en celular (issue #92)

## Objetivo

En celular, la página de reserva descarga fotos de 1440 px que no necesita (encabezado, carrusel en pantallas densas y visor cerrado), y la galería de Eventos usa las tres grandes. Hay que pedir la de 720 px sin cambiar cómo se ve la página, y dejar que el navegador guarde los archivos.

## Rutas

Permitidas: `src/components/canchas/VistaCanchas.jsx`, `src/components/canchas/VistaCanchas.test.jsx`, `src/components/eventos/EventoCTA.jsx`, `src/components/eventos/EventoCTA.test.jsx`, `src/components/reactbits/AccordionGallery.jsx`, `src/components/reactbits/AccordionGallery.test.jsx` (nuevo), `vercel.json`, `README.md`, `docs/agentes/pagina-reserva.md`, `docs/agentes/despliegue.md`. Nada más. No se tocan los heros, los videos, el mapa ni `DepthCarousel.jsx`.

## Qué hacer

1. `VistaCanchas.jsx`, encabezado: `<picture>` con `<source media="(min-width: 40em)">` hacia la foto `-lg` y el `<img>` con la de 720 px (`canchaEncabezado.imagen`). El `<img>` conserva sus atributos y su clase.
2. `VistaCanchas.jsx`, carrusel: `TAMANOS_IMAGEN_CARRUSEL` pasa a `(max-width: 639px) 180px, 612px`. El valor de celular es menor que el ancho real a propósito: 720 px cubren hasta 4× y así una pantalla densa no pide la de 1440 px. Explicarlo en su comentario.
3. `VistaCanchas.jsx`, visor: el `<img>` del visor lleva `loading="lazy"`, para que con el diálogo cerrado no se pida.
4. `VistaCanchas.jsx`, precarga de la foto grande de la cancha activa: solo si `window.matchMedia('(min-width: 40em)').matches`. Actualizar su comentario.
5. `AccordionGallery.jsx`: `item.imageLg` opcional. Si llega, el `<img>` va dentro de un `<picture>` con `<source media="(min-width: 64em)" srcSet={item.imageLg}>`. Sin ella, igual que hoy. Anotar el cambio en la cabecera del archivo, con los demás cambios a mano.
6. `EventoCTA.jsx`: la galería recibe `image` (720 px, `cancha.imagen`) e `imageLg` (`imagenGrandeCancha`).
7. `vercel.json`: `headers` con `Cache-Control`: `/assets/(.*)` → `public, max-age=31536000, immutable`; `/img/(.*)` y `/media/(.*)` → `public, max-age=86400`.
8. Documentos: una frase corta en el README (viñeta de las fotos, en "Accesibilidad y rendimiento"), en `docs/agentes/pagina-reserva.md` (página de reserva y `EventoCTA`) y en `docs/agentes/despliegue.md` (la caché, y que una foto o un video que cambia con el mismo nombre puede tardar hasta un día en verse).

## Pruebas

- No hay pruebas ajustables: todas las que existen siguen igual. Las nuevas se agregan a los archivos permitidos.
- Cada rama nueva o cambiada lleva una prueba que falla sin ella; el verificador las muta todas.
- Si falla otra prueba que ya existía, no la toques: corrige el producto. Si contradice esta tarea, déjala fallando y nómbrala en tu reporte.
- Corre solo: `npx vitest run src/components/eventos src/components/reactbits src/components/canchas`. Después, `npm run lint`.
- Navegador: `node "<carpeta de este bloque>/navegador.mjs"`, corrido desde la raíz del repositorio. Compila aparte y tarda menos de un minuto. Termina con código 0 si todo pasa.

## Criterios de aceptación

Nivel: alto, porque cambia las cabeceras de caché del despliegue (`vercel.json`). El resto es elegir el tamaño de las fotos, sin tocar reglas de reserva ni datos guardados.

Qué bloquea: lo que pasa en el uso normal (también valores límite, repetir la acción, el primer y el último elemento), un daño grave o un criterio sin cumplir. Un caso raro es un detalle y no bloquea.

- C1: En celular (hasta 639 px de ancho, densidades 1×, 2×, 3× y 4×), abrir la página de reserva en los tres deportes no pide ninguna foto `-lg`: ni el encabezado, ni el carrusel, ni el visor cerrado, ni la precarga. Tampoco al pasar de tarjeta o de deporte.
- C2: El encabezado usa la foto de 720 px bajo `40em` y la `-lg` desde `40em`, en los modos y deportes que muestran foto. Se ve igual que hoy (mismo recorte y tamaño).
- C3: Desde 640 px, el carrusel elige las fotos como hoy.
- C4: Al abrir el visor se ve la foto grande, en celular y en escritorio, también al cerrarlo y abrir el de otra cancha.
- C5: Desde `40em`, la foto grande de la cancha activa se sigue precargando, como hoy.
- C6: La galería de Eventos usa las fotos de 720 px bajo `64em` y las `-lg` desde `64em`. En cada caso se pide solo un tamaño. Los paneles, sus textos, su foco y la carga diferida siguen igual.
- C7: `AccordionGallery` sin `imageLg` se dibuja como antes.
- C8: `vercel.json` sirve `/assets/*` con `public, max-age=31536000, immutable`, y `/img/*` y `/media/*` con `public, max-age=86400`. `framework`, `functions` y `rewrites` quedan igual, y `/`, `/reservar/*` y `/api/*` no reciben ninguna de esas cabeceras.
- C9: `navegador.mjs` termina con código 0.
  Cómo comprobarlo: `node "<carpeta del bloque>/navegador.mjs"` desde la raíz del repositorio.
- C10: Las pruebas de `eventos`, `reactbits`, `canchas`, `layout` y `App.test.jsx` pasan, y `npm run lint` termina sin errores ni avisos.
- C11: El README, `docs/agentes/pagina-reserva.md` y `docs/agentes/despliegue.md` describen el comportamiento nuevo sin contradecir el código. La cabecera de `AccordionGallery.jsx` anota el cambio hecho a mano.
- C12: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar, cambiar o quitar aserciones a pruebas que ya existían; dejar pruebas enfocadas; agregar `eslint-disable`; cambiar dependencias; agregar al producto lógica puesta solo para una prueba.
  Cómo comprobarlo: `git status`, `git diff HEAD` y la sección "Señales del script" de `verificacion.md`.
