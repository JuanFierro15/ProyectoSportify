import { describe, it, expect } from 'vitest';
import { DEPORTES } from './deportes';

describe('DEPORTES en la portada', () => {
  it('tiene el nombrePortada, colorCampo y resumen exactos de cada deporte', () => {
    const portada = Object.fromEntries(
      DEPORTES.map(({ slug, nombrePortada, colorCampo, resumen }) => [
        slug,
        { nombrePortada, colorCampo, resumen },
      ])
    );

    expect(portada).toEqual({
      'voley-playa': {
        nombrePortada: 'Vóley playa',
        colorCampo: '#f2b84b',
        resumen: 'Tres canchas de arena con red reglamentaria y postes con protección.',
      },
      padel: {
        nombrePortada: 'Pádel',
        colorCampo: '#1557c7',
        resumen:
          'Tres pistas de cristal templado y césped azul, con rebote uniforme e iluminación LED.',
      },
      futbol: {
        nombrePortada: 'Fútbol',
        colorCampo: '#1f7a45',
        resumen:
          'Una cancha de fútbol 11 y dos de fútbol 7, con césped sintético e iluminación para jugar de noche.',
      },
    });
  });
});
