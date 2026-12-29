# Etapa 30: portada nueva

Estado: **en curso** (plan aprobado por Miguel el 28-12-2026). Responsable: Miguel Medina. Issue: #106. Rama: `feat/portada-nueva`, un solo PR.

## Qué se pidió

Quitar los tres heros por deporte, dejar un solo video de fondo con un gancho central para reservar, agregar un resumen de servicios y después los eventos y la ubicación, con un aspecto más profesional. Miguel vio tres maquetas y eligió la B, "cartel de los tres deportes" (`referencia/maqueta.html`, `referencia/computador.webp` y `referencia/celular.webp`).

## Decisiones

- **El video se reproduce solo** y no va ligado al scroll. Dura 9,08 s y su final enlaza con el inicio. Hay dos versiones: 1280×720 (4 MB) y recorte vertical de 480×720 (1,7 MB). Los tres videos de antes suman 18 MB a 720p.
- **El deporte activo sigue al video.** Al elegir un deporte en la barra, el video salta a su tramo y se queda en él. "Reservar cancha" abre el deporte que se ve.
- **Botón de pausa** en el video: dura más de 5 segundos y arranca solo (WCAG 2.2.2).
- **La letra del cartel va en el repositorio** (Sofia Sans, licencia OFL, 55 KB), sin dependencias nuevas.
- **Los colores de los campos** (`colorCampo`) viven en `src/data/deportes.js`. Los de acento no cambian: los usa la página de reserva.
- **La página de reserva no cambia**, salvo el menú, que es el mismo en las dos páginas.
- Salen `AccordionGallery` y las cifras de `EventoCTA`: el resumen de servicios ya dice lo mismo.

## Bloques

| Bloque | Nivel | Qué hace | Ola |
|---|---|---|---|
| `b0-base` | ligero | Letra, tokens, `colorCampo` y textos por deporte, `precioDesde`, `estiloCampo` y el hueco de `ResumenServicios` | 1 |
| `p1-portada` | normal | `HeroPortada`, tramos del video y `PaginaInicio` | 2 |
| `n1-menu` | normal | `Navbar` nuevo, con menú desplegable en celular | 2 |
| `s1-servicios` | normal | `ResumenServicios` | 2 |
| `e1-eventos-ubicacion` | normal | `EventoCTA`, `Ubicacion` y `Footer` | 2 |
| `l1-limpieza` | normal | Quita los heros viejos, sus videos y lo que queda sin uso; documentación y README | 3 |

Los cuatro de la ola 2 van a la vez, cada uno en su copia de trabajo, sin archivos en común. Las capturas del README se hacen al final.

## Verificación

- Un ciclo por bloque, con sus criterios en `bloques/<id>/criterios.md`.
- Sobre la unión: suite completa, lint, build y recorrido sin ventana a 320, 390, 768 y 1440 px, en horizontal bajo, con teclado, con movimiento reducido y con el video fallando.
- Miguel la prueba en su computador y su celular antes de fusionar.

## Fuera de esta etapa

El rediseño de la página de reserva con el estilo nuevo.
