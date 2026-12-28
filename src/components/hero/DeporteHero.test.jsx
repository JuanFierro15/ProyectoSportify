import React from 'react';
import { existsSync } from 'node:fs';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import DeporteHero from './DeporteHero';
import {
  heroEstaReproduciendo,
  mostrarHeroEnfocado,
  registrarHeroSnap,
} from './controladorSnapHero';
import {
  DURACION_FADE_CONTENIDO,
  MEDIA_VIDEO_GRANDE,
  MEDIA_VIDEO_VERTICAL,
} from '../../lib/modoHero';
import { ReservasProvider } from '../../context/ReservasContext';
import { VistaCanchasProvider } from '../../context/VistaCanchasContext';
import PaginaInicio from '../layout/PaginaInicio';

vi.mock('./controladorSnapHero', async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    registrarHeroSnap: vi.fn((params) =>
      vi.fn(original.registrarHeroSnap(params))
    ),
    heroEstaReproduciendo: vi.fn(original.heroEstaReproduciendo),
    mostrarHeroEnfocado: vi.fn(original.mostrarHeroEnfocado),
  };
});

const PROPS_VALIDAS = {
  nombre: 'Voley Playa',
  slug: 'voley-playa',
  videoSrc: '/media/hero_voleyplaya.mp4',
  posterSrc: '/media/hero_voleyplaya-poster.webp',
  tituloCTA: 'Ver canchas de voley playa',
  colorAcento: '#f6a94b',
  eyebrow: 'Arena de nivel profesional',
  descripcion: 'Siente la arena fina bajo tus pies en canchas reglamentarias.',
};

function simularMatchMedia(queryActiva) {
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    matches: query === queryActiva,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }));
}

describe('DeporteHero - pausa del video en el cleanup', () => {
  let matchMediaOriginal;

  beforeEach(() => {
    matchMediaOriginal = window.matchMedia;
  });

  afterEach(() => {
    window.matchMedia = matchMediaOriginal;
    vi.restoreAllMocks();
  });

  it('llama a video.pause() al desmontar con prefers-reduced-motion: no-preference', () => {
    simularMatchMedia('(prefers-reduced-motion: no-preference)');
    const spyPause = vi.spyOn(window.HTMLMediaElement.prototype, 'pause');

    const { unmount } = render(
      <div>
        <DeporteHero {...PROPS_VALIDAS} />
      </div>
    );
    expect(spyPause).not.toHaveBeenCalled();

    unmount();
    expect(spyPause).toHaveBeenCalledTimes(2);
  });

  it('llama a video.pause() al desmontar con prefers-reduced-motion: reduce', () => {
    simularMatchMedia('(prefers-reduced-motion: reduce)');
    const spyPause = vi.spyOn(window.HTMLMediaElement.prototype, 'pause');

    const { unmount } = render(
      <div>
        <DeporteHero {...PROPS_VALIDAS} />
      </div>
    );
    expect(spyPause).not.toHaveBeenCalled();

    unmount();
    expect(spyPause).toHaveBeenCalledTimes(1);
  });
});

