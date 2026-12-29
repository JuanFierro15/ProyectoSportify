import React, { Profiler, StrictMode } from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { gsap } from 'gsap';
import { ReservasProvider } from '../../context/ReservasContext';
import { VistaCanchasProvider } from '../../context/VistaCanchasContext';
import { MEDIA_VIDEO_VERTICAL } from '../../lib/tramosVideo';
import HeroPortada from './HeroPortada';

const REDUCIDO = '(prefers-reduced-motion: reduce)';

const originales = {
  matchMedia: window.matchMedia,
  IntersectionObserver: window.IntersectionObserver,
  ResizeObserver: window.ResizeObserver,
};

let medios;
let observadores;
let medidores;
let cuadros;

function medio(consulta) {
  if (!medios.has(consulta)) {
    medios.set(consulta, { matches: false, oyentes: new Set(), listas: [] });
  }
  return medios.get(consulta);
}

function cambiarMedio(consulta, matches) {
  const estado = medio(consulta);
  estado.matches = matches;
  // El ticker puede correr antes de que el navegador reparta el evento.
  act(() => {
    cuadros.forEach((fn) => fn());
  });
  act(() => {
    estado.listas.forEach((avisar) => avisar());
  });
}

// Como Chromium: cada MediaQueryList recuerda lo último que se le leyó y solo
// avisa `change` si desde entonces cambió.
function listaDeMedios(consulta) {
  const estado = medio(consulta);
  const propios = new Set();
  let visto = estado.matches;
  estado.listas.push(() => {
    if (visto === estado.matches) return;
    visto = estado.matches;
    propios.forEach((oyente) => oyente({ matches: visto }));
  });
  return {
    media: consulta,
    get matches() {
      visto = estado.matches;
      return visto;
    },
    addEventListener: (_, oyente) => {
      propios.add(oyente);
      estado.oyentes.add(oyente);
    },
    removeEventListener: (_, oyente) => {
      propios.delete(oyente);
      estado.oyentes.delete(oyente);
    },
  };
}

function observadorFalso(lista) {
  return class {
    constructor(aviso, opciones) {
      this.aviso = aviso;
      this.opciones = opciones;
      this.elementos = new Set();
      lista.push(this);
    }

    observe(elemento) {
      this.elementos.add(elemento);
    }

    disconnect() {
      this.elementos.clear();
    }
  };
}

function cruzar(elemento, isIntersecting, intersectionRatio = isIntersecting ? 1 : 0) {
  const antes = { isIntersecting: !isIntersecting, intersectionRatio: isIntersecting ? 0 : 1 };
  act(() => {
    observadores
      .filter((o) => o.elementos.has(elemento))
      .forEach((o) => o.aviso([antes, { isIntersecting, intersectionRatio }]));
  });
}

function redimensionar(elemento) {
  act(() => {
    medidores.filter((o) => o.elementos.has(elemento)).forEach((o) => o.aviso([]));
  });
}

// Un cuadro del ticker de GSAP, con el video en el segundo pedido.
function cuadro(video, tiempo) {
  if (tiempo !== undefined) video.currentTime = tiempo;
  act(() => {
    cuadros.forEach((fn) => fn());
  });
}

let reproducir;
let pausar;
let cargar;

