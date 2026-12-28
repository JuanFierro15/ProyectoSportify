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