describe('DeporteHero - controlador snap', () => {
  let matchMediaOriginal;
  let intersectionObserverOriginal;

  beforeEach(() => {
    matchMediaOriginal = window.matchMedia;
    intersectionObserverOriginal = window.IntersectionObserver;
    vi.clearAllMocks();
  });

  afterEach(() => {
    window.matchMedia = matchMediaOriginal;
    window.IntersectionObserver = intersectionObserverOriginal;
    ScrollTrigger.getAll().forEach((t) => t.kill());
    vi.restoreAllMocks();
  });

  it('con no-preference registra el hero en el controlador snap y escucha scrollEnd', () => {
    simularMatchMedia('(prefers-reduced-motion: no-preference)');
    const spyAdd = vi.spyOn(ScrollTrigger, 'addEventListener');

    const { unmount } = render(
      <div>
        <DeporteHero {...PROPS_VALIDAS} />
      </div>
    );

    const triggers = ScrollTrigger.getAll();
    expect(triggers.length).toBeGreaterThan(0);

    expect(registrarHeroSnap).toHaveBeenCalledTimes(1);
    expect(registrarHeroSnap).toHaveBeenCalledWith({
      seccion: expect.any(HTMLElement),
      video: expect.any(HTMLVideoElement),
      st: triggers[0],
      progresoObjetivo: expect.any(Function),
    });

    const llamadaScrollEnd = spyAdd.mock.calls.find(
      ([evento]) => evento === 'scrollEnd'
    );
    expect(llamadaScrollEnd).toBeDefined();

    unmount();
  });

  it('con prefers-reduced-motion: reduce no registra el hero en el controlador snap ni escucha scrollEnd', () => {
    simularMatchMedia('(prefers-reduced-motion: reduce)');
    const spyAdd = vi.spyOn(ScrollTrigger, 'addEventListener');

    const { unmount } = render(
      <div>
        <DeporteHero {...PROPS_VALIDAS} />
      </div>
    );

    expect(ScrollTrigger.getAll()).toHaveLength(0);
    expect(registrarHeroSnap).not.toHaveBeenCalled();
    const llamadasScrollEnd = spyAdd.mock.calls.filter(
      ([evento]) => evento === 'scrollEnd'
    );
    expect(llamadasScrollEnd).toHaveLength(0);

    unmount();
  });

  it('al desmontar con no-preference se desregistra del controlador y quita scrollEnd', () => {
    simularMatchMedia('(prefers-reduced-motion: no-preference)');
    const spyAdd = vi.spyOn(ScrollTrigger, 'addEventListener');
    const spyRemove = vi.spyOn(ScrollTrigger, 'removeEventListener');

    const { unmount } = render(
      <div>
        <DeporteHero {...PROPS_VALIDAS} />
      </div>
    );

    const desregistrar = registrarHeroSnap.mock.results[0].value;
    expect(desregistrar).not.toHaveBeenCalled();

    const llamadaScrollEnd = spyAdd.mock.calls.find(
      ([evento]) => evento === 'scrollEnd'
    );
    expect(llamadaScrollEnd).toBeDefined();
    const handler = llamadaScrollEnd[1];

    unmount();

    expect(desregistrar).toHaveBeenCalledTimes(1);
    expect(spyRemove).toHaveBeenCalledWith('scrollEnd', handler);
  });

  it('con el dedo el video se detiene 0,1 s antes del final; con rueda o teclado llega al final', () => {
    simularMatchMedia('(prefers-reduced-motion: no-preference)');
    const { container, unmount } = render(
      <div>
        <DeporteHero {...PROPS_VALIDAS} />
      </div>
    );
    const video = container.querySelector('video');
    Object.defineProperty(video, 'duration', { value: 10 });
    Object.defineProperty(video, 'currentTime', { value: 0, writable: true });
    const { vars } = ScrollTrigger.getAll()[0];
    // El scroll al final del pin; se repite porque un refresh pendiente lo pisa.
    const seguir = () => {
      for (let i = 0; i < 40; i++) {
        vars.onUpdate({ progress: 1 });
        gsap.ticker.tick();
      }
    };

    window.dispatchEvent(new Event('touchstart'));
    seguir();
    expect(video.currentTime).toBeLessThanOrEqual(9.9);
    expect(video.currentTime).toBeGreaterThan(9.85);

    window.dispatchEvent(
      Object.assign(new Event('pointerdown'), { pointerType: 'mouse' })
    );
    seguir();
    expect(video.currentTime).toBeGreaterThan(9.95);

    unmount();
  });

  it("crea IntersectionObserver con rootMargin '0px' para la precarga del video", () => {
    simularMatchMedia('(prefers-reduced-motion: no-preference)');
    const spyObserver = vi.fn(function (callback, options) {
      return new intersectionObserverOriginal(callback, options);
    });
    window.IntersectionObserver = spyObserver;

    const { unmount } = render(
      <div>
        <DeporteHero {...PROPS_VALIDAS} />
      </div>
    );

    expect(spyObserver).toHaveBeenCalledTimes(1);
    expect(spyObserver).toHaveBeenCalledWith(expect.any(Function), {
      rootMargin: '0px',
    });

    unmount();
  });

  it('cuando IntersectionObserver reporta isIntersecting: true, cambia video.preload a auto y llama a disconnect', () => {
    simularMatchMedia('(prefers-reduced-motion: no-preference)');
    let callbackObserver = null;
    const instanciaObserver = {
      observe: vi.fn(),
      disconnect: vi.fn(),
    };
    window.IntersectionObserver = vi.fn(function (callback) {
      callbackObserver = callback;
      return instanciaObserver;
    });

    const { container, unmount } = render(
      <div>
        <DeporteHero {...PROPS_VALIDAS} />
      </div>
    );

    const seccion = container.querySelector('section');
    const video = container.querySelector('video');
    expect(instanciaObserver.observe).toHaveBeenCalledWith(seccion);
    expect(video.preload).toBe('metadata');
    expect(instanciaObserver.disconnect).not.toHaveBeenCalled();

    callbackObserver([{ isIntersecting: true }]);

    expect(video.preload).toBe('auto');
    expect(instanciaObserver.disconnect).toHaveBeenCalledTimes(1);

    unmount();
  });

  it('al desmontar sin intersección previa llama a disconnect del IntersectionObserver', () => {
    simularMatchMedia('(prefers-reduced-motion: no-preference)');
    const instanciaObserver = {
      observe: vi.fn(),
      disconnect: vi.fn(),
    };
    window.IntersectionObserver = vi.fn(function () {
      return instanciaObserver;
    });

    const { unmount } = render(
      <div>
        <DeporteHero {...PROPS_VALIDAS} />
      </div>
    );

    expect(instanciaObserver.observe).toHaveBeenCalledTimes(1);
    expect(instanciaObserver.disconnect).not.toHaveBeenCalled();

    unmount();

    expect(instanciaObserver.disconnect).toHaveBeenCalledTimes(1);
  });
});