beforeEach(() => {
  medios = new Map();
  observadores = [];
  medidores = [];
  cuadros = new Set();
  window.matchMedia = listaDeMedios;
  window.IntersectionObserver = observadorFalso(observadores);
  window.ResizeObserver = observadorFalso(medidores);
  vi.spyOn(gsap.ticker, 'add').mockImplementation((fn) => {
    cuadros.add(fn);
    return fn;
  });
  vi.spyOn(gsap.ticker, 'remove').mockImplementation((fn) => {
    cuadros.delete(fn);
  });
  // Como el navegador: `play` y `pause` avisan con su evento.
  const enMarcha = new WeakSet();
  reproducir = vi
    .spyOn(window.HTMLMediaElement.prototype, 'play')
    .mockImplementation(function play() {
      if (!enMarcha.has(this)) {
        enMarcha.add(this);
        this.dispatchEvent(new Event('play'));
      }
      return Promise.resolve();
    });
  pausar = vi
    .spyOn(window.HTMLMediaElement.prototype, 'pause')
    .mockImplementation(function pause() {
      if (enMarcha.has(this)) {
        enMarcha.delete(this);
        this.dispatchEvent(new Event('pause'));
      }
    });
  cargar = vi
    .spyOn(window.HTMLMediaElement.prototype, 'load')
    .mockImplementation(function load() {
      enMarcha.delete(this);
      this.currentTime = 0;
      this.dispatchEvent(new Event('emptied'));
    });
});

afterEach(() => {
  vi.restoreAllMocks();
  Object.assign(window, originales);
  document.documentElement.style.removeProperty('--alto-barra-inferior');
  window.history.pushState({}, '', '/');
});

function montar(envoltura = (hijos) => hijos) {
  const vista = render(
    envoltura(
      <ReservasProvider>
        <VistaCanchasProvider>
          <HeroPortada />
        </VistaCanchasProvider>
      </ReservasProvider>
    )
  );
  const seccion = vista.container.querySelector('section');
  return {
    ...vista,
    seccion,
    video: vista.container.querySelector('video'),
    barra: screen.getByRole('group', { name: 'Elige un deporte' }),
  };
}

const enlace = () => screen.getByRole('link', { name: 'Reservar cancha' });
const deporte = (nombre) => screen.getByRole('button', { name: new RegExp(`^${nombre}`) });
const botonPausa = () => screen.getByRole('button', { name: /(Pausar|Reproducir) video/ });
const presionados = (barra) =>
  within(barra)
    .getAllByRole('button')
    .map((b) => b.getAttribute('aria-pressed'));
const activos = (barra) =>
  [...barra.querySelectorAll('.hero-portada__deporte--activo')].map(
    (b) => b.firstChild.textContent
  );

describe('HeroPortada - contenido', () => {
  it('muestra el gancho, el enlace y los tres deportes con su precio', () => {
    const { seccion, barra } = montar();

    expect(seccion).toHaveAttribute('id', 'hero-placeholder');
    expect(seccion).toHaveClass('hero-portada');
    expect(seccion).not.toHaveAttribute('data-sport');
    const titulo = screen.getByRole('heading', { level: 1 });
    expect(seccion).toHaveAttribute('aria-labelledby', titulo.id);
    expect(titulo.firstChild.textContent).toBe('Arma el partido');
    expect(titulo.querySelector('.show-for-sr')).toHaveTextContent(
      ': reserva canchas de fútbol, vóley playa y pádel en Neiva'
    );
    expect(
      screen.getByText(
        'La cancha la ponemos nosotros. Elige deporte, día y hora, y reserva en línea.'
      )
    ).toBeInTheDocument();
    expect(enlace()).toHaveAttribute('href', '/reservar/padel');

    const botones = within(barra).getAllByRole('button');
    expect(botones.map((b) => [...b.children].map((h) => h.textContent))).toEqual([
      ['Pádel', '$65.000 la hora'],
      ['Fútbol', 'desde $100.000 la hora'],
      ['Vóley playa', '$45.000 la hora'],
    ]);
    botones.forEach((b) => expect(b).toHaveAttribute('type', 'button'));
    expect(presionados(barra)).toEqual(['false', 'false', 'false']);
    expect(activos(barra)).toEqual(['Pádel']);
    expect(botones[1].style.getPropertyValue('--campo')).toBe('#1f7a45');
  });

  it('pone el video decorativo, en bucle, con la fuente vertical primero', () => {
    const { video } = montar();
    const base = import.meta.env.BASE_URL;

    expect(video).toHaveAttribute('aria-hidden', 'true');
    expect(video).toHaveAttribute('tabindex', '-1');
    expect(video).toHaveAttribute('preload', 'auto');
    expect(video.loop).toBe(true);
    expect(video).toHaveAttribute('playsinline');
    expect(video).toHaveAttribute('poster', `${base}media/hero_portada-poster.webp`);
    const fuentes = video.querySelectorAll('source');
    expect(fuentes).toHaveLength(2);
    expect(fuentes[0]).toHaveAttribute('media', MEDIA_VIDEO_VERTICAL);
    expect(fuentes[0]).toHaveAttribute('src', `${base}media/hero_portada-v.mp4`);
    expect(fuentes[1]).not.toHaveAttribute('media');
    expect(fuentes[1]).toHaveAttribute('src', `${base}media/hero_portada.mp4`);
  });

  it('usa el póster vertical si la ventana es vertical al montar', () => {
    medio(MEDIA_VIDEO_VERTICAL).matches = true;
    const { video } = montar();

    expect(video).toHaveAttribute(
      'poster',
      `${import.meta.env.BASE_URL}media/hero_portada-v-poster.webp`
    );
  });
});

