# Reporte — etapa 29: mejoras en celular

Estado: **en pausa el 28-12-2026** por el límite de uso. El código de los cinco trabajos está terminado; faltan las últimas comprobaciones, los PR y la prueba de Miguel.

## Dónde quedó cada trabajo

| Bloque | Issue | Rama | Estado |
|---|---|---|---|
| `v1` | #96 | `perf/videos-verticales` | Código listo. Sin PR |
| `c1` | #73 | `fix/chat-reserva-descartada` | Código listo. Sin PR |
| `i1` | #97 | `fix/menu-inicio-celular` | Código listo. Sin PR |
| `r1` | #98 | `feat/barra-confirmar-reserva` | Código listo. Sin PR |
| — | #99 | `chore/actualizar-ws` | PR #100 abierto, sin revisar |

La rama `prueba/etapa-29` junta los cinco, sin conflictos. Es solo para probar: no se fusiona.

## Comprobado con todo junto

- 739 pruebas (45 archivos), lint sin avisos y build.

Comprobado antes de sumar la barra de la reserva:

- PC: 22 paradas con rueda y teclado, idénticas a las de `main`.
- Dedo: los 8 recorridos entre heros, el enlace a Eventos y el giro del celular, que cambia el video y no descuadra la página.
- Menú: de 122 a 100 px a 390 px de ancho, en dos filas y con áreas de 44 px; en horizontal ya no tapa el título.

## Falta, en este orden

1. En el navegador, a 360 y 390 px: la barra de la reserva (cancha y cumpleaños, «Continuar», «Confirmar», botón del chat encima), los días con «N libres», «bloqueado» y «completo», y el botón «Agregar al evento».
2. En dos pestañas: el choque de una reserva hecha desde el chat, con `/api/chat` simulado para no gastar cuota.
3. Repetir la medición del atraso del video a 5 y 8 Mbps con la rama conjunta.
4. Abrir los PR de `v1`, `c1`, `i1` y `r1`, y pedir la revisión de los cinco. La cuota semanal de Gemini se renueva el 29-12 a las 10:50 a. m.
5. Levantar un servidor en la red local con `prueba/etapa-29`, para que Miguel pruebe en su PC y su celular.
6. Pedirle un solo permiso para fusionar. Antes de fusionar, volver a correr la suite completa.
7. Después: `npm install` en el checkout por el cambio de `ws`, comprobar producción, completar este reporte y borrar `prueba/etapa-29` y las copias de trabajo. Su `node_modules` es un enlace: se quita el enlace primero.

## Límites conocidos

- Con teclado, «Mis reservas» recibe el foco después de los enlaces, aunque se ve en la primera fila.
- Si otra persona ocupa la hora justo antes de tocar «Confirmar» en la barra, el error se muestra arriba, en el formulario.
- En la página de torneo en PC, los encabezados saltan de `h2` a `h4`. Es anterior a esta etapa.
- Falta probar en un iPhone.

## Escapes

Ninguno hasta ahora. El bloque `v1` agotó sus rondas por un error del encargo: faltaba autorizar una prueba vieja que contaba dos fuentes de video. Se actualizó a mano.

## Scripts de comprobación

En `revision/`, para Edge con `puppeteer-core` instalado aparte: `probar.mjs` (PC y dedo), `traza.mjs` (paso entre heros), `medir.mjs` (atraso del video), `menu.mjs`, `giro.mjs` y `usab.mjs`. `paradas-pc-main.txt` son las paradas de referencia.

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
