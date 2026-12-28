# Reporte — etapa 28: scroll natural de los heros en celular

## Qué se hizo

- **Bloque h1 (#94):** con el dedo, los heros ya no interceptan el gesto. El
  scroll es el nativo, el video avanza y retrocede con la página y nada la
  mueve al soltar. Al tocar un hero se precarga el video del siguiente.
- **Rueda, trackpad y teclado:** sin cambios. Se decide por la última entrada,
  no por el ancho de la pantalla, así que un portátil táctil alterna entre las
  dos formas.
- De la demo no se tomó la aceleración del video ni la pausa de llegada.

## Cómo se verificó

- `npm test` (44 archivos, 638 pruebas) y `npm run lint` (0 avisos) pasan. Las
  pruebas de rueda y teclado no se editaron.
- Edge a 390×844 con toque emulado, 14 controles: arrastre corto, los tres
  heros de ida y vuelta, inercia, tocar y después usar la rueda, y «Ver
  canchas». En `main` fallan los que describen el problema; en la rama pasan
  todos.
- Edge a 1440×900 con rueda y teclado: 22 paradas, con la misma posición y el
  mismo cuadro del video en `main` y en la rama.
- El bloque se aprobó sin correcciones.

## Escapes

Ninguno hasta ahora.

## Pendientes

- Probar en un celular real antes de fusionar, y en un iPhone: con el dedo el
  video ya no se reproduce, y Safari podría dejar la imagen fija hasta la
  primera reproducción. Si pasa, se inicia y se pausa en el primer toque.

## Métricas del ciclo

| Bloque | Estado | Implementó | Rondas | Intentos | USD | Duración |
|---|---|---|---|---|---|---|
| h1-scroll-tactil | APROBADO | sonnet@high | 0 | 1 | 2,10 | 8 min |
