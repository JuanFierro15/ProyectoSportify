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