describe('HeroPortada - deportes', () => {
  it('sigue al video: cambia el activo, el enlace y el relleno', () => {
    const { video, seccion, barra } = montar();

    cuadro(video, 3.67);
    expect(activos(barra)).toEqual(['Fútbol']);
    expect(enlace()).toHaveAttribute('href', '/reservar/futbol');
    expect(Number(seccion.style.getPropertyValue('--progreso'))).toBeCloseTo(0.5, 6);
    expect(presionados(barra)).toEqual(['false', 'false', 'false']);

    cuadro(video, 6);
    expect(activos(barra)).toEqual(['Vóley playa']);
    expect(enlace()).toHaveAttribute('href', '/reservar/voley-playa');

    cuadro(video, 8.9);
    expect(activos(barra)).toEqual(['Pádel']);
    expect(seccion.style.getPropertyValue('--progreso')).toBe('0');
    expect(video.currentTime).toBe(8.9);
  });

  it('elige un deporte, repite su tramo, cambia a otro y lo suelta', () => {
    const { video, barra } = montar();
    reproducir.mockClear();
    pausar.mockClear();

    fireEvent.click(deporte('Fútbol'));
    expect(video.currentTime).toBe(2.5);
    expect(presionados(barra)).toEqual(['false', 'true', 'false']);
    expect(activos(barra)).toEqual(['Fútbol']);
    expect(enlace()).toHaveAttribute('href', '/reservar/futbol');
    cuadro(video, 4);
    expect(video.currentTime).toBe(4);
    cuadro(video, 5.2);
    expect(video.currentTime).toBe(2.5);

    fireEvent.click(deporte('Vóley playa'));
    expect(video.currentTime).toBe(5.5);
    expect(presionados(barra)).toEqual(['false', 'false', 'true']);
    cuadro(video, 8.9);
    expect(video.currentTime).toBe(5.5);
    cuadro(video, 0.1);
    expect(video.currentTime).toBe(5.5);
    expect(activos(barra)).toEqual(['Vóley playa']);

    fireEvent.click(deporte('Pádel'));
    expect(video.currentTime).toBe(0);
    cuadro(video, 2.2);
    expect(video.currentTime).toBe(0);
    cuadro(video, 8.9);
    expect(video.currentTime).toBe(8.9);
    cuadro(video, 0.5);
    expect(video.currentTime).toBe(0.5);
    expect(activos(barra)).toEqual(['Pádel']);

    fireEvent.click(deporte('Pádel'));
    expect(video.currentTime).toBe(0.5);
    expect(presionados(barra)).toEqual(['false', 'false', 'false']);
    cuadro(video, 3);
    expect(video.currentTime).toBe(3);
    expect(activos(barra)).toEqual(['Fútbol']);
    expect(reproducir).not.toHaveBeenCalled();
    expect(pausar).not.toHaveBeenCalled();
  });

  it('abre la reserva del deporte que se ve con un clic normal', () => {
    const { video } = montar();
    cuadro(video, 6);

    expect(fireEvent.click(enlace())).toBe(false);
    expect(window.location.pathname).toBe('/reservar/voley-playa');
  });

  it.each([
    ['con Ctrl', { ctrlKey: true }],
    ['con el botón central', { button: 1 }],
  ])('deja el enlace como enlace %s', (_, clic) => {
    montar();
    // jsdom no navega: se anula aquí, después de lo que haga la portada.
    let anulado;
    const alFinal = (e) => {
      anulado = e.defaultPrevented;
      e.preventDefault();
    };
    window.addEventListener('click', alFinal);

    fireEvent.click(enlace(), clic);

    window.removeEventListener('click', alFinal);
    expect(anulado).toBe(false);
    expect(window.location.pathname).toBe('/');
  });

  it('no vuelve a pintar en cada cuadro, solo al cambiar de deporte', () => {
    const pintar = vi.fn();
    const { video, seccion } = montar((hijos) => (
      <Profiler id="portada" onRender={pintar}>
        {hijos}
      </Profiler>
    ));
    cuadro(video, 3);
    cuadro(video, 3.1);
    pintar.mockClear();

    cuadro(video, 3.2);
    cuadro(video, 3.3);
    cuadro(video, 3.67);
    expect(pintar).not.toHaveBeenCalled();
    expect(Number(seccion.style.getPropertyValue('--progreso'))).toBeCloseTo(0.5, 6);

    cuadro(video, 6);
    expect(pintar).toHaveBeenCalled();
  });
});

