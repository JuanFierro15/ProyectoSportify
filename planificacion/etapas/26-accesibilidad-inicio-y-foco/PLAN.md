# Etapa 26: accesibilidad del inicio, foco y errores

Estado: **en curso** (plan aprobado por Miguel el 27-12-2026). Responsable: Miguel Medina.

Issues: #88 (inicio) y #89 (foco y errores). Un PR por issue.

## Qué se pidió y qué hay hoy

Una revisión de usabilidad, accesibilidad y rendimiento encontró que quien navega con teclado o lector de pantalla no encuentra casi nada del inicio y se pierde al confirmar o cancelar:

- `DeporteHero.jsx`, `EventoCTA.jsx` y `Ubicacion.jsx` animan con `autoAlpha: 0`, que deja el contenido en `visibility: hidden` hasta bajar con scroll. Al cargar, el lector solo encuentra 1 de los 5 títulos y Tab salta del primer botón al footer.
- Al confirmar una reserva o cancelarla en Mis reservas, el elemento con el foco se desmonta y el foco vuelve al `<body>`.
- Los errores de `MisReservas.jsx` no tienen `aria-invalid` ni `aria-describedby`.

## PR 1: contenido del inicio siempre accesible (#88)

Rama `fix/inicio-accesible-teclado`. Bloque `b1`. Nivel normal: toca el scroll de los heros.

- Animar `opacity` en vez de `autoAlpha` en los tres componentes.
- Heros: al llegar con Tab a un botón oculto, o durante la reproducción, la página va al punto de reposo de ese hero (`mostrarHeroEnfocado` en `controladorSnapHero.js`).
- Heros: el texto transparente no recibe clics del mouse.
- Eventos y Ubicación: si el foco entra antes de la animación, el contenido aparece de inmediato.
- Cifras de Eventos: el lector lee siempre el valor final.

## PR 2: foco y errores al reservar y cancelar (#89)

Rama `fix/foco-confirmacion-mis-reservas`. Bloque `b2`. Nivel normal: no cambia reglas de reserva ni datos guardados.

- Al confirmar, el foco va al título «Reserva confirmada». En el chat no cambia nada.
- Mis reservas, errores: `aria-invalid`, mensaje asociado al campo y foco en el primer campo con error.
- Mis reservas, cancelar: el foco pasa a la pregunta de confirmación; con «No» vuelve a «Cancelar reserva» y con «Sí» va al mensaje de éxito.
- Mis reservas, búsqueda: se anuncia también «No encontramos reservas».

## Prototipo

El riesgo era que el foco chocara con el scroll automático de los heros. Se probó en un build real, a 1440×900 y 390×844: con Tab, Shift+Tab, Tab cada 40 ms y durante un video, el foco llega a los 3 heros, Eventos, «Cómo llegar» y el mapa con el elemento a la vista, y el lector encuentra los 5 títulos.

## Verificación

- Pruebas nuevas que fallen antes del cambio; se ajustan las de `DeporteHero.test.jsx` que exigen `visibility: hidden`.
- Recorrido en navegador con Tab y Shift+Tab, en escritorio y celular.
- La rueda, el toque y el movimiento reducido siguen igual.
- Suite completa, lint y build antes de cada PR. README y `docs/agentes/pagina-reserva.md` al día.

## Fuera de esta etapa

Peso de videos y mapa, menú en celular, letra pequeña, contraste, `h1` del inicio, foco del chat y duración del scroll de los heros.
