# Reporte — etapa 31: reservas con el estilo de la portada

Estado: **en revisión** (29-12-2026). Issue #108, rama `feat/reservas-estilo-nuevo`. Falta que Miguel la pruebe en computador y celular antes de fusionar.

## Qué cambió

| Bloque | Unión | Resultado |
|---|---|---|
| `b0-base` | `867c7e6` | Escaló y lo cerró el coordinador (abajo) |
| `v1-tiquete` | `02b7fce` | Aprobado sin correcciones |
| `t1-torneo` | `72c4378` | Aprobado con 1 corrección |
| `c1-canchas` | `8053de2` | Aprobado con 1 corrección |
| `f1-formulario` | `a26e24a` | Aprobado con 1 corrección |
| `m1-mis-chat` | `20a7218` | Aprobado con 1 corrección |
| `l1-limpieza` | `2b21241` | Aprobado sin correcciones |
| Fotos de vóley | `2e1d05b` | Tres fotos sin playa, de licencia gratuita, aprobadas por Miguel |
| Ajustes de la unión | `0840235`, `2f43eb8`, `0d16f62` | Ver Escapes |
| Capturas del README | último `docs:` | 15 imágenes y el GIF del asistente |

**Por qué escaló `b0-base`:** dos criterios pedían corregir textos en archivos que el bloque no podía tocar (`Footer.jsx`, `instrucciones.js`, `index.html` y la documentación). Los demás se cumplieron. El coordinador corrigió esas líneas y adaptó las descripciones de las tres canchas de vóley a las fotos nuevas.

**Interrupción:** los cinco bloques de la ola 2 arrancaron a la vez y el equipo se quedó sin memoria. No se perdió trabajo: siguieron de a dos, con una nota de continuación. En este equipo, máximo dos ciclos a la vez cuando el verificador abre navegador.

## Comprobado con todo junto

- 681 pruebas en 47 archivos, lint sin avisos y build.
- `revision/auditoria.js`: 92 combinaciones de pantalla, deporte y ancho (320 a 1920 px), con cero hallazgos de contraste, desborde, texto cortado, letra menor de 13 px (sin contar "N libres" en celular), botones pequeños o errores de consola.
- `revision/torneo.js`: un torneo completo hasta la confirmación en 320, 390 y 1440 px.
- `revision/flujos.js`: cancelar con confirmación, cerrar con Escape, foco visible en los primeros 45 controles, hora tomada que sigue reservada al recargar y chat con el servidor caído.
- El asistente se probó con respuestas simuladas, para no gastar la cuota.

## Límites conocidos

- En celular, el botón del asistente puede quedar encima de la flecha "Cancha siguiente" según el desplazamiento; al bajar un poco se separan.
- "N libres" mide 11 px en celular: siete días en una fila no dan para más. Por debajo de 360 px los días van en cuatro columnas.
- Con el celular acostado y la barra del torneo visible, las sugerencias del asistente se ven a medias y hay que desplazarlas.
- Falta probar en un iPhone.

## Escapes

Los encontró la revisión sobre la unión y quedaron corregidos:

- La "×" para quitar una cancha tenía contraste de 3,9:1 (`c1`).
- La letra de los días era de celular también en tableta (`f1`).
- La franja bajo el pie, en celular, tenía otro negro (`b0`), y la barra del torneo tapaba la última línea del pie; esto último ya pasaba antes.

Son de medidas que solo se ven en el navegador, a anchos intermedios: conviene correr la auditoría dentro de cada bloque.

## Métricas del ciclo

| Bloque | Estado | Correcciones | Entrada | Caché | Salida | USD | Duración |
|---|---|---|---|---|---|---|---|
| b0-base | Escalado | 2 | 550 k | 9,3 M | 145 k | 6,53 | 23 min |
| c1-canchas | Aprobado | 1 | 346 k | 5,1 M | 69 k | 4,26 | 20 min |
| f1-formulario | Aprobado | 1 | 390 k | 5,8 M | 73 k | 4,84 | 18 min |
| l1-limpieza | Aprobado | 0 | 329 k | 3,5 M | 44 k | 2,92 | 11 min |
| m1-mis-chat | Aprobado | 1 | 352 k | 4,3 M | 64 k | 4,01 | 13 min |
| t1-torneo | Aprobado | 1 | 378 k | 4,6 M | 65 k | 4,33 | 16 min |
| v1-tiquete | Aprobado | 0 | 252 k | 1,4 M | 26 k | 2,17 | 9 min |

Total: 29,06 USD y 109 minutos de trabajo. No incluye el primer intento de los cinco bloques interrumpidos, que no alcanzó a guardar su consumo.

## Revisión del PR #109

- **Ronda 1:** aprobado, sin bloqueantes. Se corrigieron dos detalles: reglas repetidas de la asignación manual en `Bracket.css` y dos medidas viejas en `docs/agentes/pagina-reserva.md`.
- **Se deja:** si ninguna cancha de un deporte tuviera foto, el texto del encabezado seguiría ocupando solo la mitad izquierda. Hoy todas tienen.

Rigor: nivel normal; ataque no; rondas del ciclo 2 como máximo; rondas de revisión 1; bloqueantes 0.
