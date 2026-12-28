# Reporte — etapa 26: accesibilidad del inicio, foco y errores

## Qué se hizo

- **Bloque b1 (#88, PR #90):** los heros, Eventos y Ubicación animan `opacity`
  en vez de `autoAlpha`, así que el teclado y los lectores de pantalla
  encuentran todo el inicio desde la carga. El foco en un hero que no se ve
  lleva la página a su reposo (`mostrarHeroEnfocado`), y en Eventos y Ubicación
  completa la entrada (`mantenerVisibleConFoco`).
- **Bloque b2 (#89):** al reservar, el foco va a «Reserva confirmada». En Mis
  reservas va al primer campo con error (asociado a su mensaje), a la pregunta
  de cancelación o al mensaje de éxito, y con «No» vuelve a su botón.
- **Ajustes del coordinador:** margen de desplazamiento de 130 px en los
  enlaces y el mapa de Ubicación, porque la barra fija (123 px en celular) los
  tapaba al volver con Shift+Tab.

## Cómo se verificó

- `npm test` (43 archivos, 611 pruebas), `npm run lint` (0 avisos) y
  `npm run build` pasan con los dos cambios juntos.
- Recorrido en Edge sobre el build, a 1440×900 y 390×844: Tab y Shift+Tab por
  los 9 destinos del inicio, rueda en los mismos puntos que antes (1590, 3113 y
  4570), movimiento reducido, y el flujo de reservar, buscar y cancelar.
- El ciclo de b1 escaló por un defecto de la prueba de navegador, no del
  código: abría 8 pestañas a la vez y el video se frenaba. La rueda ahora corre
  sola y pasa completa. b2 se aprobó con una corrección.

## Escapes

- «Cómo llegar» y el mapa quedaban bajo la barra fija en celular al volver con
  Shift+Tab. La prueba de navegador comprobaba la posición, no si algo los
  tapaba. Se corrigió en el PR #90.

## Pendientes

- Probar en un celular real y con un lector de pantalla real: el toque y el
  árbol accesible solo se comprobaron en el navegador.
- Caso raro aceptado: si el plazo para cancelar vence con la pregunta abierta y
  luego se pulsa «No», el foco se pierde, porque la tarjeta ya no tiene botón.
