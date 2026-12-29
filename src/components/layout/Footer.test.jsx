import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { ReservasProvider } from '../../context/ReservasContext';
import { VistaCanchasProvider } from '../../context/VistaCanchasContext';
import negocio from '../../data/negocio.json';
import Footer from './Footer';

function montar() {
  render(
    <ReservasProvider>
      <VistaCanchasProvider>
        <Footer />
      </VistaCanchasProvider>
    </ReservasProvider>
  );
  return screen.getByRole('contentinfo');
}

describe('Footer', () => {
  beforeEach(() => {
    window.history.pushState(null, '', '/');
    localStorage.clear();
  });

  it('muestra el logo, con el nombre solo para lectores de pantalla', () => {
    const pie = montar();
    const logo = pie.querySelector('svg.logo-sportify.footer__logo');

    expect(logo).toBeInTheDocument();
    expect(logo).toHaveAttribute('aria-hidden', 'true');
    expect(within(pie).getByText('Sportify')).toHaveClass('show-for-sr');
  });

  it('conserva las columnas y los enlaces con sus destinos', () => {
    const pie = montar();

    for (const titulo of ['Navegación', 'Horario', 'Contacto']) {
      expect(within(pie).getByText(titulo)).toHaveClass('footer__col-titulo');
    }
    expect(
      within(pie)
        .getAllByRole('link')
        .map((a) => [a.textContent, a.getAttribute('href')])
    ).toEqual([
      ['Inicio', '#hero-placeholder'],
      ['Canchas', '/reservar/voley-playa'],
      ['Eventos especiales', '#eventos'],
      ['Ubicación', '#ubicacion'],
      ['310 774 0572', `tel:+57${negocio.telefono}`],
    ]);
  });

  it('muestra el horario, la dirección y el texto de derechos', () => {
    const pie = montar();

    expect(pie).toHaveTextContent('Reservas deportivas');
    expect(pie).toHaveTextContent(
      'Reserva canchas de vóley playa, pádel y fútbol. Organizamos torneos, cumpleaños y eventos especiales.'
    );
    expect(pie).toHaveTextContent(negocio.dias);
    expect(pie).toHaveTextContent('8:00 - 21:00');
    expect(pie).toHaveTextContent(negocio.direccion);
    expect(pie).toHaveTextContent(`${negocio.zona}, ${negocio.ciudad}`);
    expect(pie).toHaveTextContent(`© ${new Date().getFullYear()} Sportify`);
    expect(pie).not.toHaveTextContent(/universitario/i);
  });

  it('en la página de reserva marca "Canchas" como la página actual', () => {
    window.history.pushState(null, '', '/reservar/voley-playa');
    const pie = montar();

    expect(within(pie).getByRole('link', { name: 'Canchas' })).toHaveAttribute('aria-current', 'page');
  });
});