describe('DeporteHero - posicionTexto', () => {
  it('agrega la clase deporte-hero--texto-arriba-izquierda cuando posicionTexto es "arriba-izquierda"', () => {
    const { container } = render(
      <DeporteHero {...PROPS_VALIDAS} posicionTexto="arriba-izquierda" />
    );

    const seccion = container.querySelector('section');
    expect(seccion).toHaveClass('deporte-hero--texto-arriba-izquierda');
  });

  it('agrega la clase deporte-hero--texto-abajo-derecha cuando posicionTexto es "abajo-derecha"', () => {
    const { container } = render(
      <DeporteHero {...PROPS_VALIDAS} posicionTexto="abajo-derecha" />
    );

    const seccion = container.querySelector('section');
    expect(seccion).toHaveClass('deporte-hero--texto-abajo-derecha');
  });

  it('agrega la clase deporte-hero--texto-abajo-izquierda cuando posicionTexto es "abajo-izquierda"', () => {
    const { container } = render(
      <DeporteHero {...PROPS_VALIDAS} posicionTexto="abajo-izquierda" />
    );

    const seccion = container.querySelector('section');
    expect(seccion).toHaveClass('deporte-hero--texto-abajo-izquierda');
  });

  it('usa deporte-hero--texto-izquierda por defecto cuando falta posicionTexto', () => {
    const { container } = render(<DeporteHero {...PROPS_VALIDAS} />);

    const seccion = container.querySelector('section');
    expect(seccion).toHaveClass('deporte-hero--texto-izquierda');
  });

  it('usa deporte-hero--texto-izquierda cuando posicionTexto es inválido', () => {
    const { container } = render(
      <DeporteHero {...PROPS_VALIDAS} posicionTexto="arriba-centro" />
    );

    const seccion = container.querySelector('section');
    expect(seccion).toHaveClass('deporte-hero--texto-izquierda');
  });
});

