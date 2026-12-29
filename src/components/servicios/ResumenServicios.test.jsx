import React from 'react';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { VistaCanchasProvider } from '../../context/VistaCanchasContext';
import { DEPORTES, deportePorSlug } from '../../data/deportes';
import semilla from '../../data/canchas.json';
import ResumenServicios from './ResumenServicios';

// Valores que cada prueba puede cambiar; con `null` queda el del proyecto.
const cambios = vi.hoisted(() => ({
  canchas: null,
  deportes: null,
  maximo: null,
  minimo: null,
  descuento: null,
  cancelacion: null,
}));

vi.mock('../../context/ReservasContext', async () => {
  const { default: datos } = await import('../../data/canchas.json');
  return { useReservas: () => ({ canchas: cambios.canchas ?? datos.canchas }) };
});

vi.mock('../../data/deportes', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    get DEPORTES() {
      return cambios.deportes ?? actual.DEPORTES;
    },
  };
});

vi.mock('../../lib/precios', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    get MAX_HORAS_SEGUIDAS() {
      return cambios.maximo ?? actual.MAX_HORAS_SEGUIDAS;
    },
    get MIN_HORAS_BENEFICIO() {
      return cambios.minimo ?? actual.MIN_HORAS_BENEFICIO;
    },
    get DESCUENTO_POR_HORA() {
      return cambios.descuento ?? actual.DESCUENTO_POR_HORA;
    },
  };
});

vi.mock('../../data/negocio.json', async (importOriginal) => {
  const { default: actual } = await importOriginal();
  return {
    default: {
      ...actual,
      cancelacion: {
        get horasMinimas() {
          return cambios.cancelacion ?? actual.cancelacion.horasMinimas;
        },
      },
    },
  };
});

const ENLACES = {
  futbol: 'Ver canchas de fútbol',
  'voley-playa': 'Ver canchas de vóley playa',
  padel: 'Ver canchas de pádel',
};

function montar() {
  const vista = render(
    <VistaCanchasProvider>
      <ResumenServicios />
    </VistaCanchasProvider>
  );
  const seccion = vista.container.querySelector('#servicios');
  const franja = (slug) => seccion.querySelector(`article[data-sport="${slug}"]`);
  return { ...vista, seccion, franja };
}

function canchasDeMuestra(total) {
  return Array.from({ length: total }, (_, i) => ({ id: `x-${i}`, deporte: 'futbol', precioHora: 1000 }));
}

