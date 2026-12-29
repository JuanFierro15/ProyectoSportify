import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ReservasProvider } from '../../context/ReservasContext';
import { VistaCanchasProvider } from '../../context/VistaCanchasContext';
import EventoCTA from './EventoCTA';
import negocio from '../../data/negocio.json';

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
  const lista = seccion.querySelector('.evento-cta__lista');
  const [entradaTexto] = gsap.getTweensOf(accion);
  const [entradaLista] = gsap.getTweensOf(lista);
  return { ...vista, seccion, enlace, accion, lista, entradaTexto, entradaLista };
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
    const { accion, lista } = montar();

    for (const el of [accion, lista]) {
      expect(el.style.opacity).toBe('0');
      expect(el.style.visibility).not.toBe('hidden');
    }
  });

  it('el foco en el botón completa solo la entrada del texto', () => {
    const { enlace, accion, lista, entradaTexto, entradaLista } = montar();

    enlace.focus();

    expect(accion.style.opacity).toBe('1');
    expect(entradaTexto.progress()).toBe(1);
    expect(entradaTexto.paused()).toBe(true);
    expect(lista.style.opacity).toBe('0');
    expect(entradaLista.progress()).toBe(0);
  });

  it.each([
    ['el botón', 'enlace', 'entradaTexto'],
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

  it('el foco dentro de la lista completa solo su entrada', () => {
    const { seccion, lista, accion, entradaLista, entradaTexto } = montar();
    // La lista no tiene controles: se simula el foco sobre ella.
    vi.spyOn(document, 'activeElement', 'get').mockReturnValue(lista);

    fireEvent.focusIn(seccion);

    expect(lista.style.opacity).toBe('1');
    expect(entradaLista.paused()).toBe(true);
    expect(accion.style.opacity).toBe('0');
    expect(entradaTexto.progress()).toBe(0);
  });

  it('al subir con el foco en la lista, su entrada sigue visible', () => {
    const { lista, entradaLista } = montar();
    vi.spyOn(document, 'activeElement', 'get').mockReturnValue(lista);

    entradaLista.progress(1).reverse();
    entradaLista.scrollTrigger.vars.onLeaveBack(entradaLista.scrollTrigger);

    expect(entradaLista.progress()).toBe(1);
    expect(entradaLista.paused()).toBe(true);
  });

  it('al subir sin foco dentro, el reverse sigue su curso', () => {
    const { entradaTexto } = montar();
    entradaTexto.progress(1);

    entradaTexto.reverse();
    entradaTexto.scrollTrigger.vars.onLeaveBack(entradaTexto.scrollTrigger);

    expect(entradaTexto.reversed()).toBe(true);
    expect(entradaTexto.paused()).toBe(false);
  });

  it('al desmontar quita el listener de foco y revierte las animaciones', () => {
    const agregar = vi.spyOn(EventTarget.prototype, 'addEventListener');
    const quitar = vi.spyOn(EventTarget.prototype, 'removeEventListener');
    const { enlace, accion, lista, unmount } = montar();
    enlace.focus();
    const [alEnfocar] = escuchasDeFoco(agregar);
    expect(alEnfocar).toBeDefined();

    unmount();

    expect(escuchasDeFoco(quitar)).toContain(alEnfocar);
    expect(gsap.getTweensOf(accion)).toHaveLength(0);
    expect(accion.style.opacity).toBe('');
    expect(lista.style.opacity).toBe('');
  });

  it('con movimiento reducido no anima ni escucha el foco', () => {
    simularMovimiento('(prefers-reduced-motion: reduce)');
    const agregar = vi.spyOn(EventTarget.prototype, 'addEventListener');

    const { accion, lista, entradaTexto, entradaLista } = montar();

    expect(entradaTexto).toBeUndefined();
    expect(entradaLista).toBeUndefined();
    expect(accion.style.opacity).toBe('');
    expect(lista.style.opacity).toBe('');
    expect(escuchasDeFoco(agregar)).toHaveLength(0);
  });
});

describe('EventoCTA - contenido', () => {
  beforeEach(() => {
    window.history.pushState(null, '', '/');
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('muestra el título, el texto y el enlace, sin rótulo, cifras ni galería', () => {
    const { seccion, enlace } = montar();

    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('¿Torneo o cumpleaños?');
    expect(seccion).toHaveTextContent(
      'Reserva varias canchas y una franja completa para tu evento, en un solo paso.'
    );
    expect(enlace).toHaveAttribute('href', '/reservar/voley-playa?modo=torneo');
    expect(seccion).not.toHaveTextContent('Eventos y torneos');
    expect(seccion).not.toHaveTextContent('canchas combinables');
    expect(seccion).not.toHaveTextContent('Pasa el cursor');
    expect(seccion.querySelector('img')).toBeNull();
  });

  it('lista los tres tipos de evento con el nombre y el detalle del local', () => {
    const { lista } = montar();
    const terminos = [...lista.querySelectorAll('dt')].map((dt) => dt.textContent);
    const detalles = [...lista.querySelectorAll('dd')].map((dd) => dd.textContent);

    expect(lista.tagName).toBe('DL');
    expect(terminos).toEqual(negocio.eventos.map((e) => e.label));
    expect(detalles).toEqual(negocio.eventos.map((e) => e.detalle));
    expect(terminos).toHaveLength(3);
  });

  it('el clic normal abre la reserva en modo torneo, también al repetirlo', () => {
    const { enlace } = montar();

    for (let i = 0; i < 2; i += 1) {
      expect(fireEvent.click(enlace)).toBe(false);
      expect(window.location.pathname + window.location.search).toBe(
        '/reservar/voley-playa?modo=torneo'
      );
    }
  });

  it.each([
    ['con Ctrl', { ctrlKey: true }],
    ['con el botón central', { button: 1 }],
  ])('%s se comporta como un enlace normal', (_nombre, opciones) => {
    const { enlace } = montar();

    expect(fireEvent.click(enlace, opciones)).toBe(true);
    expect(window.location.pathname).toBe('/');
  });
});