describe('DeporteHero - animación del bloque de texto', () => {
  let matchMediaOriginal;

  beforeEach(() => {
    matchMediaOriginal = window.matchMedia;
  });

  afterEach(() => {
    window.matchMedia = matchMediaOriginal;
    ScrollTrigger.getAll().forEach((t) => t.kill());
    vi.restoreAllMocks();
  });

  it('anima fade y escala sobre .deporte-hero__bloque y los limpia al desmontar', () => {
    simularMatchMedia('(prefers-reduced-motion: no-preference)');

    const { container, unmount } = render(
      <div>
        <DeporteHero {...PROPS_VALIDAS} />
      </div>
    );

    const contenido = container.querySelector('.deporte-hero__contenido');
    const bloque = container.querySelector('.deporte-hero__bloque');

    expect(gsap.getTweensOf(contenido)).toHaveLength(0);

    const tweensBloque = gsap.getTweensOf(bloque);
    expect(tweensBloque).toHaveLength(2);
    expect(tweensBloque[0].vars.scale).toBe(1);
    expect(tweensBloque[0].vars.opacity).toBe(1);
    expect(tweensBloque[1].vars.scale).toBe(1.06);
    expect(tweensBloque[1].vars.opacity).toBe(0);

    unmount();

    expect(gsap.getTweensOf(bloque)).toHaveLength(0);
    expect(ScrollTrigger.getAll()).toHaveLength(0);
  });

  it('con textoVisibleAlInicio arranca visible en progreso 0, mantiene el tween de salida, vuelve a ser visible al regresar a 0 y limpia al desmontar', () => {
    simularMatchMedia('(prefers-reduced-motion: no-preference)');

    const { container, unmount } = render(
      <div>
        <DeporteHero {...PROPS_VALIDAS} textoVisibleAlInicio />
      </div>
    );

    const bloque = container.querySelector('.deporte-hero__bloque');
    const tweensBloque = gsap.getTweensOf(bloque);

    expect(tweensBloque).toHaveLength(1);
    const tweenSalida = tweensBloque[0];
    expect(tweenSalida.vars.opacity).toBe(0);
    expect(tweenSalida.vars.scale).toBe(1.06);
    expect(tweenSalida.vars.y).toBe(-14);
    expect(tweenSalida.startTime()).toBeCloseTo(1 - DURACION_FADE_CONTENIDO, 5);

    const tl = ScrollTrigger.getAll()[0].animation;
    expect(tweenSalida.parent).toBe(tl);
    tl.progress(0);
    expect(getComputedStyle(bloque).opacity).toBe('1');
    expect(getComputedStyle(bloque).visibility).not.toBe('hidden');
    expect(gsap.getProperty(bloque, 'scale')).toBe(1);
    expect(gsap.getProperty(bloque, 'y')).toBe(0);

    tl.progress(1);
    expect(getComputedStyle(bloque).opacity).toBe('0');
    expect(getComputedStyle(bloque).visibility).not.toBe('hidden');
    expect(bloque.style.pointerEvents).toBe('none');
    expect(gsap.getProperty(bloque, 'scale')).toBe(1.06);
    expect(gsap.getProperty(bloque, 'y')).toBe(-14);

    tl.progress(0);
    expect(getComputedStyle(bloque).opacity).toBe('1');
    expect(getComputedStyle(bloque).visibility).not.toBe('hidden');
    expect(gsap.getProperty(bloque, 'scale')).toBe(1);
    expect(gsap.getProperty(bloque, 'y')).toBe(0);

    unmount();

    expect(gsap.getTweensOf(bloque)).toHaveLength(0);
    expect(ScrollTrigger.getAll()).toHaveLength(0);
  });

  it('con prefers-reduced-motion: reduce no crea tweens sobre el bloque con ni sin textoVisibleAlInicio', () => {
    simularMatchMedia('(prefers-reduced-motion: reduce)');

    for (const textoVisibleAlInicio of [false, true]) {
      const { container, unmount } = render(
        <div>
          <DeporteHero
            {...PROPS_VALIDAS}
            textoVisibleAlInicio={textoVisibleAlInicio}
          />
        </div>
      );

      const bloque = container.querySelector('.deporte-hero__bloque');
      expect(gsap.getTweensOf(bloque)).toHaveLength(0);
      expect(ScrollTrigger.getAll()).toHaveLength(0);

      unmount();
    }
  });
});

