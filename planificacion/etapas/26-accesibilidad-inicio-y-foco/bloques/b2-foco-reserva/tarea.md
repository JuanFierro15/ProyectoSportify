# Bloque b2: foco y errores al reservar y cancelar (issue #89)

## Objetivo

Al confirmar una reserva o cancelarla en Mis reservas, el elemento con el foco se desmonta, el foco vuelve al `<body>` y el resultado no se anuncia. Además, los errores de Mis reservas no están asociados a su campo. No cambian los textos visibles, las reglas de reserva ni los datos guardados.

## Rutas

Permitidas: `src/components/canchas/VistaCanchas.jsx`, `src/components/canchas/VistaCanchas.css`, `src/components/canchas/VistaCanchas.test.jsx`, `src/components/reservas/ConfirmacionReserva.jsx`, `src/components/reservas/ConfirmacionReserva.css`, `src/components/reservas/ConfirmacionReserva.test.jsx` (nuevo), `src/components/layout/MisReservas.jsx`, `src/components/layout/MisReservas.css`, `src/components/layout/MisReservas.test.jsx`, `README.md`, `docs/agentes/pagina-reserva.md`. Nada más. `src/components/chatbot/**` no se toca.

## Qué hacer

1. `ConfirmacionReserva.jsx`: prop opcional `tituloRef`. Si llega, el `<h3>` «Reserva confirmada» lleva ese `ref` y `tabIndex={-1}`. Sin ella, queda como hoy (así lo usa el chat).
2. `VistaCanchas.jsx`: al aparecer la confirmación (`reserva.confirmado` sin `descartada`), enfocar ese título con `preventScroll: true`, igual que ya se hace con la descartada. Vale para cancha, cumpleaños y torneo; en torneo, también cuando se confirma desde `DialogoHorasSinPartido`, que es un `<dialog>` y devuelve el foco al cerrarse. Se enfoca una vez por reserva (depende del código): otro render no roba el foco. El paso de confirmada a descartada sigue enfocando el título de la descartada.
3. CSS del título enfocado: el mismo patrón de `.vista-canchas__descartada-titulo` (sin contorno con `:focus:not(:focus-visible)`, contorno con `:focus-visible`).
4. `MisReservas.jsx`, errores: cada campo (código, nombre, teléfono) lleva `aria-invalid` cuando tiene error y `aria-describedby` hacia su mensaje, con ids `mis-reservas-codigo-error`, `mis-reservas-nombre-error` y `mis-reservas-telefono-error`. El nombre conserva además su aviso (`mis-reservas-nombre-aviso`). `aria-describedby` solo apunta a ids que existen. Al enviar con errores, el foco va al primer campo con error.
5. `MisReservas.jsx`, cancelar: al pulsar «Cancelar reserva», el foco va al texto «¿Seguro? Esta acción libera el horario.» (`tabIndex={-1}`), dentro de un `role="group"` con nombre accesible. Con «No», vuelve al botón «Cancelar reserva» de esa misma tarjeta. Con «Sí, cancelar» y éxito, va al mensaje de éxito (`tabIndex={-1}`). Si la cancelación falla, el foco se queda en «Sí, cancelar» y el error se anuncia con su `role="alert"` de hoy.
6. `MisReservas.jsx`, resultados: la región `aria-live="polite"` queda montada siempre que el diálogo esté abierto, también vacía, para que se anuncie «No encontramos reservas con esos datos.». Vacía no ocupa espacio.
7. Contornos de foco visibles para los textos que ahora reciben foco, en `MisReservas.css`.
8. README ("Accesibilidad y rendimiento") y `docs/agentes/pagina-reserva.md`: una frase corta cada uno.

## Pruebas

- No hay pruebas ajustables: todas las que existen siguen igual. Las nuevas se agregan a los archivos permitidos.
- Cada rama nueva o cambiada lleva una prueba que falla sin ella; el verificador las muta todas.
- Si falla otra prueba que ya existía, no la toques: corrige el producto. Si contradice esta tarea, déjala fallando y nómbrala en tu reporte.
- Corre solo: `npx vitest run src/components/canchas src/components/layout src/components/reservas/ConfirmacionReserva.test.jsx`. Después, `npm run lint`.
- Navegador: `node "<carpeta de este bloque>/navegador.mjs"`, corrido desde la raíz del repositorio. Compila aparte y tarda unos 20 s. Termina con código 0 si todo pasa.
