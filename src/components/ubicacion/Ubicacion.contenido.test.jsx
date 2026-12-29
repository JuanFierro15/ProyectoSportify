import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import Ubicacion from './Ubicacion';
import negocio from '../../data/negocio.json';

const PANTALLA_ANCHA = '(min-width: 64em)';

// `matchMedia` con el ancho bajo control: `cambiar` avisa a quien escucha.
function simularAncho(inicial) {
  const oyentes = new Set();
  const consulta = {
    matches: inicial,
    media: PANTALLA_ANCHA,
    addEventListener: (_tipo, fn) => oyentes.add(fn),
    removeEventListener: (_tipo, fn) => oyentes.delete(fn),
  };
  window.matchMedia = vi.fn().mockImplementation((query) =>
    query === PANTALLA_ANCHA
      ? consulta
      : {
          matches: false,
          media: query,
          addListener: () => {},
          removeListener: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
        }
  );
  const cambiar = (ancha) => {
    act(() => {
      consulta.matches = ancha;
      oyentes.forEach((fn) => fn());
    });
  };
  return { oyentes, cambiar };
}

function montar() {
  const vista = render(<Ubicacion />);
  const seccion = vista.container.querySelector('#ubicacion');
  const panel = seccion.querySelector('.ubicacion__texto');
  const mapa = seccion.querySelector('.ubicacion__mapa');
  const orden = () =>
    [...seccion.querySelectorAll('a, iframe')].map((el) =>
      el.tagName === 'IFRAME' ? 'mapa' : 'enlace'
    );
  return { ...vista, seccion, panel, mapa, orden };
}

describe('Ubicacion - contenido y orden', () => {
  let matchMediaOriginal;

  beforeEach(() => {
    matchMediaOriginal = window.matchMedia;
  });

  afterEach(() => {
    window.matchMedia = matchMediaOriginal;
  });

  it('muestra los datos del local sin rótulo ni texto introductorio', () => {
    simularAncho(true);
    const { seccion } = montar();

    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Visítanos');
    expect([...seccion.querySelectorAll('li')].map((li) => li.textContent)).toEqual([
      `${negocio.direccion}, ${negocio.zona}, ${negocio.ciudad}`,
      `${negocio.dias}, 8:00 - 21:00`,
      '310 774 0572',
    ]);
    expect(screen.getByRole('link', { name: '310 774 0572' })).toHaveAttribute(
      'href',
      `tel:+57${negocio.telefono}`
    );
    expect(seccion).not.toHaveTextContent('Ven a jugar con nosotros');
    expect(seccion).not.toHaveTextContent('Ubicación');
  });

  it('"Cómo llegar" abre el mapa en una pestaña nueva y el iframe carga en diferido', () => {
    simularAncho(true);
    montar();
    const enlace = screen.getByRole('link', { name: /Cómo llegar/ });

    expect(enlace).toHaveAttribute('href', negocio.mapaEnlace);
    expect(enlace).toHaveAttribute('target', '_blank');
    expect(enlace).toHaveAttribute('rel', 'noopener noreferrer');
    const iframe = screen.getByTitle('Mapa con la ubicación del local');
    expect(iframe).toHaveAttribute('loading', 'lazy');
    expect(iframe).toHaveAttribute('src', negocio.mapaEmbed);
  });

  it('en pantalla ancha el foco va por el panel y después por el mapa', () => {
    simularAncho(true);
    const { orden } = montar();

    expect(orden()).toEqual(['enlace', 'enlace', 'mapa']);
  });

  it('bajo large el foco va primero por el mapa, que se ve arriba', () => {
    simularAncho(false);
    const { orden } = montar();

    expect(orden()).toEqual(['mapa', 'enlace', 'enlace']);
  });

  it('al cambiar de ancho reordena sin mover el mapa, que no se recarga', () => {
    const { cambiar } = simularAncho(true);
    const { mapa, orden } = montar();
    const observador = new MutationObserver(() => {});
    observador.observe(mapa.parentElement, { childList: true });

    cambiar(false);
    expect(orden()).toEqual(['mapa', 'enlace', 'enlace']);
    cambiar(true);
    expect(orden()).toEqual(['enlace', 'enlace', 'mapa']);

    const movidos = observador.takeRecords().flatMap((r) => [...r.removedNodes]);
    observador.disconnect();
    expect(movidos.length).toBeGreaterThan(0);
    expect(movidos).not.toContain(mapa);
  });

  it('al reordenar conserva el foco que estaba en el panel', () => {
    const { cambiar } = simularAncho(true);
    montar();
    const enlace = screen.getByRole('link', { name: /Cómo llegar/ });
    enlace.focus();
    const enfocar = vi.spyOn(enlace, 'focus');

    cambiar(false);

    expect(document.activeElement).toBe(enlace);
    expect(enfocar).toHaveBeenCalledWith({ preventScroll: true });
  });

  it('al desmontar deja de escuchar el ancho', () => {
    const { oyentes } = simularAncho(true);
    const { unmount } = montar();
    expect(oyentes.size).toBe(1);

    unmount();

    expect(oyentes.size).toBe(0);
  });
});
