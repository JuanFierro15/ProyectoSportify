// Tramos del video de la portada: un solo video de 9,083 s que pasa por los tres
// deportes. El deporte cambia a mitad de cada transición.

// Pantallas verticales: ahí la portada pide el recorte central del video, que
// mide 480×720 (2/3); en una ventana más ancha el recorte perdería imagen.
export const MEDIA_VIDEO_VERTICAL = '(max-aspect-ratio: 2/3)';

export const ORDEN_PORTADA = ['padel', 'futbol', 'voley-playa'];

// `salto` es a dónde va el video al elegir el deporte, ya pasada la transición.
// Pádel cruza el final del bucle: también va desde 8,83 hasta el final.
const TRAMOS = {
  padel: { desde: 0, hasta: 2.17, salto: 0 },
  futbol: { desde: 2.17, hasta: 5.17, salto: 2.5 },
  'voley-playa': { desde: 5.17, hasta: 8.83, salto: 5.5 },
};

function estaEnTramo(t, { desde, hasta }) {
  return t >= desde && t < hasta;
}

// El límite exacto pertenece al tramo que empieza. Cualquier otro valor (el
// final del bucle, negativos, `NaN` o infinito) es pádel.
export function deporteEnTiempo(t) {
  if (estaEnTramo(t, TRAMOS.futbol)) return 'futbol';
  if (estaEnTramo(t, TRAMOS['voley-playa'])) return 'voley-playa';
  return 'padel';
}

export function inicioDeTramo(slug) {
  return TRAMOS[slug]?.salto ?? null;
}

// De 0 a 1 dentro del tramo actual. Fuera de él (final del bucle o valores no
// válidos) da 0.
export function progresoDeTramo(t) {
  const { desde, hasta } = TRAMOS[deporteEnTiempo(t)];
  const progreso = (t - desde) / (hasta - desde);
  return progreso >= 0 && progreso <= 1 ? progreso : 0;
}
