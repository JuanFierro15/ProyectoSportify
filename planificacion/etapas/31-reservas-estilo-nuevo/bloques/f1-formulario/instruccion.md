[MODO EJECUTOR]

## Retoma

El intento anterior se cortó por falta de memoria del equipo, no por un fallo tuyo. El trabajo ya está hecho en el árbol, sin confirmar. Revisa `git diff HEAD` contra cada punto de la tarea y cada criterio, termina o corrige lo que falte y no rehagas lo que ya cumple. Si todo está, corre las pruebas indicadas y termina. Si existe `src/verificacion/`, es del verificador: no la toques.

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

---

# Bloque f1: día, horario, datos y barra de confirmar (issue #108)

## Objetivo

Vestir el formulario de reserva como en `cancha-d.webp`, `cancha-m.webp`, `cumple-*.webp`, `torneo-*.webp` y `barra-m.webp`. La base ya está en la rama: tokens `--reserva-*` claros, `--reserva-suave`, `--reserva-separador`, `--reserva-radio`, `--reserva-titulo`, la clase `tema-tiquete` (fondo oscuro, redefine esos tokens), `--accent` (color del deporte), `--accent-contrast` (texto encima) y `--accent-text` (texto de color sobre blanco, no sobre oscuro). Lee `src/App.css` y las reglas comunes de `src/components/canchas/VistaCanchas.css` antes de escribir: los campos y botones de Foundation ya están vestidos ahí.

## Rutas

Permitidas: `src/components/reservas/FormularioReserva.css`, `FormularioReserva.jsx`, `FormularioReserva.test.jsx`, `BarraConfirmar.*`, `src/components/shared/SelectorDia.*` y, en `src/components/reservas/torneo/`, `PasoDatos.jsx`, `PasoFormato.jsx`, `PasoCapacidad.jsx`, `PasoGuardados.jsx`, `AsignacionManual.jsx` y `AlertaTiempo.jsx` (solo clases). Los `.css` de `torneo/` son de otro bloque.

## Qué hacer

1. **Secciones:** cada `formulario-reserva__campo` va sin caja ni fondo, con `--reserva-separador` arriba y 22 px de aire; título con `--reserva-titulo`. La hora elegida al lado de "Horario" va en `--accent-text`, 18 px y peso 800, sin mayúsculas. Ayudas, notas y leyenda de 17 px. No quedan dos separadores seguidos ni una sección vacía con línea.
2. **Aviso de descuento** (`__promo`): bloque recto en tinta con texto blanco.
3. **Días:** borde de 2 px, esquinas de 4 px y número con `--fuente-cartel` de 2,5 rem (1,75 rem en celular). Elegido: `--accent` y `--accent-contrast`. Sin horarios o pasado: fondo `--reserva-suave` y texto `--reserva-reservada`, con su texto de estado. `SelectorDia` se usa también en las fechas del torneo: debe verse bien en los dos sitios.
4. **Horas:** 50 px de alto, borde de 2 px, 18 px. Elegida: `--accent`. Ocupada o pasada: fondo `--reserva-suave` y una señal que no dependa del color (la que ya existe). En celular, cuatro columnas iguales; a 320 px caben sin cortar "10:00". La etiqueta de franja (Mañana, Tarde…) va encima.
5. **Datos y pastillas:** campos con las reglas comunes; duración, equipos, desempate y demás pastillas con borde de 2 px y activas en `--accent`. Métricas, desempate y fases en bloques `--reserva-suave` sin borde, con texto de 17 px. "Sortear" con borde de 2 px.
6. **Asignación manual, alerta de tiempo y torneos guardados:** mismas reglas, sobre blanco. Errores y alertas se distinguen por icono o texto además del color.
7. **Barra de confirmar** (celular): agrega `tema-tiquete` a su raíz; recta y sin sombra; total con `--fuente-cartel` de 2,2 rem; botón naranja de 52 px o más. El motivo largo no empuja el botón fuera a 320 px. Respeta la zona segura inferior del iPhone como hoy.

## Pruebas

No hay pruebas ajustables. Agrega pruebas solo si cambias lógica.

Corre solo `npx vitest run src/components/reservas/FormularioReserva.test.jsx src/components/reservas/BarraConfirmar.test.jsx src/components/shared src/components/reservas/torneo/PasoGuardados.test.jsx src/components/reservas/Torneo.test.jsx` y `npx eslint src`.

## Diseño de referencia

`planificacion/etapas/31-reservas-estilo-nuevo/referencia/` tiene la muestra que aprobó Miguel: las imágenes `-d.webp` (computador) y `-m.webp` (celular), y `muestra.css`, la hoja que las produce encima de la app. Úsala para medidas, colores y jerarquía, pero escríbela bien: cambia las reglas del componente en vez de pisarlas, sin `!important` salvo contra Foundation, con clases BEM en español, tokens en vez de colores sueltos y sin estilos en línea salvo variables. El corte de celular es `large` de Foundation: hasta `63.99875em` y desde `64em`.

