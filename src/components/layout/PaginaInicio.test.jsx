import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { ReservasProvider } from '../../context/ReservasContext';
import { VistaCanchasProvider } from '../../context/VistaCanchasContext';
import PaginaInicio from './PaginaInicio';

const POSICIONES_ESPERADAS = [
  ['voley-playa', 'arriba-izquierda'],
  ['padel', 'izquierda'],
  ['futbol', 'abajo-derecha'],
];

describe('PaginaInicio', () => {
  it('pasa posicionTexto a cada DeporteHero según su deporte', () => {
    const { container } = render(
      <ReservasProvider>
        <VistaCanchasProvider>
          <PaginaInicio />
        </VistaCanchasProvider>
      </ReservasProvider>
    );

    for (const [slug, posicion] of POSICIONES_ESPERADAS) {
      const seccion = container.querySelector(
        `section.deporte-hero[data-sport="${slug}"]`
      );
      expect(seccion).not.toBeNull();
      expect(seccion).toHaveClass(`deporte-hero--texto-${posicion}`);
    }
  });

  it('cablea las rutas 1080p (-lg.mp4), vertical (-v.mp4) y 720p (.mp4) por deporte en los tres heros', () => {
    const { container } = render(
      <ReservasProvider>
        <VistaCanchasProvider>
          <PaginaInicio />
        </VistaCanchasProvider>
      </ReservasProvider>
    );

    const base = import.meta.env.BASE_URL;
    const deportes = [
      ['voley-playa', 'hero_voleyplaya'],
      ['padel', 'hero_padel'],
      ['futbol', 'hero_futbol'],
    ];

    for (const [slug, archivo] of deportes) {
      const seccion = container.querySelector(
        `section.deporte-hero[data-sport="${slug}"]`
      );
      expect(seccion).not.toBeNull();
      const video = seccion.querySelector('video');
      expect(video).not.toBeNull();

      const sources = video.querySelectorAll('source');
      expect(sources).toHaveLength(3);
      expect(sources[0]).toHaveAttribute('src', `${base}media/${archivo}-lg.mp4`);
      expect(sources[1]).toHaveAttribute('src', `${base}media/${archivo}-v.mp4`);
      expect(sources[2]).toHaveAttribute('src', `${base}media/${archivo}.mp4`);
    }
  });

  it('tiene un solo h1, para lectores de pantalla y antes del primer hero', () => {
    const { container } = render(
      <ReservasProvider>
        <VistaCanchasProvider>
          <PaginaInicio />
        </VistaCanchasProvider>
      </ReservasProvider>
    );

    const titulos = container.querySelectorAll('h1');
    expect(titulos).toHaveLength(1);
    expect(titulos[0]).toHaveTextContent(
      'Sportify: reserva canchas de vóley playa, pádel y fútbol'
    );
    expect(titulos[0]).toHaveClass('show-for-sr');
    expect(
      titulos[0].compareDocumentPosition(container.querySelector('section.deporte-hero')) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });
});
