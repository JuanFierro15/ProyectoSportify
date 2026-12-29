import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render } from '@testing-library/react';
import { programarTorneo } from '../../../lib/torneo';
import Bracket from './Bracket';

const PARTIDOS_8_EQUIPOS = programarTorneo({
  orden: [1, 2, 3, 4, 5, 6, 7, 8],
  canchaIds: ['futbol-1', 'futbol-2'],
  horaInicio: '14:00',
  minutosTurno: 30,
});

describe('Bracket - clase de las líneas', () => {
  const anchoOriginal = window.innerWidth;

  afterEach(() => {
    window.innerWidth = anchoOriginal;
  });

  // En computador llega una línea a la final por cada lado; en celular, una sola.
  it.each([
    ['computador', 1280, 2],
    ['celular', 390, 1],
  ])('en %s marca solo las líneas que llegan a la final', (_vista, ancho, finales) => {
    window.innerWidth = ancho;

    const { container } = render(<Bracket partidos={PARTIDOS_8_EQUIPOS} />);

    const lineas = Array.from(container.querySelectorAll('line'));
    const deLaFinal = container.querySelectorAll('line.bracket-torneo__linea--final');
    expect(deLaFinal).toHaveLength(finales);
    expect(lineas.length).toBeGreaterThan(finales);
    lineas.forEach((linea) => {
      expect(linea).toHaveClass('bracket-torneo__linea');
    });
  });
});
