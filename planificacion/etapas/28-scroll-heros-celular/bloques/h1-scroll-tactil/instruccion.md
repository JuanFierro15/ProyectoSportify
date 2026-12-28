[MODO EJECUTOR]

# Base común para las instrucciones de agy — Sportify

Eres el desarrollador de un bloque del proyecto Sportify (proyecto final de
Lenguajes para la Web, Universidad Surcolombiana): página de un local
deportivo para reservar canchas de vóley playa, pádel y fútbol, con torneos,
cumpleaños, eventos especiales y un chatbot.

- Stack fijo: React + Vite, Foundation (foundation-sites), GSAP con
  ScrollTrigger, sin base de datos (estado de React + localStorage + JSON
  semilla), chatbot con Gemini detrás de una función de Vercel (`/api/chat`).
- La guía completa del proyecto está en `AGENTS.md` (raíz, versionado): léela
  antes de empezar y respétala. La parte del plan que te toca va copiada en tu
  tarea.
- Todo el texto en español, con tildes correctas y tuteo neutro (nada de
  voseo).
- **No hagas commits ni push**, ni cambies ramas. Solo edita los archivos que
  tu tarea permite.
- **Nunca imprimas ni copies el valor de una API key o secreto** (`.env`,
  `.env.local`).
- No ejecutes `npm run dev`, `vercel dev` ni `npm run preview` a la vez: el
  equipo tiene poca RAM.
- Al terminar, responde con un resumen de qué archivos cambiaste.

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

Nivel: normal, porque cambia la navegación del inicio, sin tocar datos, contratos ni despliegue. Si crees que es más alto, dilo en el resumen.

Qué bloquea: lo que pasa en el uso normal (también valores límite, repetir la acción, el primer y el último elemento), un daño grave o un criterio sin cumplir. Un caso raro es un detalle y no bloquea.

- C1: Con el dedo, dentro de la zona de los heros, ningún `touchmove` se previene, sea hacia arriba, hacia abajo o con dos dedos, y ninguno reproduce un video ni inicia un deslizamiento. Vale en el primer hero, en el último y entrando desde `#eventos`.
- C2: Después de un `touchstart`, un `scrollEnd` fuera de un punto estable no mueve la página: ni con el dedo abajo, ni tras `touchend` o `touchcancel`, ni al acabar la inercia, por más tiempo que pase. Tampoco al repetir el gesto.
- C3: Un `touchstart` durante la reproducción o durante un deslizamiento los cancela, y la página se queda donde está.
- C4: Un `touchstart` dentro de un hero precarga el video del siguiente (`preload = 'auto'`) y no el de los demás. En el último hero o fuera de la zona no cambia ningún `preload`.
- C5: Tras una entrada táctil, usar la rueda, una tecla de scroll o `pointerdown` con `pointerType` `mouse` devuelve el comportamiento de hoy: el siguiente `scrollEnd` fuera de un punto estable acomoda la página. Con `pointerType` `touch` no lo devuelve.
  No debe: devolverlo `Ctrl` + rueda, la rueda o una tecla en un campo editable, ni una tecla que no es de scroll.
- C6: Al desregistrar todos los heros y volver a registrar uno, no queda recuerdo de la entrada táctil anterior.
- C7: Con rueda, trackpad y teclado, nada cambia frente a `HEAD`: reproducir, deslizar, rebobinar, cancelar y acomodar.
  Cómo comprobarlo: las pruebas de rueda y teclado pasan sin haber sido editadas, y el diff de `alWheel`, `alPresionarTecla`, `ejecutarAccion` y `esMismoGestoWheel` solo agrega la bandera.
  No debe: agregar la aceleración del video ni la pausa de llegada, ni tocar `src/lib/modoHero.js`.
- C8: No queda código sin uso del comportamiento táctil anterior (constantes, variables, funciones ni listeners).
- C9: `npx vitest run src/components/hero src/lib/modoHero.test.js src/App.test.jsx` pasa y `npm run lint` termina sin errores ni avisos.
- C10: El comentario de `DeporteHero.jsx`, `docs/agentes/pagina-reserva.md` y `README.md` describen el comportamiento nuevo sin contradecir el código, en español con tildes y tuteo. El código de `DeporteHero.jsx` no cambia.
- C11: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo el cambio exacto que la tarea pide para cada prueba ajustable; cambiar la entrada o la expectativa de otra prueba existente; dejar pruebas enfocadas; agregar `eslint-disable`; cambiar configuración o dependencias; agregar al producto lógica puesta solo para una prueba.
  Cómo comprobarlo: `git status`, `git diff HEAD` y la sección "Señales del script" de `verificacion.md`. Toda línea cambiada o borrada en el archivo de pruebas es de una prueba ajustable.
