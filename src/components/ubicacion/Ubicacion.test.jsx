import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Ubicacion from './Ubicacion';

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
  const vista = render(<Ubicacion />);
  const enlace = screen.getByRole('link', { name: /Cómo llegar/ });
  const accion = vista.container.querySelector('.ubicacion__accion');
  const mapa = vista.container.querySelector('.ubicacion__mapa');
  const iframe = mapa.querySelector('iframe');
  // jsdom no trae scrollIntoView.
  mapa.scrollIntoView = vi.fn();
  const [entradaTexto] = gsap.getTweensOf(accion);
  const [entradaMapa] = gsap.getTweensOf(mapa);
  return { ...vista, enlace, accion, mapa, iframe, entradaTexto, entradaMapa };
}

// Lo que ocurre en el navegador al entrar a un iframe de otro origen: cambia
// `activeElement` y la ventana recibe `blur`, sin `focusin`.
function enfocarDesdeFuera(elemento) {
  vi.spyOn(document, 'activeElement', 'get').mockReturnValue(elemento);
  window.dispatchEvent(new Event('blur'));
}

const TIPOS = ['focusin', 'keydown', 'pointerdown', 'blur'];

// Listeners propios: `focusin` de la sección y los de la ventana.
function escuchas(spy) {
  return spy.mock.calls
    .filter(([tipo], i) => {
      const destino = spy.mock.contexts[i];
      return TIPOS.includes(tipo) && (destino === window || destino.id === 'ubicacion');
    })
    .map(([tipo, fn]) => ({ tipo, fn }));
}

describe('Ubicacion - foco', () => {
  let matchMediaOriginal;

  beforeEach(() => {
    matchMediaOriginal = window.matchMedia;
    simularMovimiento('(prefers-reduced-motion: no-preference)');
  });

  afterEach(() => {
    window.matchMedia = matchMediaOriginal;
    ScrollTrigger.getAll().forEach((t) => t.kill());
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('las entradas ocultan solo con opacidad: nada queda en visibility hidden', () => {
    const { accion, mapa } = montar();

    for (const el of [accion, mapa]) {
      expect(el.style.opacity).toBe('0');
      expect(el.style.visibility).not.toBe('hidden');
    }
  });

  it('el foco en un enlace completa solo la entrada del texto', () => {
    const { enlace, accion, mapa, entradaTexto } = montar();

    enlace.focus();

    expect(accion.style.opacity).toBe('1');
    expect(entradaTexto.paused()).toBe(true);
    expect(mapa.style.opacity).toBe('0');
    expect(mapa.scrollIntoView).not.toHaveBeenCalled();
  });

  it('el foco en el mapa, que llega como blur de la ventana, completa su entrada', () => {
    const { iframe, mapa, accion } = montar();

    enfocarDesdeFuera(iframe);

    expect(mapa.style.opacity).toBe('1');
    expect(accion.style.opacity).toBe('0');
  });

  it.each([
    ['un enlace', 'enlace', 'entradaTexto'],
    ['el mapa', 'iframe', 'entradaMapa'],
  ])('al subir con el foco en %s, la entrada sigue visible', (_nombre, elemento, entrada) => {
    const vista = montar();
    const tween = vista[entrada];
    vi.spyOn(document, 'activeElement', 'get').mockReturnValue(vista[elemento]);

    tween.progress(1).reverse();
    tween.scrollTrigger.vars.onLeaveBack(tween.scrollTrigger);

    expect(tween.progress()).toBe(1);
    expect(tween.paused()).toBe(true);
    expect(tween.scrollTrigger.vars.toggleActions).toBe('play none none reverse');
  });

  it('al llegar al mapa con Tab lo muestra completo', () => {
    const { iframe, mapa } = montar();

    fireEvent.keyDown(window, { key: 'Tab' });
    enfocarDesdeFuera(iframe);

    expect(mapa.scrollIntoView).toHaveBeenCalledWith({ block: 'nearest' });
  });

  it.each([
    ['sin teclado', () => {}],
    ['con otra tecla', () => fireEvent.keyDown(window, { key: 'ArrowDown' })],
    [
      'con clic o toque después de un Tab',
      () => {
        fireEvent.keyDown(window, { key: 'Tab' });
        fireEvent.pointerDown(window);
      },
    ],
    [
      'mucho después de un Tab',
      () => {
        vi.useFakeTimers({ toFake: ['Date'] });
        fireEvent.keyDown(window, { key: 'Tab' });
        vi.setSystemTime(Date.now() + 1000);
      },
    ],
  ])('no desplaza la página al entrar al mapa %s', (_nombre, antes) => {
    const { iframe, mapa } = montar();

    antes();
    enfocarDesdeFuera(iframe);

    expect(mapa.scrollIntoView).not.toHaveBeenCalled();
  });

  it('un blur de la ventana con el foco fuera del mapa no hace nada', () => {
    const { enlace, accion, mapa } = montar();

    fireEvent.keyDown(window, { key: 'Tab' });
    enfocarDesdeFuera(enlace);

    expect(accion.style.opacity).toBe('0');
    expect(mapa.scrollIntoView).not.toHaveBeenCalled();
  });

  it('al desmontar quita sus listeners y revierte las animaciones', () => {
    const agregar = vi.spyOn(EventTarget.prototype, 'addEventListener');
    const agregarVentana = vi.spyOn(window, 'addEventListener');
    const quitar = vi.spyOn(EventTarget.prototype, 'removeEventListener');
    const quitarVentana = vi.spyOn(window, 'removeEventListener');
    const { accion, mapa, unmount } = montar();
    const propias = [...escuchas(agregar), ...escuchas(agregarVentana)];
    expect(new Set(propias.map((e) => e.tipo))).toEqual(new Set(TIPOS));

    unmount();

    const quitadas = [...escuchas(quitar), ...escuchas(quitarVentana)];
    for (const escucha of propias) {
      expect(quitadas).toContainEqual(escucha);
    }
    expect(accion.style.opacity).toBe('');
    expect(mapa.style.opacity).toBe('');
  });

  it('con movimiento reducido no anima ni escucha el foco', () => {
    simularMovimiento('(prefers-reduced-motion: reduce)');
    const agregar = vi.spyOn(EventTarget.prototype, 'addEventListener');
    const agregarVentana = vi.spyOn(window, 'addEventListener');

    const { accion, mapa, entradaTexto, entradaMapa } = montar();

    expect(entradaTexto).toBeUndefined();
    expect(entradaMapa).toBeUndefined();
    expect(accion.style.opacity).toBe('');
    expect(mapa.style.opacity).toBe('');
    const tipos = [...escuchas(agregar), ...escuchas(agregarVentana)].map((e) => e.tipo);
    expect(tipos).not.toContain('focusin');
    expect(tipos).not.toContain('blur');
  });
});