describe('HeroPortada - reproducción', () => {
  it('silencia el elemento antes de arrancar solo', () => {
    let alArrancar;
    reproducir.mockImplementation(function play() {
      alArrancar = [this.muted, this.defaultMuted, this.hasAttribute('muted')];
      return Promise.resolve();
    });

    montar();

    expect(reproducir).toHaveBeenCalled();
    expect(alArrancar).toEqual([true, true, true]);
  });

  it('el botón refleja los eventos del video y lo pausa o reanuda', () => {
    const { video } = montar();

    expect(botonPausa()).toHaveAccessibleName('Pausar video');
    expect(botonPausa().querySelector('.lucide-pause')).not.toBeNull();

    fireEvent(video, new Event('pause'));
    expect(botonPausa()).toHaveAccessibleName('Reproducir video');
    expect(botonPausa().querySelector('.lucide-play')).not.toBeNull();
    fireEvent(video, new Event('play'));
    expect(botonPausa()).toHaveAccessibleName('Pausar video');

    pausar.mockClear();
    fireEvent.click(botonPausa());
    expect(pausar).toHaveBeenCalled();
    expect(botonPausa()).toHaveAccessibleName('Reproducir video');

    reproducir.mockClear();
    fireEvent.click(botonPausa());
    expect(reproducir).toHaveBeenCalled();
    expect(botonPausa()).toHaveAccessibleName('Pausar video');
  });

  it('con un play() rechazado el botón dice "Reproducir video" y todo sigue', async () => {
    // El navegador puede avisar `play` antes de rechazar la promesa.
    reproducir.mockImplementation(function play() {
      this.dispatchEvent(new Event('play'));
      return Promise.reject(new Error('NotAllowedError'));
    });

    montar();
    // Deja llegar el rechazo de la promesa.
    await act(async () => {});

    expect(botonPausa()).toHaveAccessibleName('Reproducir video');
    fireEvent.click(deporte('Fútbol'));
    expect(enlace()).toHaveAttribute('href', '/reservar/futbol');
    expect(fireEvent.click(enlace())).toBe(false);
    expect(window.location.pathname).toBe('/reservar/futbol');
  });

  it('si fallan las fuentes del video, el botón dice "Reproducir video"', () => {
    const { video } = montar();
    expect(botonPausa()).toHaveAccessibleName('Pausar video');

    fireEvent.error(video.querySelectorAll('source')[1]);

    expect(botonPausa()).toHaveAccessibleName('Reproducir video');
  });

  it('sin ninguna fuente, un aviso de `play` no lo marca en marcha', () => {
    const { video, seccion } = montar();
    Object.defineProperty(video, 'networkState', {
      configurable: true,
      value: video.NETWORK_NO_SOURCE,
    });

    cruzar(seccion, false);
    cruzar(seccion, true);

    expect(botonPausa()).toHaveAccessibleName('Reproducir video');
  });

  it('se pausa fuera de la pantalla y sigue al volver', () => {
    const { seccion } = montar();

    cruzar(seccion, false);
    expect(botonPausa()).toHaveAccessibleName('Reproducir video');
    cruzar(seccion, true);
    expect(botonPausa()).toHaveAccessibleName('Pausar video');
  });

  it('respeta la pausa de la persona al salir de la pantalla y volver', () => {
    const { seccion } = montar();
    fireEvent.click(botonPausa());
    reproducir.mockClear();

    cruzar(seccion, false);
    cruzar(seccion, true);

    expect(reproducir).not.toHaveBeenCalled();
    expect(botonPausa()).toHaveAccessibleName('Reproducir video');
  });
});

