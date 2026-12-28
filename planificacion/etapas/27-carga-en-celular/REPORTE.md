# Reporte — etapa 27: fotos y caché en celular

## Qué se hizo

- **Bloque c1 (#92):** en celular, el encabezado y el carrusel de reserva y la
  galería de Eventos usan la foto de 720 px. La grande del visor se pide al
  abrirlo, con un `<img>` nuevo por cancha: el que ya cargó una vez pedía la
  siguiente aunque el diálogo estuviera cerrado. En escritorio nada cambia.
- **Caché en `vercel.json`:** `/assets` un año e inmutable; `/img` y `/media`,
  un día.

## Medición

Reserva en Edge, 390×844 a 3×, con 1,6 Mbps y 300 ms, mediana de 3:

| | Antes | Después |
|---|---|---|
| Pádel, contenido principal | 6,1 s | 2,9 s |
| Pádel, fotos | 991 KB | 256 KB |
| Fútbol, contenido principal | 7,8 s | 3,5 s |
| Fútbol, fotos | 1157 KB | 288 KB |

## Cómo se verificó

- `npm test` (44 archivos, 621 pruebas), `npm run lint` (0 avisos) y
  `npm run build` pasan.
- Navegador: qué foto pide cada parte a 1×, 2× y 3× en los tres deportes, al
  pasar de tarjeta y al abrir el visor de dos canchas. Antes fallaban 14
  controles.
- Capturas a 3× del encabezado, el carrusel y Eventos: sin diferencia de
  nitidez apreciable. En escritorio, la captura de reserva es idéntica.
- El bloque se aprobó con una corrección.

## Cambio de plan

El primer plan difería el mapa y las fotos del inicio, según la estimación de
Lighthouse. Al medir con la red limitada en el navegador, el inicio tardaba lo
mismo, así que se quitó antes de implementar. Desde ahora, una mejora de
rendimiento se comprueba así antes de proponerla.

## Pendientes

- Ninguno sobre la caché: las cabeceras se comprobaron en producción el
  28-12-2026 y son las esperadas.
- Los videos de los heros siguen siendo lo más pesado del sitio.
