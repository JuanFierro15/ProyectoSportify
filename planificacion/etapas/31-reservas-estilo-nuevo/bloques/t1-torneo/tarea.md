# Bloque t1: pasos, fechas por fase, llaves y asistente del torneo (issue #108)

## Objetivo

Vestir el torneo como en `torneo-d.webp`, `torneo-m.webp` y `llaves-m.webp`. La base ya está en la rama: tokens `--reserva-*` claros, `--reserva-suave`, `--reserva-separador`, `--reserva-radio`, `--reserva-titulo`, la clase `tema-tiquete` (fondo oscuro, redefine esos tokens), `--accent` (color del deporte), `--accent-contrast` (texto encima) y `--accent-text` (texto de color sobre blanco, no sobre oscuro). Lee `src/App.css` y las reglas comunes de `src/components/canchas/VistaCanchas.css` antes de escribir: los campos y botones de Foundation ya están vestidos ahí.

## Rutas

Permitidas, en `src/components/reservas/torneo/`: `IndicadorPasos.*`, `CalendarioTorneo.*`, `Bracket.*`, `SeccionLlaves.*`, `AsistenteTorneo.*`, `DialogoHorasSinPartido.*`, `PasoFechas.jsx` y `PasoLlaves.jsx`. Los `.jsx` cambian solo en clases y en los colores de respaldo de las líneas. `FormularioReserva.css` y `SelectorDia.css` (días, horas, pastillas) son de otro bloque: no los pises desde aquí.

## Qué hacer

1. **Indicador de pasos:** cajas unidas en fila, borde de 2 px, esquinas de 4 px y 17 px de letra. Actual: tinta con texto blanco. Completo: icono con `--accent`. Bloqueado: apagado pero legible. En celular caben los seis pasos desde 320 px sin desplazar la página.
2. **Calendario por fases:** sin caja. Pestañas de fase con línea de 3 px debajo, nombre con `--fuente-cartel` de 1,75 rem en mayúsculas y estado de 16 px; la activa, en tinta con texto blanco. Etiquetas de 18 px y peso 800; filas de cancha separadas por una línea fina, sin fondo; "Siguiente fase" con borde de 2 px. Si las pestañas no caben, se desplazan dentro de su caja.
3. **Llaves:** cajas rectas con borde de 2 px `--reserva-control-borde` y fondo `--reserva-seccion`; la final, con `--accent` y `--accent-contrast`; títulos de ronda con `--fuente-cartel`; nombres y fechas de 16 px. `Bracket` se usa sobre blanco (sección de llaves y torneos guardados) y dentro de `tema-tiquete` (confirmación): toma los colores de los tokens para verse bien en los dos, y sus líneas tienen contraste de 3:1. Conserva el ancho fijo y `contain: inline-size`.
4. **Sección de llaves:** `--reserva-separador` arriba, sin caja, título con `--reserva-titulo`.
5. **Asistente del celular:** cabecera y barra inferior con `tema-tiquete`, rectas y sin sombra; título del paso con `--fuente-cartel` de 2 rem; "Paso 2 de 6" sin caja; "Anterior" con borde blanco y "Siguiente" naranja, de 48 px o más; desactivados legibles. El motivo largo no saca los botones a 320 px. La zona segura del iPhone sigue igual.
6. **Aviso de horas sin partido:** diálogo recto sobre blanco, fondo de atrás oscuro sin desenfoque, título de cartel, acción principal naranja y la otra con borde.

## Pruebas

No hay pruebas ajustables. Agrega pruebas solo si cambias lógica.

Corre solo `npx vitest run src/components/reservas` y `npx eslint src`.

## Diseño de referencia

`planificacion/etapas/31-reservas-estilo-nuevo/referencia/` tiene la muestra que aprobó Miguel: las imágenes `-d.webp` (computador) y `-m.webp` (celular), y `muestra.css`, la hoja que las produce encima de la app. Úsala para medidas, colores y jerarquía, pero escríbela bien: cambia las reglas del componente en vez de pisarlas, sin `!important` salvo contra Foundation, con clases BEM en español, tokens en vez de colores sueltos y sin estilos en línea salvo variables. El corte de celular es `large` de Foundation: hasta `63.99875em` y desde `64em`.

Tokens de `src/App.css`: `--portada-tinta`, `--portada-papel`, `--portada-marca`, `--portada-marca-activa`, `--portada-sobre-marca`, `--fuente-cartel` y `--fuente-portada`. Los títulos de cartel van en peso 900 y mayúsculas por CSS; en el HTML, el texto va en minúsculas normales. Foundation fija letra y márgenes en `h1` a `h6`, `p`, botones y listas: revisa que tus reglas les ganen.

Todo control mide al menos 44 px de alto, tiene foco visible con contraste de 3:1 y funciona con teclado. El texto se lee a 4,5:1. Nada mide menos de 16 px, salvo los estados de cada día en celular y los detalles que la muestra deja más pequeños (13 px como mínimo). Nada produce desplazamiento horizontal desde 320 px de ancho.

Es un cambio de apariencia: precios, horarios, validaciones, textos, nombres accesibles, orden del foco y pasos quedan igual, salvo lo que pida la tarea.

## Reglas de trabajo

Otros bloques trabajan a la vez en otros archivos: no salgas de tus rutas permitidas. Cada rama nueva o cambiada lleva una prueba que falla sin ella; el verificador las muta todas. No agregues pruebas que solo repitan el CSS. Si falla una prueba que ya existía y no es ajustable, corrige el producto; si contradice esta tarea, déjala fallando y nómbrala en tu reporte. No levantes servidores ni uses navegador: esa revisión se hace al unir los bloques; justifica las medidas con el cálculo de tus reglas.