describe('HeroPortada - movimiento reducido', () => {
  it('no arranca solo ni al elegir deporte, y el botón sí reproduce', () => {
    medio(REDUCIDO).matches = true;
    const { video, seccion } = montar();

    fireEvent.click(deporte('Fútbol'));
    cuadro(video);
    cruzar(seccion, true);
    expect(reproducir).not.toHaveBeenCalled();
    expect(video.currentTime).toBe(2.5);
    expect(seccion.style.getPropertyValue('--progreso')).toBe('1');
    expect(botonPausa()).toHaveAccessibleName('Reproducir video');

    fireEvent.click(botonPausa());
    expect(botonPausa()).toHaveAccessibleName('Pausar video');
    cruzar(seccion, false);
    cruzar(seccion, true);
    expect(botonPausa()).toHaveAccessibleName('Pausar video');
  });

  it('respeta la preferencia si cambia con la página abierta', () => {
    const { video, seccion } = montar();
    cuadro(video, 3.67);

    cambiarMedio(REDUCIDO, true);
    expect(botonPausa()).toHaveAccessibleName('Reproducir video');
    cuadro(video);
    expect(seccion.style.getPropertyValue('--progreso')).toBe('1');

    cambiarMedio(REDUCIDO, false);
    expect(botonPausa()).toHaveAccessibleName('Pausar video');
    cuadro(video);
    expect(Number(seccion.style.getPropertyValue('--progreso'))).toBeCloseTo(0.5, 6);
  });

  it('al activarla detiene también lo que la persona había reanudado', () => {
    montar();
    fireEvent.click(botonPausa());
    fireEvent.click(botonPausa());

    cambiarMedio(REDUCIDO, true);

    expect(botonPausa()).toHaveAccessibleName('Reproducir video');
  });

  it('cambiar la preferencia no reanuda lo que la persona pausó', () => {
    montar();
    fireEvent.click(botonPausa());
    reproducir.mockClear();

    cambiarMedio(REDUCIDO, true);
    cambiarMedio(REDUCIDO, false);

    expect(reproducir).not.toHaveBeenCalled();
    expect(botonPausa()).toHaveAccessibleName('Reproducir video');
  });
});

