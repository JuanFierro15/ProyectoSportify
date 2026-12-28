# Reporte — etapa 28: scroll natural de los heros en celular

## Qué se hizo

- **Bloque h1 (#94):** con el dedo, los heros ya no interceptan el gesto. El
  scroll es el nativo y el video avanza y retrocede con la página. Al tocar un
  hero se precarga el video del siguiente.
- **Bloque h2 (#94):** entre dos heros, o entre el último y Eventos, la página
  ya no se queda a medias. Al soltar, o cuando llega la inercia, se desliza
  hacia donde iba. Salió de la prueba de Miguel en su celular, con dos
  prototipos: el primero esperaba a que el scroll parara y se sentía desfasado.
- **Último cuadro:** con el dedo, el video se detiene 0,1 s antes de su final.
  En el celular de Miguel el hero de arriba se veía negro al terminar; en la
  emulación no se pudo reproducir.
- **Rueda, trackpad y teclado:** sin cambios. Se decide por la última entrada,
  no por el ancho de la pantalla, así que un portátil táctil alterna entre las
  dos formas.
- De la demo no se tomó la aceleración del video ni la pausa de llegada.

## Cómo se verificó

- `npm test` (44 archivos, 684 pruebas) y `npm run lint` (0 avisos) pasan. Las
  pruebas de rueda y teclado no se editaron.
- Edge a 390×844 con toque emulado, 14 controles: arrastre corto, los tres
  heros de ida y vuelta, inercia, tocar y después usar la rueda, y «Ver
  canchas». En `main` fallan los que describen el problema; en la rama pasan
  todos.
- Edge a 1440×900 con rueda y teclado: 22 paradas, con la misma posición y el
  mismo cuadro del video en `main` y en la rama.
- Salida entre heros, medida cuadro por cuadro en 8 casos: empieza entre 7 y
  37 ms después de soltar y llega en unos 0,6 s, sin pausas ni retrocesos.
- h1 se aprobó sin correcciones y h2 con una: en pantallas de densidad
  fraccionaria, tocar Eventos podía devolver la página al último hero.

## Límite conocido

Con el texto de un hero a medio aparecer, una pulsación larga sobre «Ver
canchas» puede llevar la página al reposo de ese hero, porque el enlace recibe
el foco. Un toque normal abre la reserva. Es un caso raro y se deja así.

Si se abre el chat o Mis reservas durante la transición (0,65 s) y después se
toca dentro del panel, la página de atrás termina de acomodarse. No se bloquea.

## Escapes

Ninguno hasta ahora.

## Pendientes

- Miguel aprobó en su celular el prototipo del ajuste. Falta probarlo en un
  iPhone: Safari podría dejar la imagen fija hasta la primera reproducción. Si
  pasa, se inicia y se pausa el video en el primer toque.
- El scroll se siente «un poco pesado» en su celular. Se mide la causa en la
  etapa de los videos antes de proponer un cambio.

## Métricas del ciclo

| Bloque | Estado | Implementó | Rondas | Intentos | USD | Duración |
|---|---|---|---|---|---|---|
| h1-scroll-tactil | APROBADO | sonnet@high | 0 | 1 | 2,10 | 8 min |
| h2-salida-del-hueco | APROBADO | sonnet@high | 1 | 1 | 3,89 | 22 min |

Rigor: nivel normal; ataque no; rondas del ciclo 2 (una por bloque) y una
corrección; rondas de revisión 2; bloqueantes 0. Neon aprobó el PR #95 en las dos
rondas; la segunda cubrió el bloque h2.
