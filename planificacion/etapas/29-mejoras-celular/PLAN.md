# Etapa 29: mejoras en celular

Estado: **terminada** el 28-12-2026 (plan aprobado por Miguel ese mismo día). Responsable: Miguel Medina.

Cinco trabajos independientes, cada uno con su rama y su PR. Nivel normal en los cuatro primeros; el de `ws` es alto por ser una dependencia de producción.

| Bloque | Issue | Rama | Qué hace |
|---|---|---|---|
| `v1` | #96 | `perf/videos-verticales` | Videos de 480×720 para pantallas verticales |
| `c1` | #73 | `fix/chat-reserva-descartada` | El chat no muestra como confirmada una reserva descartada; foco y texto de ejemplo del panel |
| `i1` | #97 | `fix/menu-inicio-celular` | Menú de dos filas, áreas de 44 px, `h1` del inicio y textos de Mis reservas |
| `r1` | #98 | `feat/barra-confirmar-reserva` | Barra fija con el total y Confirmar, textos y encabezados de la reserva |
| — | #99 | `chore/actualizar-ws` | Actualizar `ws` (sin ciclo, solo `package-lock.json`) |

## Por qué se sentía pesado el scroll

Medido en Edge a 390×844 con el dedo emulado:

- El código no es la causa: con el procesador 6 veces más lento sigue por encima de 90 cuadros por segundo, y quitar los videos apenas cambia algo.
- Cada video pide unos 12 Mbps para ir al ritmo del dedo. Atraso típico: 0,05 s a 20 Mbps, 0,10 s a 8 Mbps (hasta 1,27 s) y 0,81 s a 5 Mbps (hasta 2,10 s).
- Con el recorte vertical, a 5 Mbps baja a 0,05 s (hasta 0,25 s). Los tres videos pasan de 18 MB a 6,7 MB, con un parecido al original (SSIM) igual o mejor que el de los actuales.

## Verificación

- Un ciclo por bloque, a la vez y en copias separadas. Los pares no usan navegador; esa comprobación se hace al final, un bloque a la vez.
- Los cuatro juntos: suite completa, lint, build, recorridos de los heros (dedo y PC), medidas del menú y de la reserva, y el choque del chat en dos pestañas.
- Miguel prueba todo junto en su PC y su celular antes de fusionar.

## Fuera de esta etapa

Contraste del rótulo de color de los heros, vulnerabilidades de dependencias de desarrollo y prueba en iPhone.
