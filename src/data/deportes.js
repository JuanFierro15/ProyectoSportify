/**
 * Metadatos de cada deporte, compartidos por toda la app para mantener
 * continuidad visual: mismo nombre y mismo `colorAcento` en los DeporteHero,
 * en la página de reserva y en el asistente.
 */
export const POSICIONES_TEXTO_HERO = [
  'izquierda',
  'abajo-izquierda',
  'abajo-derecha',
  'arriba-izquierda',
];

export const DEPORTES = [
  {
    slug: 'voley-playa',
    nombre: 'Voley Playa',
    nombrePortada: 'Vóley playa',
    colorCampo: '#f2b84b',
    resumen:
      'Tres canchas de arena con red reglamentaria y postes con protección.',
    colorAcento: '#f6a94b',
    eyebrow: 'Arena de nivel profesional',
    descripcion:
      'Siente la arena fina bajo tus pies en canchas con drenaje de alto rendimiento, red reglamentaria e iluminación nocturna para disfrutar cada punto al aire libre.',
    superficie: 'Arena de cuarzo profesional',
    detalleEnTarjeta: true,
    posicionTexto: 'arriba-izquierda',
  },
  {
    slug: 'padel',
    nombre: 'Pádel',
    nombrePortada: 'Pádel',
    colorCampo: '#1557c7',
    resumen:
      'Tres pistas de cristal templado y césped azul, con rebote uniforme e iluminación LED.',
    colorAcento: '#3fa9f5',
    eyebrow: 'Pistas panorámicas de cristal',
    descripcion:
      'Juega con máxima precisión en pistas con césped monofilamento, cerramientos de cristal templado y rebote uniforme en cada rincón.',
    superficie: 'Cristal templado y césped',
    detalleEnTarjeta: true,
    posicionTexto: 'izquierda',
  },
  {
    slug: 'futbol',
    nombre: 'Fútbol',
    nombrePortada: 'Fútbol',
    colorCampo: '#1f7a45',
    resumen:
      'Una cancha de fútbol 11 y dos de fútbol 7, con césped sintético e iluminación para jugar de noche.',
    colorAcento: '#5bd67d',
    eyebrow: 'Césped sintético de alto impacto',
    descripcion:
      'Arma tu partido en canchas rápidas con amortiguación de última tecnología, arcos reglamentarios y visibilidad LED óptima para jugar con tu equipo.',
    superficie: 'Césped sintético con shock pad',
    // Muestra características y descripción sobre la foto del carrusel de
    // reserva en la tarjeta activa (para todos los deportes).
    detalleEnTarjeta: true,
    posicionTexto: 'abajo-derecha',
  },
];

export function deportePorSlug(slug) {
  return DEPORTES.find((d) => d.slug === slug) || null;
}
