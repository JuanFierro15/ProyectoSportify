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

# Bloque i1: menú e inicio en celular (issue #97)

## Objetivo

Que el menú del inicio en celular ocupe dos filas, no tape el título en horizontal y tenga áreas táctiles de 44 px, y que los textos de "Mis reservas" se lean. En PC (desde `64em` y con más de 480 px de alto) la página se ve igual que hoy.

## Medido hoy

- 390×844 y 360×740: el menú mide 122 px en tres filas (logo; cuatro enlaces de 29 px de alto; "Mis reservas" sola, de 39×32).
- 844×390: el menú mide 109 px en dos filas y tapa el título del primer hero, que empieza a 32 px del borde.
- Botón "Ver canchas" de los heros en celular: 32 a 34 px de alto.
- Texto de ejemplo de "Mis reservas": contraste 1,6:1. El mensaje de error (`.form-error`) se monta sobre el borde inferior del campo.

## Rutas

Permitidas: `src/components/layout/Navbar.css`, `src/components/layout/Navbar.jsx`, `src/components/layout/Navbar.test.jsx`, `src/components/layout/MisReservas.css`, `src/components/layout/PaginaInicio.jsx`, `src/components/layout/PaginaInicio.test.jsx`, `src/components/hero/DeporteHero.css`, `docs/agentes/pagina-reserva.md`. Nada más. No toques `DeporteHero.jsx`.

## Qué hacer

1. **Celular vertical (hasta 640 px):** primera fila, logo a la izquierda y "Mis reservas" a la derecha; segunda fila, los cuatro enlaces. Alto total de 104 px como máximo. Todos los enlaces y el botón miden al menos 44 px de alto, y "Mis reservas" al menos 44 de ancho. Debe caber en 320 px sin desplazamiento horizontal. Vale para las variantes transparente, clara y de reserva, que hoy tienen reglas separadas: unifícalas si queda más simple. El orden del foco sigue siendo lógico y no se duplica ningún control.
2. **Entre 641 px y `64em`:** logo y los cinco controles en una sola fila, sin partirse, y de 44 px de alto. Reduce espacios o letra (mínimo 14 px) si hace falta.
3. **Ventanas bajas (hasta 480 px de alto, horizontal):** el texto del hero empieza debajo del menú y cabe en la pantalla. Puedes ocultar la descripción ahí.
4. **"Ver canchas"** de los heros: al menos 44 px de alto en celular, con el mismo aspecto.
5. **"Mis reservas":** texto de ejemplo con contraste de al menos 4,5:1, y mensaje de error separado del campo, sin tocar su borde.
6. **`h1` del inicio:** en `PaginaInicio.jsx`, un `h1` solo para lectores de pantalla (`show-for-sr`), antes del primer hero: "Sportify: reserva canchas de vóley playa, pádel y fútbol". No cambia el diseño ni la altura de la página.
7. `docs/agentes/pagina-reserva.md`: actualiza lo que describa el menú y agrega el `h1`. No toques la viñeta larga de `DeporteHero`, que otra persona edita a la vez.

`#hero-placeholder` y `#eventos` tienen `scroll-margin-top: 80px`: no lo cambies.

## Pruebas

No hay pruebas ajustables. Si falla una que ya existía, corrige el producto; si contradice esta tarea, déjala fallando y nómbrala en tu reporte. Agrega una prueba del `h1` único del inicio. jsdom no calcula el diseño: justifica las medidas con el cálculo de tus reglas (relleno, letra y alto de línea). No uses navegador ni levantes servidores: esa comprobación la hace otra persona al final.

Corre solo `npx vitest run src/components/layout src/App.test.jsx` y `npx eslint src`.

## Criterios de aceptación

Nivel: normal, porque cambia la interfaz sin tocar datos guardados, contratos ni despliegue. Si crees que es más alto, dilo en el resumen.

Qué bloquea: lo que pasa en el uso normal (también valores límite, repetir la acción, el primer y el último elemento), un daño grave o un criterio sin cumplir. Un caso raro es un detalle y no bloquea.

Las medidas en píxeles se comprueban por lectura y cálculo de las reglas CSS; la comprobación en navegador la hace otra persona al final. No levantes navegadores ni servidores.

- C1: Hasta 640 px, en las tres variantes del menú, "Mis reservas" queda en la fila del logo y los cuatro enlaces en la segunda; el alto calculado es de 104 px o menos y nada se desborda a 320 px.
- C2: Todos los enlaces del menú y "Mis reservas" tienen al menos 44 px de alto por debajo de `64em`, y "Mis reservas" al menos 44 de ancho.
- C3: Entre 641 px y `64em`, el menú no se parte en filas y la letra no baja de 14 px.
- C4: Con hasta 480 px de alto, el texto del hero empieza debajo del menú y el botón cabe en la pantalla.
- C5: "Ver canchas" mide al menos 44 px de alto en celular.
- C6: El texto de ejemplo de "Mis reservas" tiene al menos 4,5:1 (calcúlalo con los colores reales) y su error no se monta sobre el campo.
- C7: El inicio tiene un solo `h1`, con el texto pedido y `show-for-sr`; la página de reserva sigue con el suyo y nunca hay dos a la vez.
- C8: Desde `64em` con más de 480 px de alto, ninguna regla nueva cambia el aspecto del menú, los heros ni "Mis reservas", salvo el color del texto de ejemplo y la separación del error.
- C9: El orden del foco es lógico y no hay controles duplicados. Los contornos de foco siguen visibles en las tres variantes.
- C10: `npx vitest run src/components/layout src/App.test.jsx` pasa y `npx eslint src` termina sin errores ni avisos.
- C11: `docs/agentes/pagina-reserva.md` describe el menú y el `h1` sin contradecir el código. No queda CSS sin uso de las reglas reemplazadas.
- C99: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, ni cambiar su entrada o su expectativa; dejar pruebas enfocadas; agregar `eslint-disable`; cambiar configuración o dependencias; agregar al producto lógica puesta solo para una prueba.
  Cómo comprobarlo: `git status`, `git diff HEAD` y la sección "Señales del script" de `verificacion.md`.