function luminancia(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const s = parseInt(hex.slice(i, i + 2), 16) / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

afterEach(() => {
  Object.keys(cambios).forEach((clave) => {
    cambios[clave] = null;
  });
  window.history.replaceState(null, '', '/');
});

describe('ResumenServicios - contenido', () => {
  it('muestra el encabezado, las tres franjas en orden y los tres puntos finales', () => {
    const { seccion } = montar();

    expect(screen.getByRole('region', { name: 'Tres deportes, nueve canchas' })).toBe(seccion);
    expect(seccion).toHaveTextContent(
      'Reserva de 1 a 3 horas seguidas. Desde 2 horas pagas $5.000 menos por cada una y el agua va por nuestra cuenta.'
    );
    expect([...seccion.querySelectorAll('article')].map((a) => a.dataset.sport)).toEqual([
      'futbol',
      'voley-playa',
      'padel',
    ]);
    expect(screen.getAllByRole('heading').map((h) => [h.tagName, h.textContent])).toEqual([
      ['H2', 'Tres deportes, nueve canchas'],
      ['H3', 'Fútbol'],
      ['H3', 'Vóley playa'],
      ['H3', 'Pádel'],
      ['H2', 'Y todo lo demás, resuelto'],
      ['H3', 'Pregúntale al asistente'],
      ['H3', 'Cambio de planes'],
      ['H3', 'Llega cómodo'],
    ]);
    expect(screen.getAllByRole('listitem').map((li) => li.querySelector('p').textContent)).toEqual([
      'Te dice precios, horarios y cómo llegar, y te ayuda a reservar conversando.',
      'Cancela hasta 6 horas antes con el código de tu reserva.',
      'Parqueadero, vestuarios con duchas, graderías y zona de espera con sombra.',
    ]);
  });

  it('cada franja lleva el resumen, el precio y el enlace de su deporte', () => {
    const { franja } = montar();
    const precios = {
      futbol: 'Desde $100.000 la hora',
      'voley-playa': '$45.000 la hora',
      padel: '$65.000 la hora',
    };

    for (const [slug, precio] of Object.entries(precios)) {
      const dentro = within(franja(slug));
      expect(dentro.getByText(deportePorSlug(slug).resumen)).toBeInTheDocument();
      expect(dentro.getByText(precio)).toBeInTheDocument();
      expect(dentro.getByRole('link', { name: ENLACES[slug] })).toHaveAttribute('href', `/reservar/${slug}`);
    }
  });
});

describe('ResumenServicios - datos del proyecto', () => {
  it.each([
    [1, 'Tres deportes, una cancha'],
    [2, 'Tres deportes, dos canchas'],
    [10, 'Tres deportes, diez canchas'],
    [11, 'Tres deportes, 11 canchas'],
  ])('con %i canchas el título dice "%s"', (total, titulo) => {
    cambios.canchas = canchasDeMuestra(total);
    montar();

    expect(screen.getByRole('heading', { name: titulo })).toBeInTheDocument();
  });

  it.each([
    [1, 'Un deporte, nueve canchas'],
    [4, 'Cuatro deportes, nueve canchas'],
  ])('con %i deportes el título dice "%s"', (total, titulo) => {
    cambios.deportes = [...DEPORTES, ...DEPORTES].slice(0, total);
    montar();

    expect(screen.getByRole('heading', { name: titulo })).toBeInTheDocument();
  });

  it('las horas, el descuento y el plazo de cancelación salen de las constantes', () => {
    Object.assign(cambios, { maximo: 5, minimo: 4, descuento: 7000, cancelacion: 12 });
    const { seccion } = montar();

    expect(seccion).toHaveTextContent(
      'Reserva de 1 a 5 horas seguidas. Desde 4 horas pagas $7.000 menos por cada una'
    );
    expect(seccion).toHaveTextContent('Cancela hasta 12 horas antes');
  });

  it('con una sola hora usa el singular', () => {
    Object.assign(cambios, { maximo: 1, minimo: 1, cancelacion: 1 });
    const { seccion } = montar();

    expect(seccion).toHaveTextContent('Reserva de 1 a 1 hora seguidas. Desde 1 hora pagas');
    expect(seccion).toHaveTextContent('Cancela hasta 1 hora antes');
  });

  it('el precio sigue a las canchas', () => {
    cambios.canchas = semilla.canchas.map((c) => ({ ...c, precioHora: 80000 }));
    const { franja } = montar();

    expect(within(franja('futbol')).getByText('$80.000 la hora')).toBeInTheDocument();
  });

  it.each(Object.keys(ENLACES))('%s sin canchas no muestra precio y los demás siguen bien', (sin) => {
    cambios.canchas = semilla.canchas.filter((c) => c.deporte !== sin);
    const { seccion, franja } = montar();

    expect(franja(sin)).not.toHaveTextContent('$');
    expect(franja(sin).querySelector('.resumen-servicios__precio')).toBeNull();
    expect(within(franja(sin)).getByRole('link', { name: ENLACES[sin] })).toBeInTheDocument();
    expect(seccion.textContent).not.toMatch(/undefined|NaN/);
    for (const slug of Object.keys(ENLACES).filter((s) => s !== sin)) {
      expect(franja(slug)).toHaveTextContent('la hora');
      expect(franja(slug).querySelector('img')).toHaveAttribute('src');
    }
    // La foto de vóley es propia de la portada: no depende de las canchas.
    expect(franja(sin).querySelectorAll('img')).toHaveLength(sin === 'voley-playa' ? 1 : 0);
  });

  it('si la cancha de la foto no tiene imagen no deja un marco roto', () => {
    cambios.canchas = semilla.canchas.map((c) => (c.id === 'padel-1' ? { ...c, imagen: null } : c));
    const { franja } = montar();

    expect(franja('padel').querySelector('.resumen-servicios__marco')).toBeNull();
    expect(franja('padel')).toHaveTextContent('$65.000 la hora');
  });
});

describe('ResumenServicios - fotos y colores', () => {
  it('cada foto va antes del texto, con alt, medidas, carga diferida y versión grande desde 64em', () => {
    const { franja } = montar();
    const fotos = {
      futbol: ['/img/canchas/futbol-2.webp', '/img/canchas/futbol-2-lg.webp', '892'],
      'voley-playa': ['/img/portada/voley.webp', '/img/portada/voley-lg.webp', '406'],
      padel: ['/img/canchas/padel-1.webp', '/img/canchas/padel-1-lg.webp', '892'],
    };

    for (const [slug, [chica, grande, alto]] of Object.entries(fotos)) {
      const marco = franja(slug).firstElementChild;
      expect(marco).toHaveClass('resumen-servicios__marco');
      const img = marco.querySelector('picture img');
      expect(img).toHaveAttribute('src', chica);
      expect(img.getAttribute('alt').length).toBeGreaterThan(20);
      expect(img).toHaveAttribute('width', '720');
      expect(img).toHaveAttribute('height', alto);
      expect(img).toHaveAttribute('loading', 'lazy');
      expect(img).toHaveAttribute('decoding', 'async');
      const fuente = marco.querySelector('source');
      expect(fuente).toHaveAttribute('media', '(min-width: 64em)');
      expect(fuente).toHaveAttribute('srcset', grande);
      for (const ruta of [chica, grande]) {
        expect(existsSync(resolve('public', ruta.slice(1)))).toBe(true);
      }
    }
  });

  it('el color de cada franja sale de colorCampo y su texto se lee a 4,5:1', () => {
    const { franja } = montar();

    for (const slug of Object.keys(ENLACES)) {
      const campo = franja(slug).style.getPropertyValue('--campo');
      const texto = franja(slug).style.getPropertyValue('--campo-contraste');
      expect(campo).toBe(deportePorSlug(slug).colorCampo);
      const [clara, oscura] = [luminancia(campo), luminancia(texto)].sort((a, b) => b - a);
      expect((clara + 0.05) / (oscura + 0.05)).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe('ResumenServicios - enlaces', () => {
  // Anota si el componente canceló el clic y evita que jsdom intente navegar.
  function clic(elemento, opciones) {
    let cancelado;
    const anotar = (e) => {
      cancelado = e.defaultPrevented;
      e.preventDefault();
    };
    window.addEventListener('click', anotar);
    fireEvent.click(elemento, opciones);
    window.removeEventListener('click', anotar);
    return cancelado;
  }

  it.each(Object.entries(ENLACES))('el clic normal en %s abre su reserva sin recargar', (slug, nombre) => {
    montar();

    expect(clic(screen.getByRole('link', { name: nombre }))).toBe(true);
    expect(window.location.pathname).toBe(`/reservar/${slug}`);
  });

  it.each([{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { button: 1 }])(
    'con %o se comporta como un enlace',
    (opciones) => {
      montar();

      expect(clic(screen.getByRole('link', { name: ENLACES.futbol }), opciones)).toBe(false);
      expect(window.location.pathname).toBe('/');
    }
  );
});

describe('ResumenServicios - movimiento', () => {
  let matchMediaOriginal;

  function simularMovimiento(consultaActiva) {
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query === consultaActiva,
      media: query,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
  }

  beforeEach(() => {
    matchMediaOriginal = window.matchMedia;
  });

  afterEach(() => {
    window.matchMedia = matchMediaOriginal;
    ScrollTrigger.getAll().forEach((t) => t.kill());
  });

  it('cada foto se acerca desde 1.08, una sola vez y sin ocultar nada', () => {
    simularMovimiento('(prefers-reduced-motion: no-preference)');
    const { seccion, unmount } = montar();
    const fotos = [...seccion.querySelectorAll('.resumen-servicios__foto')];

    expect(fotos).toHaveLength(3);
    for (const foto of fotos) {
      const [entrada] = gsap.getTweensOf(foto);
      expect(entrada.vars.scale).toBe(1.08);
      expect(entrada.vars.scrollTrigger).toMatchObject({
        trigger: foto.parentElement.parentElement,
        start: 'top 80%',
        once: true,
      });
    }
    for (const el of seccion.querySelectorAll('*')) {
      expect(el.style.opacity).toBe('');
      expect(el.style.visibility).toBe('');
    }

    unmount();

    for (const foto of fotos) {
      expect(gsap.getTweensOf(foto)).toHaveLength(0);
      expect(foto.style.transform).toBe('');
    }
    expect(ScrollTrigger.getAll()).toHaveLength(0);
  });

  it('con movimiento reducido no anima las fotos', () => {
    simularMovimiento('(prefers-reduced-motion: reduce)');
    const { seccion } = montar();

    for (const foto of seccion.querySelectorAll('.resumen-servicios__foto')) {
      expect(gsap.getTweensOf(foto)).toHaveLength(0);
      expect(foto.style.transform).toBe('');
    }
  });
});
