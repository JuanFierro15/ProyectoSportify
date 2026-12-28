# Etapa 28: scroll natural de los heros en celular

Estado: **en curso** (plan aprobado por Miguel el 28-12-2026). Responsable: Miguel Medina.

Issue: #94. Un PR, rama `feat/scroll-heros-celular`, bloques `h1` y `h2`. Nivel normal: solo cambia la navegación del inicio, sin datos ni despliegue.

## Qué se pidió y qué hay hoy

En celular, los heros interceptan el gesto: deslizar más de 30 px reproduce el video completo y la página avanza sola. El dedo no controla el scroll. La demo `demo/scroll-natural-heros` (`0e8850c`) dejó el scroll nativo y a Miguel le gustó. Juan dejó la decisión a su criterio (28-12-2026).

En PC, Miguel probó la demo y decidió que siga comportándose igual que hoy en producción.

## Decisiones

- **Con el dedo:** scroll nativo en los dos sentidos. El video sigue a la página y nada la mueve al levantar el dedo.
- **Con rueda, trackpad y teclado:** sin cambios frente a `main`. De la demo no se toma la aceleración a 2,5x ni la pausa de llegada, así que `src/lib/modoHero.js` no se toca.
- **Se decide por el tipo de entrada, no por el ancho de pantalla.** Así una tableta o un portátil táctil responden bien a las dos formas de uso. Al volver a la rueda, al teclado o al ratón, regresa el comportamiento de PC.
- **Entre dos heros (bloque `h2`, agregado el 28-12-2026 tras la prueba de Miguel en su celular):** al soltar el dedo, o cuando la inercia entra a ese tramo, la página se desliza de inmediato hacia donde iba: al siguiente hero (o a Eventos) o de vuelta al de arriba. Se descartó esperar a que el scroll se detuviera, porque se sentía desfasado. Dentro de un hero el scroll sigue libre.
- **Último cuadro:** con el dedo, el video no llega a su final, porque en su celular el hero de arriba se veía negro al terminar.
- La rama de la demo no se fusiona: se toma solo la parte táctil y se borra al cerrar, si Miguel lo autoriza.

## Cambios

- `src/components/hero/controladorSnapHero.js`: quitar `touchmove`, el umbral de 30 px y el temporizador de `touchend`; no acomodar la página en `scrollEnd` si la última entrada fue táctil; precargar el video siguiente al tocar.
- `src/components/hero/controladorSnapHero.test.js`: reemplazar las pruebas táctiles del comportamiento viejo. Las de rueda y teclado no se modifican: son la garantía de que PC sigue igual.
- `src/components/hero/DeporteHero.jsx` (comentario), `README.md` y `docs/agentes/pagina-reserva.md`.
- `REPORTE.md` de la etapa 27: la caché en producción ya se comprobó.

## Verificación

- Las pruebas de rueda y teclado pasan sin editarlas. Suite completa, lint y build.
- Navegador con toque emulado (390×844): el dedo recorre los tres heros y Eventos, en los dos sentidos; soltar a mitad de un hero no mueve la página; un deslizamiento rápido con inercia; pellizco; tocar «Ver canchas» y los enlaces del menú.
- Entrada mixta: tocar y después usar rueda, teclado o la barra de desplazamiento.
- PC (1440×900): el mismo recorrido de rueda en `main` y en la rama, con las mismas paradas.
- Celular real, antes de fusionar, con el build servido en la red local.

## Riesgo

Con el dedo el video ya no se reproduce: solo se cambia de cuadro. Algunos navegadores, sobre todo Safari en iPhone, podrían dejar la imagen fija hasta la primera reproducción. Hay que probarlo en un iPhone. Si pasa, se inicia y se pausa el video en el primer toque.

## Fuera de esta etapa

Peso de los videos (etapa aparte, conservando un keyframe por cuadro), accesibilidad pendiente e issue #73.