Tokens de `src/App.css`: `--portada-tinta`, `--portada-papel`, `--portada-marca`, `--portada-marca-activa`, `--portada-sobre-marca`, `--fuente-cartel` y `--fuente-portada`. Los títulos de cartel van en peso 900 y mayúsculas por CSS; en el HTML, el texto va en minúsculas normales. Foundation fija letra y márgenes en `h1` a `h6`, `p`, botones y listas: revisa que tus reglas les ganen.

Todo control mide al menos 44 px de alto, tiene foco visible con contraste de 3:1 y funciona con teclado. El texto se lee a 4,5:1. Nada mide menos de 16 px, salvo los estados de cada día en celular y los detalles que la muestra deja más pequeños (13 px como mínimo). Nada produce desplazamiento horizontal desde 320 px de ancho.

Es un cambio de apariencia: precios, horarios, validaciones, textos, nombres accesibles, orden del foco y pasos quedan igual, salvo lo que pida la tarea.

## Reglas de trabajo

Otros bloques trabajan a la vez en otros archivos: no salgas de tus rutas permitidas. Cada rama nueva o cambiada lleva una prueba que falla sin ella; el verificador las muta todas. No agregues pruebas que solo repitan el CSS. Si falla una prueba que ya existía y no es ajustable, corrige el producto; si contradice esta tarea, déjala fallando y nómbrala en tu reporte. No levantes servidores ni uses navegador: esa revisión se hace al unir los bloques; justifica las medidas con el cálculo de tus reglas.

## Criterios de aceptación

Nivel: normal, porque cambia los controles con los que se reserva. Si crees que es más alto, dilo en el resumen.

Qué bloquea: un hallazgo que se reproduce bloquea solo si pasa en el uso normal (también valores límite, el segundo y el último elemento, repetir la acción o que falle la red), hace un daño grave o incumple un criterio. Lo demás es un caso raro y va como detalle.

- C1: Las secciones cumplen el punto 1 en cancha, torneo y cumpleaños, y en cada `seccion` que usa el asistente del celular, sin separadores dobles.
- C2: Un día y una hora se distinguen en todos sus estados (libre, elegido, ocupado, pasado, desactivado, con foco y al pasar el ratón) en los tres deportes, a 4,5:1 y sin depender solo del color.
  No debe: el estado al pasar el ratón borrar el de elegido, ni quedarse pegado en pantallas táctiles.
- C3: En celular hay cuatro horas por fila de 320 a 1023 px o las que quepan sin cortar el texto, de al menos 44 px de alto, y las franjas con 1 o 5 horas no se deforman.
  Cómo comprobarlo: calcular el ancho de cada botón a 320 px con los márgenes de la página.
- C4: `SelectorDia` se ve bien en el formulario y en las fechas del torneo, con todos los días y sin desbordar la página.
- C5: Pastillas, métricas, desempate, sorteo, asignación manual, alerta y torneos guardados se leen a 4,5:1 sobre su fondo, con textos largos.
- C6: La barra de confirmar cumple el punto 7 con el motivo más largo y con el total de una reserva de tres horas, y sigue publicando su alto para el botón del chat.
- C7: No cambia ninguna función, etiqueta, id, orden de foco ni mensaje. El foco es visible sobre blanco, sobre `--accent` y sobre tinta.
- C8: Cada variable usada en los `.css` cambiados está definida donde se usa, y no quedan colores sueltos que tengan token.
- C90: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, salvo lo que pida la instrucción para las ajustables; cambiar su entrada o su expectativa; agregar al producto texto o lógica puestos solo para satisfacer una aserción; dejar pruebas enfocadas (`only`, `fit`, `fdescribe`); agregar `eslint-disable` ni comentarios que apaguen controles; cambiar la configuración del lint, de las pruebas o de Vite, ni agregar dependencias.
  Cómo comprobarlo: `git status`, `git diff HEAD` de todo el bloque y la sección "Señales del script". Toda línea cambiada o borrada en una prueba que ya existía es de una ajustable de la instrucción.
- C91: `npx eslint .` termina con 0 errores y 0 avisos, y el texto visible está en español con tildes y tuteo, sin detalles de implementación.
- C92: `node <detector de diseño>/detect.mjs --json <archivos>` sobre los archivos de interfaz que cambió el bloque no reporta hallazgos nuevos frente a `HEAD`, salvo los que pide la maqueta aprobada (letra condensada en mayúsculas, negro sobre naranja).
  Cómo comprobarlo: correrlo sobre cada archivo y sobre su versión de `HEAD` copiada a la carpeta de pruebas del verificador. En un archivo nuevo, todo hallazgo cuenta.
