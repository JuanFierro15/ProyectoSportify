import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ReservasProvider } from '../../context/ReservasContext';
import { VistaCanchasProvider } from '../../context/VistaCanchasContext';
import EventoCTA from './EventoCTA';

// Para probar un deporte sin canchas; con `slug: null` todo queda como en la semilla.
const sinCanchas = vi.hoisted(() => ({ slug: null }));

vi.mock('../../lib/canchas', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    canchasDelDeporte: (canchas, slug) =>
      slug === sinCanchas.slug ? [] : actual.canchasDelDeporte(canchas, slug),
  };
});

function simularMovimiento(queryActiva) {
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    matches: query === queryActiva,
    media: query,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

function montar() {
  const vista = render(
    <ReservasProvider>
      <VistaCanchasProvider>
        <EventoCTA />
      </VistaCanchasProvider>
    </ReservasProvider>
  );
  const seccion = vista.container.querySelector('#eventos');
  const enlace = screen.getByRole('link', { name: 'Reserva un evento' });
  const accion = seccion.querySelector('.evento-cta__accion');
  const galeria = seccion.querySelector('.evento-cta__galeria');
  const panel = galeria.querySelector('.ag-panel');
  const [entradaTexto] = gsap.getTweensOf(accion);
  const [entradaGaleria] = gsap.getTweensOf(galeria);
  return { ...vista, seccion, enlace, accion, galeria, panel, entradaTexto, entradaGaleria };
}

// Llamadas de `addEventListener`/`removeEventListener` de `focusin` sobre la sección.
function escuchasDeFoco(spy) {
  return spy.mock.calls
    .filter(([tipo], i) => tipo === 'focusin' && spy.mock.contexts[i].id === 'eventos')
    .map(([, fn]) => fn);
}

describe('EventoCTA - foco y lectores de pantalla', () => {
  let matchMediaOriginal;

  beforeEach(() => {
    matchMediaOriginal = window.matchMedia;
    simularMovimiento('(prefers-reduced-motion: no-preference)');
  });

  afterEach(() => {
    window.matchMedia = matchMediaOriginal;
    ScrollTrigger.getAll().forEach((t) => t.kill());
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('las entradas ocultan solo con opacidad: nada queda en visibility hidden', () => {
    const { accion, galeria } = montar();

    for (const el of [accion, galeria]) {
      expect(el.style.opacity).toBe('0');
      expect(el.style.visibility).not.toBe('hidden');
    }
  });

  it('el foco en el botón completa solo la entrada del texto', () => {
    const { enlace, accion, galeria, entradaTexto, entradaGaleria } = montar();

    enlace.focus();

    expect(accion.style.opacity).toBe('1');
    expect(entradaTexto.progress()).toBe(1);
    expect(entradaTexto.paused()).toBe(true);
    expect(galeria.style.opacity).toBe('0');
    expect(entradaGaleria.progress()).toBe(0);
  });

  it('el foco en un panel completa solo la entrada de la galería', () => {
    const { panel, galeria, accion, entradaTexto } = montar();

    panel.focus();

    expect(galeria.style.opacity).toBe('1');
    expect(accion.style.opacity).toBe('0');
    expect(entradaTexto.progress()).toBe(0);
  });

  it.each([
    ['el botón', 'enlace', 'entradaTexto'],
    ['un panel', 'panel', 'entradaGaleria'],
  ])('al subir con el foco en %s, la entrada sigue visible', (_nombre, elemento, entrada) => {
    const vista = montar();
    const tween = vista[entrada];
    // En jsdom no hay layout y GSAP mueve el nodo para medirlo, lo que le
    // quita el foco; en el navegador sigue enfocado.
    vi.spyOn(document, 'activeElement', 'get').mockReturnValue(vista[elemento]);

    tween.reverse();
    tween.scrollTrigger.vars.onLeaveBack(tween.scrollTrigger);

    expect(tween.progress()).toBe(1);
    expect(tween.paused()).toBe(true);
    expect(tween.scrollTrigger.vars.toggleActions).toBe('play none none reverse');
  });

  it('al subir sin foco dentro, el reverse sigue su curso', () => {
    const { entradaTexto } = montar();
    entradaTexto.progress(1);

    entradaTexto.reverse();
    entradaTexto.scrollTrigger.vars.onLeaveBack(entradaTexto.scrollTrigger);

    expect(entradaTexto.reversed()).toBe(true);
    expect(entradaTexto.paused()).toBe(false);
  });

  it('las cifras exponen al lector solo el valor final mientras el conteo va en 0', () => {
    const { seccion } = montar();
    const animadas = [...seccion.querySelectorAll('.evento-cta__stat-numero[data-valor]')];

    expect(animadas).toHaveLength(3);
    for (const el of animadas) {
      expect(el).toHaveTextContent(/^0$/);
      expect(el).toHaveAttribute('aria-hidden', 'true');
      const lectura = el.parentElement.querySelectorAll('.show-for-sr');
      expect(lectura).toHaveLength(1);
      expect(lectura[0].textContent).toBe(el.dataset.valor);
      expect(lectura[0]).not.toHaveAttribute('aria-hidden');
    }
    const horario = seccion.querySelector('.evento-cta__stat-numero:not([data-valor])');
    expect(horario).not.toHaveAttribute('aria-hidden');
    expect(horario.parentElement.querySelector('.show-for-sr')).toBeNull();
  });

  it('al desmontar quita el listener de foco y revierte las animaciones', () => {
    const agregar = vi.spyOn(EventTarget.prototype, 'addEventListener');
    const quitar = vi.spyOn(EventTarget.prototype, 'removeEventListener');
    const { enlace, accion, galeria, unmount } = montar();
    enlace.focus();
    const [alEnfocar] = escuchasDeFoco(agregar);
    expect(alEnfocar).toBeDefined();

    unmount();

    expect(escuchasDeFoco(quitar)).toContain(alEnfocar);
    expect(gsap.getTweensOf(accion)).toHaveLength(0);
    expect(accion.style.opacity).toBe('');
    expect(galeria.style.opacity).toBe('');
  });

  it('con movimiento reducido no anima ni escucha el foco', () => {
    simularMovimiento('(prefers-reduced-motion: reduce)');
    const agregar = vi.spyOn(EventTarget.prototype, 'addEventListener');

    const { accion, galeria, entradaTexto, entradaGaleria } = montar();

    expect(entradaTexto).toBeUndefined();
    expect(entradaGaleria).toBeUndefined();
    expect(accion.style.opacity).toBe('');
    expect(galeria.style.opacity).toBe('');
    expect(escuchasDeFoco(agregar)).toHaveLength(0);
  });
});

describe('EventoCTA - fotos de la galería', () => {
  afterEach(() => {
    sinCanchas.slug = null;
    localStorage.clear();
  });

  it('cada panel usa la foto de 720 px y la grande solo desde 64em', () => {
    const { container } = montar();
    const imagenes = [...container.querySelectorAll('.ag-panel img')];

    expect(
      imagenes.map((img) => [
        img.getAttribute('src'),
        img.previousElementSibling.getAttribute('media'),
        img.previousElementSibling.getAttribute('srcset'),
      ])
    ).toEqual([
      ['/img/canchas/futbol-1.webp', '(min-width: 64em)', '/img/canchas/futbol-1-lg.webp'],
      ['/img/canchas/voley-1.webp', '(min-width: 64em)', '/img/canchas/voley-1-lg.webp'],
      ['/img/canchas/padel-1.webp', '(min-width: 64em)', '/img/canchas/padel-1-lg.webp'],
    ]);
  });

  it('un tipo de evento sin cancha queda sin foto y no rompe la sección', () => {
    sinCanchas.slug = 'padel';
    const { container } = montar();
    const imagenes = [...container.querySelectorAll('.ag-panel img')];

    expect(imagenes).toHaveLength(3);
    expect(imagenes.filter((img) => !img.hasAttribute('src'))).toHaveLength(1);
    expect(container.querySelectorAll('.ag-panel picture')).toHaveLength(2);
  });
});