describe('DeporteHero - fuentes de video responsivas', () => {
  it('usa src directo en <video> y no renderiza <source> cuando no se pasa videoSrcLg', () => {
    const { container } = render(<DeporteHero {...PROPS_VALIDAS} />);

    const video = container.querySelector('video');
    expect(video).toHaveAttribute('src', '/media/hero_voleyplaya.mp4');
    expect(video.querySelectorAll('source')).toHaveLength(0);
  });

  it('usa src directo en <video> cuando videoSrcLg es cadena vacía', () => {
    const { container } = render(
      <DeporteHero {...PROPS_VALIDAS} videoSrcLg="" />
    );

    const video = container.querySelector('video');
    expect(video).toHaveAttribute('src', '/media/hero_voleyplaya.mp4');
    expect(video.querySelectorAll('source')).toHaveLength(0);
  });

  it('renderiza dos <source> en orden (1080p con min-width: 64em y 720p de respaldo) y omite src en <video> cuando recibe videoSrcLg', () => {
    const { container } = render(
      <DeporteHero
        {...PROPS_VALIDAS}
        videoSrcLg="/media/hero_voleyplaya-lg.mp4"
      />
    );

    const video = container.querySelector('video');
    expect(video).not.toHaveAttribute('src');

    const sources = video.querySelectorAll('source');
    expect(sources).toHaveLength(2);
    expect(sources[0]).toHaveAttribute('src', '/media/hero_voleyplaya-lg.mp4');
    expect(sources[0]).toHaveAttribute('media', MEDIA_VIDEO_GRANDE);
    expect(sources[0]).toHaveAttribute('type', 'video/mp4');
    expect(sources[1]).toHaveAttribute('src', '/media/hero_voleyplaya.mp4');
    expect(sources[1]).toHaveAttribute('type', 'video/mp4');
    expect(sources[1]).not.toHaveAttribute('media');
  });
});

