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

# Bloque l1: limpieza y documentación de las reservas nuevas (issue #108)

## Objetivo

Quitar los estilos que quedaron sin uso y dejar la documentación al día. Los otros bloques ya están unidos: el código que ves es el definitivo.

## Rutas

Permitidas: los `.css` de `src/`, `src/data/deportes.js`, `AGENTS.md`, `README.md`, `docs/agentes/pagina-reserva.md`, `torneo.md`, `chatbot.md`, `reservas.md` y `capturas.md`, y `planificacion/herramientas/capturas/capturas.mjs`.

## Qué hacer

1. **Estilos sin uso:** clases que ningún `.jsx` escribe (ojo con las que se arman por partes, como `chatbot__mensaje--${rol}`, y con las de Foundation), variables que nadie lee, reglas repetidas entre archivos y `!important` que ya no ganan nada. Lo dudoso se queda. No cambia nada de lo que se ve.
2. **Comentarios** de los `.css` y de `deportes.js` que describan el tema oscuro, el velo o colores que ya no existen.
3. **`docs/agentes/pagina-reserva.md`:** color por deporte (`colorCampo`, ya no hay `colorAcento`), tokens `--reserva-*` y clase `tema-tiquete` (dónde va y por qué), encabezado, carrusel, visor, tiquete y confirmación, como hoy funcionan. Breve, para quien va a tocar el código.
4. **`torneo.md`, `chatbot.md`, `reservas.md` y `capturas.md`:** solo lo que haya cambiado, y "vóley playa" con tilde.
5. **`AGENTS.md`:** `colorCampo` en la línea de `deportes.js`, "vóley playa" con tilde y la lista de pruebas si hay archivos nuevos. No cambies reglas.
6. **`README.md`:** la página de reserva y la confirmación ya no son de tema oscuro; nombres "Vóley playa 1, 2 y 3"; colores por deporte; textos alternativos de las capturas según el estilo nuevo.
7. **`capturas.mjs`:** ajusta los selectores que ya no existan. No lo ejecutes.

## Pruebas

No hay pruebas ajustables. Si falla una que ya existía, corrige el producto; si contradice esta tarea, déjala fallando y nómbrala en tu reporte.

Corre solo `npx vitest run src/data src/App.test.jsx`, `npx eslint .` y `npm run build`. No levantes servidores ni uses navegador.

## Criterios de aceptación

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
