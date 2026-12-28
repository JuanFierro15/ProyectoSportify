# Reporte — etapa 29: mejoras en celular

Estado: **terminada** el 28-12-2026. Los cinco trabajos están en producción.

## Dónde quedó cada trabajo

| Bloque | Issue | Rama | Estado |
|---|---|---|---|
| `v1` | #96 | `perf/videos-verticales` | PR #101, `7865e08` |
| `c1` | #73 | `fix/chat-reserva-descartada` | PR #102, `ad1d1d1` |
| `i1` | #97 | `fix/menu-inicio-celular` | PR #103, `b517d07` |
| `r1` | #98 | `feat/barra-confirmar-reserva` | PR #104, `0054b61` |
| — | #99 | `chore/actualizar-ws` | PR #100, `11d2243` |

La rama `prueba/etapa-29` juntó los cinco solo para probar y no se fusionó. Después de fusionar los PR, `main` quedó idéntica a ella.

## Comprobado con todo junto

- 739 pruebas (45 archivos), lint sin avisos y build.

Comprobado antes de sumar la barra de la reserva:

- PC: 22 paradas con rueda y teclado, idénticas a las de `main`.
- Dedo: los 8 recorridos entre heros, el enlace a Eventos y el giro del celular, que cambia el video y no descuadra la página.
- Menú: de 122 a 100 px a 390 px de ancho, en dos filas y con áreas de 44 px; en horizontal ya no tapa el título.

Comprobado el 28-12 con los cinco trabajos juntos, en el navegador:

- **Barra de la reserva** (`barra.mjs`), a 360 y 390 px, en cancha y cumpleaños: total igual al del resumen con 1, 2 y 3 horas; «Continuar» lleva a invitados, nombre y teléfono; dos toques en «Confirmar» crean una sola reserva; el botón del chat queda encima y el pie no se tapa. «Agregar al evento» mide 44 px.
- **Días** (`dias.mjs`): «N libres», «completo» y «bloqueado» caben a 360 px. El más justo es «bloqueado», con 1,9 px a cada lado.
- **Choque del chat** (`choque.mjs`), en dos pestañas y con `/api/chat` simulado: la reserva deja de verse como confirmada, con el comprobante abierto o cerrado, y sigue así al recargar.
- **Atraso del video** (`medir.mjs`, procesador 4 veces más lento): a 5 Mbps, 0,06 s típico y 0,27 s en el peor 5 % (antes 0,81 y 2,10); a 8 Mbps, 0,05 y 0,09 s (antes 0,10 y 1,27).

## Revisión de los PR

Una ronda por PR, sin bloqueantes. Las del #103 y el #104 se lanzaron dos veces: la primera se cortó sin veredicto porque el revisor pidió algo que no tenía permitido (la terminal en una, leer un archivo en la otra). El encargo ahora trae los commits escritos y dice qué se puede leer.

- **#103:** Firefox atenúa el texto de ejemplo de «Mis reservas». Se corrigió con `opacity: 1` y se volvieron a correr las pruebas, el lint y el build con todo junto.
- **Se dejan como están:** en un monitor vertical muy grande, cruzar la proporción 2/3 recarga el video sin necesidad (#101); a 641 px el menú tiene entre 11 y 17 px de margen (#103).

## Publicación

Miguel dio el permiso para fusionar el 28-12-2026. Comprobado en https://proyecto-sportify.vercel.app:

- Sirve los mismos archivos JS y CSS que la versión de prueba, y los nueve videos responden.
- Barra de la reserva a 390 px (`barra.mjs`, modo cancha): todo en verde.
- `/api/chat` responde con el `ws` nuevo: 405 a un GET y el caso `ubicacion` de `probar-chat.mjs` pasa.

El `package-lock.json` cambió: cada quien corre `npm install` después de actualizar `main`.

## Límites conocidos

- Con teclado, «Mis reservas» recibe el foco después de los enlaces, aunque se ve en la primera fila.
- Si otra persona ocupa la hora justo antes de tocar «Confirmar» en la barra, el error se muestra arriba, en el formulario.
- En la página de torneo en PC, los encabezados saltan de `h2` a `h4`. Es anterior a esta etapa.
- Falta probar en un iPhone.

## Escapes

Ninguno. El bloque `v1` agotó sus rondas por un error del encargo: faltaba autorizar una prueba vieja que contaba dos fuentes de video. Se actualizó a mano.

## Scripts de comprobación

En `revision/`, para Edge con `puppeteer-core` instalado aparte: `probar.mjs` (PC y dedo), `traza.mjs` (paso entre heros), `medir.mjs` (atraso del video), `menu.mjs`, `giro.mjs`, `usab.mjs`, `barra.mjs`, `dias.mjs` y `choque.mjs`. `paradas-pc-main.txt` son las paradas de referencia.

## Métricas del ciclo


| Bloque | Estado | Implementó | Rondas | Intentos | Entrada | Caché | Salida | USD | Duración |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| c1-chat | APROBADO | sonnet@high | 1 | 1 | 284 k | 3,2 M | 73 k | 3,37 | 20 min |
| i1-menu-inicio | APROBADO | sonnet@high | 0 | 1 | 211 k | 1,6 M | 50 k | 2,18 | 9 min |
| r1-barra-reserva | APROBADO | sonnet@high | 1 | 1 | 454 k | 7,4 M | 102 k | 5,16 | 26 min |
| v1-videos-verticales | ESCALADO (NO_CONVERGE) | sonnet@high | 2 | 1 | 259 k | 3,8 M | 59 k | 2,94 | 16 min |

### Resumen

- Bloques: 4
- Aprobados: 3 (r0: 1, r1: 2)
- Escalados: 1 (NO_CONVERGE: 1)
- Errores: 0
- Otros: 0
- Relanzados: 0
- Tokens: 1,2 M de entrada, 16,0 M de caché, 284 k de salida
- USD: 13,66
- Duración: 71 min

### Por modelo

| Modelo | Turnos | Entrada | Caché | Salida | USD |
| --- | --- | --- | --- | --- | --- |
| claude:opus | 8 | 601 k | 6,9 M | 128 k | 8,77 |
| claude:sonnet | 8 | 607 k | 9,1 M | 155 k | 4,88 |
