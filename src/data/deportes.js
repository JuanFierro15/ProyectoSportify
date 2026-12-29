/**
 * Metadatos de cada deporte, compartidos por toda la app para mantener la
 * continuidad visual. `colorCampo` es el único color de cada deporte (portada,
 * reserva y asistente); `nombrePortada` y `resumen` los usan la portada y el
 * resumen de servicios; `nombre`, la página de reserva y el asistente.
 */
export const DEPORTES = [
  {
    slug: 'voley-playa',
    nombre: 'Vóley playa',
    nombrePortada: 'Vóley playa',
    colorCampo: '#f2b84b',
    resumen:
      'Tres canchas de arena con red reglamentaria y postes con protección.',
    superficie: 'Arena de cuarzo profesional',
    detalleEnTarjeta: true,
  },
  {
    slug: 'padel',
    nombre: 'Pádel',
    nombrePortada: 'Pádel',
    colorCampo: '#1557c7',
    resumen:
      'Tres pistas de cristal templado y césped azul, con rebote uniforme e iluminación LED.',
    superficie: 'Cristal templado y césped',
    detalleEnTarjeta: true,
  },
  {
    slug: 'futbol',
    nombre: 'Fútbol',
    nombrePortada: 'Fútbol',
    colorCampo: '#1f7a45',
    resumen:
      'Una cancha de fútbol 11 y dos de fútbol 7, con césped sintético e iluminación para jugar de noche.',
    superficie: 'Césped sintético con shock pad',
    // Muestra características y descripción sobre la foto del carrusel de
    // reserva en la tarjeta activa (para todos los deportes).
    detalleEnTarjeta: true,
  },
];

export function deportePorSlug(slug) {
  return DEPORTES.find((d) => d.slug === slug) || null;
}