describe('DeporteHero - foco y clics del bloque de texto', () => {
  let matchMediaOriginal;

  beforeEach(() => {
    matchMediaOriginal = window.matchMedia;
    simularMatchMedia('(prefers-reduced-motion: no-preference)');
    vi.clearAllMocks();
  });

  afterEach(() => {
    window.matchMedia = matchMediaOriginal;
    ScrollTrigger.getAll().forEach((t) => t.kill());
    vi.restoreAllMocks();
  });

  function montarHero(props = {}) {
    const vista = render(
      <div>
        <DeporteHero {...PROPS_VALIDAS} {...props} />
      </div>
    );
    const seccion = vista.container.querySelector('section');
    const bloque = vista.container.querySelector('.deporte-hero__bloque');
    const cta = vista.container.querySelector('.deporte-hero__cta');
    const tl = ScrollTrigger.getAll().at(-1).animation;
    return { ...vista, seccion, bloque, cta, tl };
  }

  it('al montar, el bloque con opacidad 0 ignora los clics y el visible no', () => {
    const oculto = montarHero().bloque;
    expect(oculto.style.pointerEvents).toBe('none');
    expect(oculto.style.visibility).not.toBe('hidden');
    expect(montarHero({ textoVisibleAlInicio: true }).bloque.style.pointerEvents).toBe('');
  });

  it('recupera los clics en cuanto la opacidad deja de ser 0', () => {
    const { bloque, tl } = montarHero();

    tl.progress(DURACION_FADE_CONTENIDO / 2);
    expect(Number(bloque.style.opacity)).toBeGreaterThan(0);
    expect(Number(bloque.style.opacity)).toBeLessThan(1);
    expect(bloque.style.pointerEvents).toBe('');

    tl.progress(1);
    expect(bloque.style.pointerEvents).toBe('none');

    tl.progress(0.5);
    expect(bloque.style.pointerEvents).toBe('');
  });

  it.each([
    ['invisible', 0],
    ['a medio aparecer', DURACION_FADE_CONTENIDO / 2],
  ])('el foco en un bloque %s muestra ese hero', (_nombre, progreso) => {
    const { seccion, cta, tl } = montarHero();
    tl.progress(progreso);

    cta.focus();

    expect(mostrarHeroEnfocado).toHaveBeenCalledTimes(1);
    expect(mostrarHeroEnfocado).toHaveBeenCalledWith(seccion);
  });

  it('con el texto visible y quieto, el foco no mueve el scroll', () => {
    const { cta } = montarHero({ textoVisibleAlInicio: true });
    const spyScroll = vi.spyOn(window, 'scrollTo');

    cta.focus();

    expect(mostrarHeroEnfocado).not.toHaveBeenCalled();
    expect(spyScroll).not.toHaveBeenCalled();
  });

  it('el foco durante la reproducción muestra ese hero aunque el texto se vea', () => {
    const { seccion, cta } = montarHero({ textoVisibleAlInicio: true });
    heroEstaReproduciendo.mockReturnValueOnce(true);

    cta.focus();

    expect(heroEstaReproduciendo).toHaveBeenCalledWith(seccion);
    expect(mostrarHeroEnfocado).toHaveBeenCalledWith(seccion);
  });

  it('atiende dos focos seguidos: primero el segundo hero y después el primero', () => {
    const primero = montarHero();
    const segundo = montarHero({ nombre: 'Pádel', slug: 'padel' });

    segundo.cta.focus();
    primero.cta.focus();

    expect(mostrarHeroEnfocado.mock.calls).toEqual([
      [segundo.seccion],
      [primero.seccion],
    ]);
  });

  it('al desmontar quita el listener de foco y el estilo de clics', () => {
    const { bloque, tl, unmount } = montarHero();
    expect(bloque.style.pointerEvents).toBe('none');
    // La limpieza no depende de que revertir GSAP vuelva a disparar `onUpdate`.
    tl.eventCallback('onUpdate', null);

    unmount();
    fireEvent.focusIn(bloque);

    expect(bloque.style.pointerEvents).toBe('');
    expect(heroEstaReproduciendo).not.toHaveBeenCalled();
    expect(mostrarHeroEnfocado).not.toHaveBeenCalled();
  });

  it('con movimiento reducido no toca los clics ni atiende el foco', () => {
    simularMatchMedia('(prefers-reduced-motion: reduce)');
    const { container } = render(<DeporteHero {...PROPS_VALIDAS} />);
    const bloque = container.querySelector('.deporte-hero__bloque');

    fireEvent.focusIn(bloque);

    expect(bloque.style.pointerEvents).toBe('');
    expect(heroEstaReproduciendo).not.toHaveBeenCalled();
    expect(mostrarHeroEnfocado).not.toHaveBeenCalled();
  });
});

