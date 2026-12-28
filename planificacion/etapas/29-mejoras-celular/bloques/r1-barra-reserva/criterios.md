Nivel: normal, porque cambia la interfaz sin tocar datos guardados, contratos ni despliegue. Si crees que es más alto, dilo en el resumen.

Qué bloquea: lo que pasa en el uso normal (también valores límite, repetir la acción, el primer y el último elemento), un daño grave o un criterio sin cumplir. Un caso raro es un detalle y no bloquea.

Las medidas en píxeles se comprueban por lectura y cálculo de las reglas CSS; la comprobación en navegador la hace otra persona al final. No levantes navegadores ni servidores.

- C1: Por debajo de `64em`, en modo cancha y en cumpleaños, la barra aparece al elegir la primera hora, con el total y el horario correctos para 1, 2 y 3 horas (descuento incluido), y se actualiza al cambiar la selección. Sin horas no está. Desde `64em` y en torneo no se monta.
- C2: Se oculta mientras el resumen está a la vista y vuelve al salir de él. Desaparece al confirmar y al limpiar.
- C3: Con todo listo, "Confirmar" crea la misma reserva que el botón del resumen, una sola vez aunque se toque dos veces seguidas.
- C4: Si falta un dato, muestra el motivo y "Continuar" lleva el foco al primer campo que falta o tiene error (nombre vacío, nombre inválido, teléfono inválido, invitados en cumpleaños). No confirma nada.
- C5: Publica `--alto-barra-inferior` mientras está y lo quita al ocultarse y al desmontar. No debe: borrar el valor que puso `AsistenteTorneo` al cambiar de modo.
- C6: La barra es una región con nombre, no roba el foco al aparecer y no tapa el final de la página.
- C7: "1 libre", "2 libres", "completo" y "bloqueado" salen bien en texto y en `aria-label`. La letra calculada cumple los mínimos pedidos desde 360 px de ancho sin recortarse.
- C8: Los botones del evento de la tarjeta miden al menos 44 px de alto.
- C9: En la página de reserva, en el visor y en la confirmación, los encabezados no saltan de nivel, y sus reglas de tamaño, fuente y margen dan el mismo resultado que en `HEAD`. En el chat, que reutiliza la confirmación, tampoco saltan.
- C10: El subtítulo no aparece con la reserva confirmada ni descartada, y vuelve al empezar otra.
- C11: `npx vitest run src/components/reservas src/components/canchas src/components/shared src/components/chatbot src/App.test.jsx` pasa y `npx eslint src` termina sin errores ni avisos.
- C12: `docs/agentes/pagina-reserva.md` describe la barra sin contradecir el código. Textos visibles con tuteo, tildes y sin detalles de implementación. Colores desde los tokens que ya existen.
- C99: El bloque no debilita las pruebas ni los controles.
  No debe: borrar, desactivar ni quitarles aserciones a pruebas que ya existían, ni cambiar su entrada o su expectativa; dejar pruebas enfocadas; agregar `eslint-disable`; cambiar configuración o dependencias; agregar al producto lógica puesta solo para una prueba.
  Cómo comprobarlo: `git status`, `git diff HEAD` y la sección "Señales del script" de `verificacion.md`.
