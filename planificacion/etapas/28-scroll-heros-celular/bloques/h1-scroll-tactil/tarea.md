# Bloque h1: scroll natural de los heros en celular (issue #94)

## Objetivo

Con el dedo, los heros del inicio dejan de interceptar el gesto: el scroll es el nativo en los dos sentidos, el video sigue a la página (eso ya lo hace `seguirVideo` en `DeporteHero.jsx`) y nada mueve la página al levantar el dedo. Con rueda, trackpad y teclado, todo sigue exactamente igual que hoy.

## Rutas

Permitidas: `src/components/hero/controladorSnapHero.js`, `src/components/hero/controladorSnapHero.test.js`, `src/components/hero/DeporteHero.jsx` (solo el comentario de cabecera), `docs/agentes/pagina-reserva.md`, `README.md`. Nada más. `src/lib/modoHero.js` y sus pruebas no se tocan.

## Qué hacer en `controladorSnapHero.js`

1. Una bandera de módulo `entradaTactil` (falsa al empezar) dice si la última entrada fue con el dedo.
2. `touchstart` (pasivo): la pone en verdadero, cancela la reproducción o el deslizamiento en curso (como hoy) y, si la página está dentro de la zona de un hero, llama a `precargarSiguiente` con ese hero. Hoy la precarga ocurre al reproducir, y con el dedo ya no se reproduce.
3. La bandera vuelve a falso con: `wheel` (después de los descartes de `ctrlKey` y campo editable), una tecla de scroll que pasa los descartes de `alPresionarTecla`, y `pointerdown` con `pointerType === 'mouse'` (cubre arrastrar la barra de desplazamiento en un portátil táctil). `pointerdown` sigue cancelando como hoy con cualquier tipo de puntero; con `touch` no cambia la bandera.
4. `alDetenerse` (`scrollEnd`) no hace nada si `entradaTactil` es verdadera.
5. `reiniciarEstado` pone la bandera en falso.
6. Quitar lo que queda sin uso: `alTouchMove`, `alTouchEnd`, los listeners `touchmove`, `touchend` y `touchcancel`, `dedoAbajo`, `toqueInicioY`, `toqueDecidido`, `timeoutTouchEnd`, `limpiarTimeoutTouchEnd`, `DEMORA_FIN_TOQUE_MS` y `UMBRAL_TOQUE_PX`.

No agregues aceleración del video, pausas de llegada ni opciones nuevas. No uses el ancho de la pantalla ni `matchMedia` para decidir si es táctil.

## Documentos

- Comentario de cabecera de `DeporteHero.jsx` ("Navegación por secciones"): separar rueda y teclado (igual que hoy) del dedo (scroll nativo).
- `docs/agentes/pagina-reserva.md`, viñeta de `DeporteHero`: actualizar las frases que hablan de `touchmove`, de toques con más de un dedo, de `touchend` tras 200 ms y de "En táctil, un toque...". El resto de la viñeta no cambia.
- `README.md`, "Un hero por deporte": decir en una frase que en celular el video avanza y retrocede con el dedo. No toques lo demás.

## Pruebas

Ajustables en `controladorSnapHero.test.js`, y solo estas:

- `registra los listeners globales una sola vez con 2 heros...`: las aserciones de `touchmove` pasan a comprobar que no se registra ningún `touchmove`, `touchend` ni `touchcancel`. Lo demás queda igual.
- `con dedoAbajo (touchstart sin touchend), scrollEnd no actúa...`, `tras touchend, si scrollY cambia por inercia...` y `touchcancel sin inercia reevalúa la parada...`: se reemplazan por pruebas de que, con entrada táctil, la página no se mueve ni con el dedo abajo, ni al soltar, ni al detenerse la inercia, ni con `touchcancel`.
- `al desregistrar el último hero, un timeout de touchend pendiente ya no actúa`: se borra, porque ese temporizador ya no existe.
- `touchmove > 30 px hacia abajo en la zona inicia play...`: se reemplaza por una que compruebe que un `touchmove` de cualquier tamaño, en los dos sentidos, no previene el evento, no reproduce y no desliza.
- `gestos táctiles con más de un dedo (pellizco)...`: solo su título y sus comentarios, que nombran el reinicio del toque.

Ninguna otra prueba existente se toca, tampoco las de rueda y teclado: son la garantía de que en PC nada cambia. Si falla otra, corrige el producto; si contradice esta tarea, déjala fallando y nómbrala en tu reporte.

Agrega pruebas para cada rama nueva: cada una debe fallar sin ella, y el verificador las muta todas.

Corre solo `npx vitest run src/components/hero` y después `npm run lint`.

## Criterios de aceptación

Están en `criterios.md`, en la carpeta de este bloque, y se copian abajo.

