# Reporte — etapa 30: portada nueva

Estado: **en revisión** (28-12-2026). Issue #106, rama `feat/portada-nueva`. Falta que Miguel la pruebe en computador y celular antes de fusionar.

## Qué cambió

| Bloque | Commits | Resultado |
|---|---|---|
| Video, letra y plan | `e5fb048` | Un video en bucle de 9 s (pádel, fútbol y vóley playa) en dos versiones |
| `b0-base` | `b62cb33`, `04b245d` | Aprobado sin correcciones |
| `s1-servicios` | unión `7342cee` | Aprobado sin correcciones |
| `e1-eventos-ubicacion` | unión `985f417` | Aprobado sin correcciones |
| `n1-menu` | unión `e347a7a` | Aprobado con 1 corrección |
| `p1-portada` | unión `9a014a5` | Aprobado con 1 corrección |
| `l1-limpieza` | unión `7205c58` | Escaló y lo cerró el coordinador (abajo) |
| Ajustes de la unión | `1e9a8dd` | Márgenes, sombra del menú y texto de la portada |
| Capturas del README | `4a78602` | 12 capturas nuevas; salen las de los heros de pádel y fútbol |

**Por qué escaló `l1-limpieza`:** el criterio C1 pedía que ningún archivo nombrara los componentes viejos, y los nombran registros históricos (`planificacion/README.md` y `odd/tasks/`) que el bloque no podía tocar y que no se reescriben. Los demás criterios se cumplieron. El coordinador aceptó esa excepción y corrigió en `AGENTS.md` la regla de `estiloAcento`, que ahora también nombra `estiloCampo`.

## Comprobado con todo junto

- 670 pruebas en 46 archivos, lint sin avisos y build, sobre la unión completa.
- Recorrido en el navegador (`revision/recorrido.js`), sin errores de consola:
  - 320, 390, 768, 1024, 1440 y 1920 px y horizontal de 844×390: nada ensancha la página.
  - El video corre solo y en bucle; elegir un deporte salta a su escena y se queda; la pausa se respeta al salir y volver a la portada.
  - Canchas, Eventos y Ubicación bajan a su sección; ida y vuelta a la reserva con la posición restaurada.
  - Panel del menú con Escape, giro del celular, movimiento reducido, video que no carga y orden del teclado.
- Los márgenes de todas las secciones coinciden en ocho anchos (`revision/bordes.js`).
- Con la letra retrasada 6 s, las animaciones se vuelven a medir y no queda nada oculto.

## Límites conocidos

- El degradado sobre el video es más oscuro que en la maqueta (37 % frente a 22 %) para que el texto se lea sobre la arena clara.
- En ventanas de 320×460 el botón del asistente toca el borde de "Reservar cancha"; al bajar un poco se separan.
- La página de reserva conserva el diseño anterior: es una posible etapa siguiente.
- Falta probar en un iPhone.

## Escapes

Tres errores visuales pasaron los bloques y los encontró el recorrido sobre la unión. Los tres se corrigieron en `1e9a8dd`:

- Eventos, ubicación y pie tenían márgenes distintos a los del menú y los servicios: cada bloque se verificó por separado.
- La sombra del menú tapaba el borde del título en pantallas bajas: menú y portada se hicieron en bloques distintos.
- La frase de la portada dejaba "en línea." solo en la segunda línea.

Los dos primeros son de unión entre bloques: conviene que el bloque base fije los márgenes comunes antes de repartir el resto.

## Métricas del ciclo

| Bloque | Estado | Correcciones | Entrada | Caché | Salida | USD | Duración |
|---|---|---|---|---|---|---|---|
| b0-base | Aprobado | 0 | 92 k | 275 k | 12 k | 0,79 | 7 min |
| e1-eventos-ubicacion | Aprobado | 0 | 257 k | 1,6 M | 64 k | 2,67 | 14 min |
| l1-limpieza | Escalado | 2 | 366 k | 5,1 M | 54 k | 3,59 | 13 min |
| n1-menu | Aprobado | 1 | 290 k | 2,6 M | 80 k | 3,28 | 20 min |
| p1-portada | Aprobado | 1 | 387 k | 5,9 M | 133 k | 5,25 | 29 min |
| s1-servicios | Aprobado | 0 | 207 k | 1,3 M | 52 k | 2,25 | 12 min |

Total: 17,83 USD y 94 minutos de trabajo, con cuatro bloques a la vez.

## Revisión del PR #107

- **Ronda 1:** un bloqueante y cuatro detalles. La prueba del menú oculto se corría en el inicio, donde el menú ya no se oculta: ahora corre en la página de reserva. También se corrigieron los títulos de cuatro pruebas y tres `scroll-margin-top` sin efecto.
- **Se dejan:** en celular el menú toma su fondo unos 20 px antes de salir del video; en la página de reserva, 12 px de la foto de cabecera quedan detrás del menú; si el video no carga y se gira el celular, el póster no cambia.