describe('HeroPortada - giro de la pantalla', () => {
  it('recarga la fuente y conserva el deporte elegido y la marcha', () => {
    const { video, barra } = montar();
    fireEvent.click(deporte('Fútbol'));

    cambiarMedio(MEDIA_VIDEO_VERTICAL, true);

    expect(cargar).toHaveBeenCalledTimes(1);
    expect(video.currentTime).toBe(2.5);
    expect(presionados(barra)).toEqual(['false', 'true', 'false']);
    expect(botonPausa()).toHaveAccessibleName('Pausar video');
  });

  it('conserva la pausa', () => {
    montar();
    fireEvent.click(botonPausa());
    reproducir.mockClear();

    cambiarMedio(MEDIA_VIDEO_VERTICAL, true);

    expect(cargar).toHaveBeenCalledTimes(1);
    expect(reproducir).not.toHaveBeenCalled();
    expect(botonPausa()).toHaveAccessibleName('Reproducir video');
  });

  it('sin deporte elegido deja el video donde lo pone la recarga', () => {
    const { video, seccion } = montar();
    video.currentTime = 6;
    cruzar(seccion, false);

    cambiarMedio(MEDIA_VIDEO_VERTICAL, true);

    expect(video.currentTime).toBe(0);
    expect(botonPausa()).toHaveAccessibleName('Reproducir video');
  });

  it('el aviso de fuente vaciada deja el botón en "Reproducir video"', () => {
    const { video } = montar();

    fireEvent(video, new Event('emptied'));

    expect(botonPausa()).toHaveAccessibleName('Reproducir video');
  });
});

describe('HeroPortada - alto de la barra', () => {
  const publicado = () =>
    document.documentElement.style.getPropertyValue('--alto-barra-inferior');
  const medir = (barra, alto) =>
    Object.defineProperty(barra, 'offsetHeight', { configurable: true, value: alto });

  it('lo publica solo mientras la barra se ve y lo quita al desmontar', () => {
    const { barra, unmount } = montar();
    medir(barra, 92);
    redimensionar(barra);
    expect(publicado()).toBe('');

    cruzar(barra, true);
    expect(publicado()).toBe('92px');
    medir(barra, 80);
    redimensionar(barra);
    expect(publicado()).toBe('80px');

    cruzar(barra, false);
    expect(publicado()).toBe('');
    redimensionar(barra);
    expect(publicado()).toBe('');

    cruzar(barra, true);
    unmount();
    expect(publicado()).toBe('');
  });

  it('publica solo lo que asoma de la barra, a medida que cambia', () => {
    const { barra } = montar();
    medir(barra, 115);
    const [observador] = observadores.filter((o) => o.elementos.has(barra));
    const { threshold } = observador.opciones;
    expect([threshold.length, threshold[0], threshold[1], threshold[100]]).toEqual([
      101, 0, 0.01, 1,
    ]);

    cruzar(barra, true, 53 / 115);
    expect(publicado()).toBe('53px');
    cruzar(barra, true, 1);
    expect(publicado()).toBe('115px');
    // Tocando el borde sin asomar no hay nada que publicar.
    cruzar(barra, true, 0);
    expect(publicado()).toBe('');
  });

  it('no borra el valor que publique otro cuando la barra no se ve', () => {
    const { barra, unmount } = montar();
    medir(barra, 92);
    cruzar(barra, true);
    cruzar(barra, false);
    document.documentElement.style.setProperty('--alto-barra-inferior', '70px');

    cruzar(barra, false);
    unmount();

    expect(publicado()).toBe('70px');
  });
});

describe('HeroPortada - limpieza', () => {
  it('con StrictMode no deja cuadros, observadores ni oyentes al desmontar', () => {
    const { unmount } = montar((hijos) => <StrictMode>{hijos}</StrictMode>);
    expect(cuadros.size).toBe(1);
    expect(botonPausa()).toHaveAccessibleName('Pausar video');
    pausar.mockClear();

    unmount();

    expect(pausar).toHaveBeenCalled();
    expect(cuadros.size).toBe(0);
    [...observadores, ...medidores].forEach((o) => expect(o.elementos.size).toBe(0));
    medios.forEach((estado) => expect(estado.oyentes.size).toBe(0));
  });
});
