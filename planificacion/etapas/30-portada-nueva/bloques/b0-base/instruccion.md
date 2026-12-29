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

---

# Bloque b0: base compartida de la portada nueva (issue #106)

## Objetivo

Dejar listo lo que usarán a la vez los otros bloques: letra, colores, textos por deporte y dos funciones. La página se ve igual que hoy al terminar.

## Rutas

Permitidas: `src/fuentes.css` (nuevo), `src/main.jsx`, `src/App.css`, `src/data/deportes.js`, `src/data/deportes.test.js`, `src/lib/precios.js`, `src/lib/precios.test.js`, `src/lib/canchas.js`, `src/lib/canchas.test.js`, `src/components/servicios/ResumenServicios.jsx` (nuevo). Los archivos de `src/assets/fuentes/` ya están: no los toques.

## Qué hacer

1. `src/fuentes.css`: dos `@font-face` con `font-display: swap`, importado en `src/main.jsx` antes de `./index.css`:
   - `'Sofia Sans Extra Condensed'`, peso 900, `./assets/fuentes/sofia-sans-extra-condensed-900.woff2`.
   - `'Sofia Sans'`, `font-weight: 1 1000`, `./assets/fuentes/sofia-sans-variable.woff2`.
   No cambies la letra de `body`: la página de reserva sigue igual.
2. Tokens en `:root` de `src/App.css`, con un comentario que diga que son de la portada:
   ```css
   --portada-tinta: #0e1216;
   --portada-papel: #ffffff;
   --portada-marca: #f16c13;
   --portada-marca-activa: #ff8534;
   --portada-sobre-marca: #1b0c02;
   --fuente-cartel: 'Sofia Sans Extra Condensed', 'Arial Narrow', Arial, sans-serif;
   --fuente-portada: 'Sofia Sans', -apple-system, 'Segoe UI', Roboto, Arial, sans-serif;
   ```
3. `src/data/deportes.js`: agrega a cada deporte, sin quitar nada:
   - `nombrePortada`: `'Vóley playa'`, `'Pádel'`, `'Fútbol'`.
   - `colorCampo`: vóley `'#f2b84b'`, pádel `'#1557c7'`, fútbol `'#1f7a45'`.
   - `resumen`: vóley "Tres canchas de arena con red reglamentaria y postes con protección."; pádel "Tres pistas de cristal templado y césped azul, con rebote uniforme e iluminación LED."; fútbol "Una cancha de fútbol 11 y dos de fútbol 7, con césped sintético e iluminación para jugar de noche."
4. `src/lib/precios.js`: `precioDesde(canchas, slug)` devuelve `{ precio, varia }`: el `precioHora` más bajo de las canchas de ese deporte y si hay más de un precio distinto. Sin canchas de ese deporte, `canchas` vacío o que no sea arreglo, devuelve `null`. Y `textoPrecioDesde(canchas, slug)`: `'$45.000 la hora'` si no varía, `'desde $100.000 la hora'` si varía, `''` si es `null`. Usa `formatoPrecioCorto`.
5. `src/lib/canchas.js`: `estiloCampo(color)` devuelve `{ '--campo': color, '--campo-contraste': colorContraste(color) }`. Sin color, usa el mismo respaldo que `estiloAcento`.
6. `src/components/servicios/ResumenServicios.jsx`: por ahora solo `<section id="servicios" />` como componente por defecto. No lo montes en ninguna página: otro bloque lo hace.

## Pruebas

Agrega pruebas de lo nuevo en los archivos de prueba permitidos, sin tocar las que ya existen. No hay pruebas ajustables. Si falla otra prueba que ya existía, corrige el producto; si contradice esta tarea, déjala fallando y nómbrala en tu reporte. Cada rama nueva lleva una prueba que falla sin ella; el verificador las muta todas.

Corre solo `npx vitest run src/data src/lib/precios.test.js src/lib/canchas.test.js` y `npx eslint src`. No levantes servidores ni uses navegador.

## Criterios de aceptación

Nivel: ligero, porque agrega datos, estilos y funciones puras que aún no usa ninguna página. Si crees que es más alto, dilo en el resumen.

Qué bloquea: un hallazgo que se reproduce bloquea solo si pasa en el uso normal (también valores límite, el segundo y el último elemento, repetir la acción o que falle la red), hace un daño grave o incumple un criterio. Lo demás es un caso raro y va como detalle.

- C1: Cada deporte tiene `nombrePortada`, `colorCampo` y `resumen` con los valores exactos de la instrucción, y conserva todos sus campos anteriores.
- C2: `precioDesde` y `textoPrecioDesde` dan, con la semilla real, `$45.000 la hora` (vóley), `$65.000 la hora` (pádel) y `desde $100.000 la hora` (fútbol).
- C3: Con un deporte sin canchas, un arreglo vacío o `undefined`, `precioDesde` da `null` y `textoPrecioDesde` da cadena vacía.
  No debe: lanzar un error ni devolver `Infinity`, `NaN` o "$0".
- C4: `estiloCampo` da el color y un texto con contraste de al menos 4,5:1 sobre cada `colorCampo`.
- C5: `npm run build` termina bien y los dos `.woff2` quedan en `dist/`.
  No debe: cambiar la letra de `body` ni el aspecto de ninguna página.
- C6: Los tokens de `src/App.css` tienen los nombres y valores exactos de la instrucción.
- C90: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo lo que pida la instrucción para las ajustables; cambiar su entrada o su expectativa; agregar al producto texto o lógica puestos solo para satisfacer una aserción; dejar pruebas enfocadas (`only`, `fit`, `fdescribe`); agregar `eslint-disable` ni comentarios que apaguen controles; cambiar la configuración del lint, de las pruebas o de Vite, ni agregar dependencias.
  Cómo comprobarlo: `git status`, `git diff HEAD` de todo el bloque y la sección "Señales del script". Toda línea cambiada o borrada en una prueba que ya existía es de una ajustable de la instrucción.
- C91: `npx eslint .` termina con 0 errores y 0 avisos, y el texto visible está en español con tildes y tuteo, sin detalles de implementación.
