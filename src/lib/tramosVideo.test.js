import { describe, it, expect } from 'vitest';
import {
  MEDIA_VIDEO_VERTICAL,
  ORDEN_PORTADA,
  deporteEnTiempo,
  inicioDeTramo,
  progresoDeTramo,
} from './tramosVideo';

describe('tramosVideo', () => {
  it('exporta la media query vertical y el orden de la portada', () => {
    expect(MEDIA_VIDEO_VERTICAL).toBe('(max-aspect-ratio: 2/3)');
    expect(ORDEN_PORTADA).toEqual(['padel', 'futbol', 'voley-playa']);
  });

  it.each([
    [0, 'padel'],
    [2.1699, 'padel'],
    [2.17, 'futbol'],
    [5.1699, 'futbol'],
    [5.17, 'voley-playa'],
    [8.8299, 'voley-playa'],
    [8.83, 'padel'],
    [9.083, 'padel'],
    [-0.1, 'padel'],
    [-3, 'padel'],
    [Number.NaN, 'padel'],
    [Number.POSITIVE_INFINITY, 'padel'],
    [Number.NEGATIVE_INFINITY, 'padel'],
  ])('deporteEnTiempo(%s) es %s', (t, slug) => {
    expect(deporteEnTiempo(t)).toBe(slug);
  });

  it('salta a cada deporte ya pasada la transición', () => {
    expect(inicioDeTramo('padel')).toBe(0);
    expect(inicioDeTramo('futbol')).toBe(2.5);
    expect(inicioDeTramo('voley-playa')).toBe(5.5);
    expect(inicioDeTramo('tenis')).toBeNull();
    expect(inicioDeTramo(undefined)).toBeNull();
  });

  it.each([
    [0, 0],
    [1.085, 0.5],
    [2.1699, 0.999954],
    [2.17, 0],
    [3.67, 0.5],
    [5.1699, 0.999967],
    [5.17, 0],
    [7, 0.5],
    [8.8299, 0.999973],
    [8.83, 0],
    [9.083, 0],
    [-1, 0],
    [Number.NaN, 0],
    [Number.POSITIVE_INFINITY, 0],
    [Number.NEGATIVE_INFINITY, 0],
  ])('progresoDeTramo(%s) es %s', (t, progreso) => {
    expect(progresoDeTramo(t)).toBeCloseTo(progreso, 6);
  });
});