describe('DeporteHero - video vertical', () => {
  const VERTICAL = '/media/hero_voleyplaya-v.mp4';
  const GRANDE = '/media/hero_voleyplaya-lg.mp4';
  const SIN_MOVIMIENTO = '(prefers-reduced-motion: reduce)';
  const CON_MOVIMIENTO = '(prefers-reduced-motion: no-preference)';

  let matchMediaOriginal;

  beforeEach(() => {
    matchMediaOriginal = window.matchMedia;
  });

  afterEach(() => {
    window.matchMedia = matchMediaOriginal;
    ScrollTrigger.getAll().forEach((t) => t.kill());
    vi.restoreAllMocks();
  });

  // `matchMedia` que deja disparar el `change` de la consulta vertical.
  function simularPantalla(preferencia) {
    const oyentes = new Set();
    let vertical = true;
    simularMatchMedia(preferencia);
    const base = window.matchMedia;
    window.matchMedia = vi.fn((query) => {
      const consulta = base(query);
      if (query !== MEDIA_VIDEO_VERTICAL) return consulta;
      return {
        ...consulta,
        matches: vertical,
        addEventListener: (tipo, fn) => tipo === 'change' && oyentes.add(fn),
        removeEventListener: (tipo, fn) =>
          tipo === 'change' && oyentes.delete(fn),
      };
    });
    const girar = () => {
      vertical = !vertical;
      oyentes.forEach((fn) => fn({ matches: vertical }));
    };
    return { oyentes, girar };
  }

  function montar(props) {
    const vista = render(
      <div>
        <DeporteHero {...PROPS_VALIDAS} {...props} />
      </div>
    );
    const video = vista.container.querySelector('video');
    const seccion = vista.container.querySelector('section');
    return { ...vista, video, seccion };
  }

  // Duración que la prueba puede cambiar, como al recargar el video.
  function fijarDuracion(video, inicial) {
    const estado = { duracion: inicial };
    Object.defineProperty(video, 'duration', {
      configurable: true,
      get: () => estado.duracion,
    });
    return estado;
  }

  function fuentes(video) {
    return [...video.querySelectorAll('source')].map((s) => [
      s.getAttribute('src'),
      s.getAttribute('media'),
      s.getAttribute('type'),
    ]);
  }

  it('ordena las fuentes 1080p, vertical y 720p', () => {
    const { video } = montar({ videoSrcLg: GRANDE, videoSrcVertical: VERTICAL });

    expect(video).not.toHaveAttribute('src');
    expect(fuentes(video)).toEqual([
      [GRANDE, MEDIA_VIDEO_GRANDE, 'video/mp4'],
      [VERTICAL, MEDIA_VIDEO_VERTICAL, 'video/mp4'],
      [PROPS_VALIDAS.videoSrc, null, 'video/mp4'],
    ]);
  });

  it('solo con videoSrcVertical deja la vertical y la 720p', () => {
    const { video } = montar({ videoSrcVertical: VERTICAL });

    expect(video).not.toHaveAttribute('src');
    expect(fuentes(video)).toEqual([
      [VERTICAL, MEDIA_VIDEO_VERTICAL, 'video/mp4'],
      [PROPS_VALIDAS.videoSrc, null, 'video/mp4'],
    ]);
  });

  it.each([CON_MOVIMIENTO, SIN_MOVIMIENTO])(
    'con %s recarga el video una vez por giro y deja de escuchar al desmontar',
    (preferencia) => {
      const { oyentes, girar } = simularPantalla(preferencia);
      const load = vi.spyOn(window.HTMLMediaElement.prototype, 'load');
      const { unmount } = montar({ videoSrcVertical: VERTICAL });
      expect(load).not.toHaveBeenCalled();

      for (let veces = 1; veces <= 4; veces++) {
        girar();
        expect(load).toHaveBeenCalledTimes(veces);
      }

      unmount();
      expect(oyentes.size).toBe(0);
    }
  );

  it('si videoSrcVertical llega después de montar, también recarga al girar', () => {
    const { girar } = simularPantalla(CON_MOVIMIENTO);
    const load = vi.spyOn(window.HTMLMediaElement.prototype, 'load');
    const { rerender } = montar();

    rerender(
      <div>
        <DeporteHero {...PROPS_VALIDAS} videoSrcVertical={VERTICAL} />
      </div>
    );
    girar();

    expect(load).toHaveBeenCalledTimes(1);
  });

  it.each([CON_MOVIMIENTO, SIN_MOVIMIENTO])(
    'con %s y sin videoSrcVertical no recarga al girar',
    (preferencia) => {
      const { girar } = simularPantalla(preferencia);
      const load = vi.spyOn(window.HTMLMediaElement.prototype, 'load');
      montar({ videoSrcLg: GRANDE });

      girar();

      expect(load).not.toHaveBeenCalled();
    }
  );

  it('mientras recarga, el pin conserva la última duración válida', () => {
    simularPantalla(CON_MOVIMIENTO);
    const { video } = montar({ videoSrcVertical: VERTICAL });
    const estado = fijarDuracion(video, 10);
    const { vars } = ScrollTrigger.getAll()[0];
    fireEvent(video, new Event('loadedmetadata'));

    estado.duracion = NaN;
    expect(vars.end()).toBe('+=1500');

    estado.duracion = 8;
    expect(vars.end()).toBe('+=1200');
    estado.duracion = 0;
    expect(vars.end()).toBe('+=1200');
    estado.duracion = Infinity;
    expect(vars.end()).toBe('+=1200');
  });

  it('sin ninguna duración todavía, el pin mide lo de 1 segundo', () => {
    simularPantalla(CON_MOVIMIENTO);
    const { video } = montar({ videoSrcVertical: VERTICAL });
    fijarDuracion(video, NaN);

    expect(ScrollTrigger.getAll()[0].vars.end()).toBe('+=150');
  });

  it('al girar durante la reproducción la cancela antes de recargar y acepta el siguiente gesto', () => {
    const { girar } = simularPantalla(CON_MOVIMIENTO);
    const load = vi.spyOn(window.HTMLMediaElement.prototype, 'load');
    const play = vi.spyOn(window.HTMLMediaElement.prototype, 'play');
    const { video, seccion } = montar({ videoSrcVertical: VERTICAL });
    fijarDuracion(video, 10);
    fireEvent(video, new Event('loadedmetadata'));
    const bajar = () => fireEvent.keyDown(window, { key: 'ArrowDown' });

    bajar();
    expect(heroEstaReproduciendo(seccion)).toBe(true);
    const pause = vi.spyOn(window.HTMLMediaElement.prototype, 'pause');

    girar();

    expect(heroEstaReproduciendo(seccion)).toBe(false);
    expect(pause).toHaveBeenCalledTimes(1);
    expect(pause.mock.invocationCallOrder[0]).toBeLessThan(
      load.mock.invocationCallOrder[0]
    );

    bajar();
    expect(play).toHaveBeenCalledTimes(2);
    expect(heroEstaReproduciendo(seccion)).toBe(true);
  });

  it('los tres heros del inicio reciben su video vertical, que existe en public/media', () => {
    const { container } = render(
      <ReservasProvider>
        <VistaCanchasProvider>
          <PaginaInicio />
        </VistaCanchasProvider>
      </ReservasProvider>
    );

    for (const [slug, archivo] of [
      ['voley-playa', 'hero_voleyplaya-v.mp4'],
      ['padel', 'hero_padel-v.mp4'],
      ['futbol', 'hero_futbol-v.mp4'],
    ]) {
      const fuente = container.querySelector(
        `section[data-sport="${slug}"] source[media="${MEDIA_VIDEO_VERTICAL}"]`
      );
      expect(fuente).toHaveAttribute(
        'src',
        `${import.meta.env.BASE_URL}media/${archivo}`
      );
      expect(existsSync(`public/media/${archivo}`)).toBe(true);
    }
  });
});
