# Bloque r1: total y Confirmar a la vista en la reserva en celular (issue #98)

## Objetivo

En celular, el total y "Confirmar reserva" quedan casi una pantalla más abajo de las horas. Una barra fija abajo los muestra en cuanto hay horas elegidas. Además, textos y botones pequeños de esa página.

## Rutas

Permitidas: `src/components/reservas/BarraConfirmar.jsx` (nuevo), `src/components/reservas/BarraConfirmar.css` (nuevo), `src/components/reservas/BarraConfirmar.test.jsx` (nuevo), `src/components/reservas/VoucherReserva.jsx`, `src/components/reservas/VoucherReserva.css`, `src/components/reservas/ConfirmacionReserva.jsx`, `src/components/reservas/CanchasElegidas.jsx`, `src/components/reservas/FormularioReserva.jsx`, `src/components/reservas/TarjetaCanchaCarrusel.jsx`, `src/components/reservas/TarjetaCanchaCarrusel.css`, `src/components/canchas/VistaCanchas.jsx`, `src/components/canchas/VistaCanchas.css`, `src/components/canchas/VistaCanchas.test.jsx`, `src/components/shared/SelectorDia.jsx`, `src/components/shared/SelectorDia.css`, `src/components/shared/SelectorDia.test.jsx`, `docs/agentes/pagina-reserva.md`. Nada más. No toques `useReserva.js`.

## Qué hacer

1. **`BarraConfirmar`**, en los modos cancha y cumpleaños (el torneo en celular ya tiene su asistente con barra; en torneo no se muestra). Solo por debajo de `64em`, donde el resumen va debajo del formulario:
   - Aparece cuando hay horas elegidas y un total, y desaparece mientras el resumen ("Tu reserva") está a la vista (`IntersectionObserver`), al confirmar y al limpiar la selección. Si no existe `IntersectionObserver`, se muestra igual.
   - Contenido: el total con `formatoPrecio`, las horas en corto (por ejemplo, "14:00 a 16:00") y un botón de al menos 44 px.
   - Si `puedeConfirmar`, el botón dice "Confirmar" y llama a `reserva.confirmar`. Si no, muestra `motivoBloqueo` y el botón dice "Continuar": lleva el foco al primer campo de "Tus datos" que falte o tenga error y, si no hay ninguno, desplaza hasta el resumen. Con movimiento reducido, sin desplazamiento suave.
   - Usa la misma convención de `AsistenteTorneo.jsx`: publica su alto en `--alto-barra-inferior` (así el botón del chat sube solo), lo quita al desaparecer, y usa `--z-barra-asistente`. La página deja espacio al final para que la barra no tape contenido. Respeta `env(safe-area-inset-bottom)`.
   - Es una región con nombre accesible. El nombre del botón se distingue del "Confirmar reserva" del resumen, y la aparición de la barra no mueve el foco.
   - En pruebas, `matchMedia` responde `matches: false`: la barra no se monta, así que las pruebas actuales no deberían verla.
2. **`SelectorDia`:** con una sola hora dice "1 libre" (también en el `aria-label`). En celular, "N libres" se ve a 11 px como mínimo y completo, aunque ocupe dos líneas; "completo" y "bloqueado", a 10 px como mínimo y sin recortarse, desde 360 px de ancho de ventana. Las siete casillas siguen con la misma altura entre sí.
3. **"Agregar al evento"** y "Quitar del evento" en la tarjeta del carrusel: al menos 44 px de alto, sin que la tarjeta recorte su contenido.
4. **Encabezados en orden:** bajo el `h1`, los títulos de la tarjeta de cancha, del resumen, de las canchas elegidas, del visor y de la confirmación pasan de `h3` a `h2`, y los que cuelgan de ellos bajan un solo nivel. Conservan su aspecto exacto: si alguna regla (también de Foundation) depende de la etiqueta, fija en la clase el tamaño, la fuente y los márgenes de hoy. No toques los de `torneo/`.
5. **Subtítulo:** "Elige la cancha, el día…" no se muestra cuando la reserva ya está confirmada o descartada.
6. `docs/agentes/pagina-reserva.md`: describe la barra y lo que cambie. No toques la viñeta larga de `DeporteHero` ni lo que describe el menú, que otra persona edita a la vez.

## Pruebas

No hay pruebas ajustables. Si falla una que ya existía, corrige el producto; si contradice esta tarea, déjala fallando y nómbrala en tu reporte. Cada rama nueva lleva una prueba que falla sin ella; el verificador las muta todas. No uses navegador ni levantes servidores: esa comprobación la hace otra persona al final.

Corre solo `npx vitest run src/components/reservas src/components/canchas src/components/shared` y `npx eslint src`.
