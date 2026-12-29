# Etapa 31: reservas con el estilo de la portada

Estado: **en revisión** (diseño y plan aprobados por Miguel el 28-12-2026). Responsable: Miguel Medina. Issue: #108. Rama: `feat/reservas-estilo-nuevo`, un solo PR.

## Qué se pidió

Que la reserva (cancha, torneo y cumpleaños), la confirmación, «Mis reservas» y el asistente sigan el estilo de la portada (etapa 30). Miguel aprobó la muestra: `referencia/muestra.css` es una hoja de estilos puesta sobre la app real, y las imágenes de `referencia/` son sus pantallas en computador (`-d`) y celular (`-m`).

## Decisiones

- Solo cambia la apariencia. Precios, horarios, validaciones, pasos y reservas guardadas quedan igual.
- **Un solo color por deporte:** `colorCampo` reemplaza a `colorAcento`, que desaparece. El texto con color usa una versión oscura que se lee sobre blanco.
- **Los tokens `--reserva-*` pasan a claros.** Lo que va sobre fondo oscuro (el tiquete, la confirmación y las barras del celular) usa la clase `tema-tiquete`, que los redefine.
- **Acción principal en naranja** y las demás con borde. El color del deporte marca lo elegido.
- Los márgenes comunes (1240 px y 20 px a los lados) los fija la base, para que las partes no queden desalineadas al unirlas, como pasó en la etapa 30.
- «Vóley playa» con tilde en todo el sitio. Ninguna cancha menciona ni muestra el mar. Las reservas que ya existen conservan el nombre con que se guardaron.
- Las tres fotos de vóley muestran una playa: se cambian por fotos de licencia libre que Miguel aprueba antes.

## Bloques

| Bloque | Nivel | Qué hace | Ola |
|---|---|---|---|
| `b0-base` | normal | Tokens, color por deporte, textos de vóley, encabezado, modos, pestañas, filtro, campos y botones comunes | 1 |
| `c1-canchas` | normal | Carrusel, tarjeta, foto en grande y canchas elegidas | 2 |
| `f1-formulario` | normal | Día, horario, datos y barra de confirmar | 2 |
| `v1-tiquete` | normal | «Tu reserva», confirmación y reserva descartada | 2 |
| `t1-torneo` | normal | Pasos, formato, fechas por fase, llaves, avisos y asistente del celular | 2 |
| `m1-mis-chat` | normal | «Mis reservas», asistente y avisos globales | 2 |
| `l1-limpieza` | ligero | Estilos sin uso y documentación | 3 |

Los cinco de la ola 2 van a la vez, cada uno en su copia de trabajo y sin archivos en común.

## Verificación

- Un ciclo por bloque, con sus criterios en `bloques/<id>/criterios.md`.
- Sobre la unión: suite completa, lint, build y recorrido sin ventana de 320 a 1920 px en cada modo, con una reserva completa de principio a fin, el torneo entero en celular, teclado, contraste, errores y horas ocupadas.
- Un PR (`Closes #108`) con revisión independiente. Miguel la prueba en computador y celular antes de fusionar.
