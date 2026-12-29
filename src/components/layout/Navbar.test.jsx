import React from 'react';
import { render, screen, fireEvent, act, within } from '@testing-library/react';
import { vi } from 'vitest';
import { ReservasProvider } from '../../context/ReservasContext';
import {
  VistaCanchasProvider,
  useVistaCanchas,
} from '../../context/VistaCanchasContext';
import Navbar from './Navbar';
import Footer from './Footer';

describe('Navbar y useIrACanchas (S9)', () => {
  beforeEach(() => {
    window.history.pushState(null, '', '/');
  });

  test('el header no tiene aria-hidden ni enlaces fuera del orden de tabulacion cuando esta oculto', () => {
    // Al bajar solo se oculta en la página de reserva
    window.history.pushState(null, '', '/reservar/voley-playa');
    render(
      <ReservasProvider>
        <VistaCanchasProvider>
          <Navbar />
        </VistaCanchasProvider>
      </ReservasProvider>
    );

    const header = screen.getByRole('banner');
    expect(header).not.toHaveAttribute('aria-hidden');

    // Simular scroll hacia abajo para ocultar el header
    act(() => {
      window.scrollY = 100;
      window.dispatchEvent(new Event('scroll'));
    });

    expect(header).toHaveClass('site-header--hidden');
    expect(header).not.toHaveAttribute('aria-hidden');

    // Todos los controles interactivos dentro del header conservan tabIndex accesible
    const enlaces = screen.getAllByRole('link');
    enlaces.forEach((enlace) => {
      expect(enlace.getAttribute('tabindex')).not.toBe('-1');
    });

    const botonMisReservas = screen.getByRole('button', { name: /mis reservas/i });
    expect(botonMisReservas.getAttribute('tabindex')).not.toBe('-1');
  });

  test('el clic en "Reservar" del navbar navega a la pagina de reserva (/reservar/voley-playa)', () => {
    render(
      <ReservasProvider>
        <VistaCanchasProvider>
          <Navbar />
        </VistaCanchasProvider>
      </ReservasProvider>
    );

    const linkCanchas = screen.getByRole('link', { name: 'Reservar' });
    fireEvent.click(linkCanchas);

    expect(window.location.pathname).toBe('/reservar/voley-playa');
  });

  test('el clic en "Canchas" del footer navega igual que el navbar mediante useIrACanchas', () => {
    render(
      <ReservasProvider>
        <VistaCanchasProvider>
          <Footer />
        </VistaCanchasProvider>
      </ReservasProvider>
    );

    const linkCanchas = screen.getByRole('link', { name: 'Canchas' });
    fireEvent.click(linkCanchas);

    expect(window.location.pathname).toBe('/reservar/voley-playa');
  });

  test('al estar en la pagina de reserva, el clic en "Reservar" hace scroll al tope', () => {
    window.history.pushState(null, '', '/reservar/voley-playa');
    const spyScroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    render(
      <ReservasProvider>
        <VistaCanchasProvider>
          <Navbar />
        </VistaCanchasProvider>
      </ReservasProvider>
    );

    const linkCanchas = screen.getByRole('link', { name: 'Reservar' });
    fireEvent.click(linkCanchas);

    expect(spyScroll).toHaveBeenCalledWith(
      expect.objectContaining({ top: 0 })
    );

    spyScroll.mockRestore();
  });

  it.each([
    {
      origen: 'Navbar',
      rolContenedor: 'banner',
      seccionId: 'eventos',
      nombreEnlace: /eventos/i,
    },
    {
      origen: 'Navbar',
      rolContenedor: 'banner',
      seccionId: 'ubicacion',
      nombreEnlace: 'Ubicación',
    },
    {
      origen: 'Footer',
      rolContenedor: 'contentinfo',
      seccionId: 'eventos',
      nombreEnlace: /eventos/i,
    },
    {
      origen: 'Footer',
      rolContenedor: 'contentinfo',
      seccionId: 'ubicacion',
      nombreEnlace: 'Ubicación',
    },
  ])(
    'en inicio, el enlace a $seccionId en $origen desplaza suavemente con scrollIntoView en dos clics seguidos',
    ({ rolContenedor, seccionId, nombreEnlace }) => {
      const seccion = document.createElement('section');
      seccion.id = seccionId;
      const spyScrollIntoView = vi.fn();
      seccion.scrollIntoView = spyScrollIntoView;
      document.body.appendChild(seccion);

      try {
        render(
          <ReservasProvider>
            <VistaCanchasProvider>
              <Navbar />
              <Footer />
            </VistaCanchasProvider>
          </ReservasProvider>
        );

        const contenedor = screen.getByRole(rolContenedor);
        const enlace = within(contenedor).getByRole('link', {
          name: nombreEnlace,
        });

        fireEvent.click(enlace);
        expect(spyScrollIntoView).toHaveBeenCalledTimes(1);
        expect(spyScrollIntoView).toHaveBeenNthCalledWith(
          1,
          expect.objectContaining({ behavior: 'smooth', block: 'start' })
        );

        fireEvent.click(enlace);
        expect(spyScrollIntoView).toHaveBeenCalledTimes(2);
        expect(spyScrollIntoView).toHaveBeenNthCalledWith(
          2,
          expect.objectContaining({ behavior: 'smooth', block: 'start' })
        );
      } finally {
        seccion.remove();
      }
    }
  );

  test('en inicio, el clic en el logo del navbar desplaza al tope suavemente', () => {
    const spyScroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    try {
      render(
        <ReservasProvider>
          <VistaCanchasProvider>
            <Navbar />
          </VistaCanchasProvider>
        </ReservasProvider>
      );

      fireEvent.click(screen.getByRole('link', { name: 'Sportify' }));
      expect(spyScroll).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
    } finally {
      spyScroll.mockRestore();
    }
  });

  test('en inicio, el clic en el logo del navbar usa behavior auto con prefers-reduced-motion: reduce', () => {
    const matchMediaOriginal = window.matchMedia;
    const spyScroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }));

    try {
      render(
        <ReservasProvider>
          <VistaCanchasProvider>
            <Navbar />
          </VistaCanchasProvider>
        </ReservasProvider>
      );

      fireEvent.click(screen.getByRole('link', { name: 'Sportify' }));
      expect(spyScroll).toHaveBeenCalledWith({ top: 0, behavior: 'auto' });
    } finally {
      window.matchMedia = matchMediaOriginal;
      spyScroll.mockRestore();
    }
  });

  test('muestra el logo SVG de Sportify en el enlace de la marca y no el trofeo', () => {
    const { container } = render(
      <ReservasProvider>
        <VistaCanchasProvider>
          <Navbar />
        </VistaCanchasProvider>
      </ReservasProvider>
    );

    const enlaceMarca = screen.getByRole('link', { name: 'Sportify' });
    const svgLogo = enlaceMarca.querySelector('svg.logo-sportify');
    expect(svgLogo).toBeInTheDocument();
    expect(svgLogo).toHaveAttribute('aria-hidden', 'true');
    expect(svgLogo).toHaveAttribute('focusable', 'false');

    const trazos = svgLogo.querySelectorAll('path');
    expect(trazos).toHaveLength(3);

    const rellenos = Array.from(trazos).map((p) => p.getAttribute('fill'));
    expect(rellenos).toContain('currentColor');
    expect(rellenos).toContain('#f16c13');
    expect(rellenos).toContain('#2f995c');

    expect(container.querySelector('.lucide-trophy')).toBeNull();
  });
});

describe('Navbar: menú de la portada', () => {
  let vista;
  function EspiaVista() {
    vista = useVistaCanchas();
    return null;
  }

  const montar = () =>
    render(
      <ReservasProvider>
        <VistaCanchasProvider>
          <Navbar />
          <EspiaVista />
        </VistaCanchasProvider>
      </ReservasProvider>
    );

  const enlace = (nombre) => screen.getByRole('link', { name: nombre });
  const botonMenu = () => screen.getByRole('button', { name: /(abrir|cerrar) menú/i });
  const panel = () => screen.getByRole('navigation', { name: 'Principal' });
  const header = () => screen.getByRole('banner');

  const bajarA = (y) =>
    act(() => {
      window.scrollY = y;
      window.dispatchEvent(new Event('scroll'));
    });

  const abrir = () => {
    fireEvent.click(botonMenu());
    expectAbierto();
  };

  function expectAbierto() {
    expect(botonMenu()).toHaveAttribute('aria-expanded', 'true');
    expect(botonMenu()).toHaveAccessibleName('Cerrar menú');
    expect(panel()).toHaveClass('site-header__nav--abierta');
    expect(botonMenu().querySelector('.lucide-x')).toBeInTheDocument();
  }

  function expectCerrado() {
    expect(botonMenu()).toHaveAttribute('aria-expanded', 'false');
    expect(botonMenu()).toHaveAccessibleName('Abrir menú');
    expect(panel()).not.toHaveClass('site-header__nav--abierta');
    expect(botonMenu().querySelector('.lucide-menu')).toBeInTheDocument();
  }

  function crearSeccion(id) {
    const seccion = document.createElement('section');
    seccion.id = id;
    seccion.scrollIntoView = vi.fn();
    document.body.appendChild(seccion);
    return seccion;
  }

  beforeEach(() => {
    window.history.pushState(null, '', '/');
    window.scrollY = 0;
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    document.getElementById('hero-placeholder')?.remove();
    document.getElementById('servicios')?.remove();
  });

  test('el orden del DOM es enlaces, marca y acciones, sin controles repetidos', () => {
    montar();

    const controles = Array.from(header().querySelectorAll('a, button')).map(
      (c) => c.getAttribute('aria-label') ?? c.textContent
    );
    expect(controles).toEqual([
      'Canchas',
      'Eventos',
      'Ubicación',
      'Sportify',
      'Mis reservas',
      'Reservar',
      'Abrir menú',
    ]);
    expect(within(panel()).getAllByRole('link')).toHaveLength(3);
    expect(enlace('Canchas')).toHaveAttribute('href', '#servicios');
    expect(enlace('Eventos')).toHaveAttribute('href', '#eventos');
    expect(enlace('Ubicación')).toHaveAttribute('href', '#ubicacion');
    expect(enlace('Reservar')).toHaveAttribute('href', '/reservar/voley-playa');
    expect(enlace('Reservar')).not.toHaveAttribute('aria-current');
    expect(botonMenu()).toHaveAttribute('aria-controls', panel().id);
  });

  test('en inicio, "Canchas" baja a #servicios dos veces seguidas', () => {
    const seccion = crearSeccion('servicios');
    montar();

    fireEvent.click(enlace('Canchas'));
    fireEvent.click(enlace('Canchas'));

    expect(seccion.scrollIntoView).toHaveBeenCalledTimes(2);
    expect(seccion.scrollIntoView).toHaveBeenLastCalledWith({
      behavior: 'smooth',
      block: 'start',
    });
    expect(window.location.pathname).toBe('/');
  });

  test('desde la reserva, "Canchas" vuelve al inicio y pide la sección de servicios', () => {
    window.history.pushState(null, '', '/reservar/padel');
    montar();
    expect(enlace('Reservar')).toHaveAttribute('aria-current', 'page');

    fireEvent.click(enlace('Canchas'));

    expect(window.location.pathname).toBe('/');
    expect(vista.leerDestinoInicio()).toEqual({ seccion: 'servicios' });
  });

  test('desde la reserva, el logo vuelve al inicio y pide el hero', () => {
    window.history.pushState(null, '', '/reservar/padel');
    montar();

    fireEvent.click(enlace('Sportify'));

    expect(window.location.pathname).toBe('/');
    expect(vista.leerDestinoInicio()).toEqual({ seccion: 'hero-placeholder' });
  });

  test('un clic con Ctrl en una sección lo maneja el navegador', () => {
    const seccion = crearSeccion('servicios');
    montar();

    const noCancelado = fireEvent.click(enlace('Canchas'), { ctrlKey: true });

    expect(noCancelado).toBe(true);
    expect(seccion.scrollIntoView).not.toHaveBeenCalled();
  });

  test('el fondo es transparente sobre el hero y sólido después', () => {
    const hero = document.createElement('div');
    hero.id = 'hero-placeholder';
    let abajo = 600;
    hero.getBoundingClientRect = () => ({ bottom: abajo });
    document.body.appendChild(hero);
    montar();

    expect(header()).toHaveClass('site-header--sobre-video');

    abajo = 86;
    bajarA(500);
    expect(header()).toHaveClass('site-header--sobre-video');

    // La sección siguiente anclada bajo el menú de 84 px: justo, con los
    // decimales del zoom y en el píxel de margen.
    [84, 84.44, 85].forEach((borde, i) => {
      abajo = 86;
      bajarA(500 + i * 20);
      expect(header()).toHaveClass('site-header--sobre-video');

      abajo = borde;
      bajarA(510 + i * 20);
      expect(header()).toHaveClass('site-header--solida');
      expect(header()).not.toHaveClass('site-header--sobre-video');
    });

    abajo = 600;
    bajarA(0);
    abrir();
    expect(header()).toHaveClass('site-header--solida');

    fireEvent.click(botonMenu());
    expect(header()).toHaveClass('site-header--sobre-video');
  });

  test('en la reserva se oculta al bajar y vuelve al subir y con el cursor arriba', () => {
    window.history.pushState(null, '', '/reservar/padel');
    montar();
    expect(header()).toHaveClass('site-header--reserva');

    bajarA(300);
    expect(header()).toHaveClass('site-header--hidden');
    bajarA(200);
    expect(header()).toHaveClass('site-header--visible');

    bajarA(400);
    expect(header()).toHaveClass('site-header--hidden');
    fireEvent.mouseMove(window, { clientY: 10 });
    expect(header()).toHaveClass('site-header--visible');
  });

  test('al pasar entre las dos páginas el menú queda visible', () => {
    montar();
    bajarA(300);
    expect(header()).toHaveClass('site-header--visible');

    fireEvent.click(enlace('Reservar'));
    expect(header()).toHaveClass('site-header--visible', 'site-header--reserva');

    bajarA(600);
    expect(header()).toHaveClass('site-header--hidden');

    act(() => {
      window.history.pushState(null, '', '/');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(header()).toHaveClass('site-header--visible');
    expect(header()).not.toHaveClass('site-header--reserva');
  });

  test('en la reserva no se oculta con el panel abierto', () => {
    window.history.pushState(null, '', '/reservar/padel');
    montar();
    abrir();

    bajarA(300);

    expect(header()).toHaveClass('site-header--visible');
  });

  test('el botón abre y cierra el panel dos veces y el foco pasa al primer enlace', () => {
    montar();
    expectCerrado();
    expect(document.body).toHaveFocus();

    for (let vez = 0; vez < 2; vez += 1) {
      abrir();
      expect(enlace('Canchas')).toHaveFocus();

      // Un toque completo en el botón: no se cierra y se vuelve a abrir.
      fireEvent.pointerDown(botonMenu());
      expectAbierto();
      fireEvent.click(botonMenu());
      expectCerrado();
    }
  });

  test.each(['Canchas', 'Eventos', 'Ubicación'])(
    'elegir "%s" cierra el panel',
    (nombre) => {
      montar();
      abrir();

      fireEvent.click(enlace(nombre));

      expectCerrado();
    }
  );

  test('Escape cierra el panel y devuelve el foco al botón; cerrado no mueve el foco', () => {
    montar();
    abrir();
    fireEvent.keyDown(document, { key: 'Enter' });
    expectAbierto();

    fireEvent.keyDown(document.activeElement, { key: 'Escape' });
    expectCerrado();
    expect(botonMenu()).toHaveFocus();

    enlace('Sportify').focus();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(enlace('Sportify')).toHaveFocus();
  });

  test('un toque fuera cierra el panel y uno dentro no', () => {
    montar();
    abrir();

    fireEvent.pointerDown(enlace('Eventos'));
    fireEvent.pointerDown(panel());
    fireEvent.pointerDown(botonMenu().querySelector('svg'));
    expectAbierto();

    fireEvent.pointerDown(document.body);
    expectCerrado();
  });

  test('se cierra cuando el foco sale del panel y del botón', () => {
    montar();

    abrir();
    fireEvent.focusOut(enlace('Canchas'), { relatedTarget: enlace('Eventos') });
    fireEvent.focusOut(enlace('Ubicación'), { relatedTarget: botonMenu() });
    fireEvent.focusOut(enlace('Canchas'), { relatedTarget: null });
    expectAbierto();

    fireEvent.focusOut(enlace('Ubicación'), { relatedTarget: enlace('Sportify') });
    expectCerrado();

    abrir();
    act(() => botonMenu().focus());
    expectAbierto();
    act(() => enlace('Reservar').focus());
    expectCerrado();
    expect(enlace('Reservar')).toHaveFocus();
  });

  test('se cierra al cambiar de página', () => {
    montar();
    abrir();

    act(() => {
      window.history.pushState(null, '', '/reservar/padel');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });

    expectCerrado();
  });

  test('se cierra al pasar a large', () => {
    const oyentes = new Set();
    const original = window.matchMedia;
    window.matchMedia = vi.fn((query) => ({
      matches: false,
      media: query,
      addEventListener: (tipo, fn) => oyentes.add(fn),
      removeEventListener: (tipo, fn) => oyentes.delete(fn),
    }));

    try {
      montar();
      abrir();
      expect(window.matchMedia).toHaveBeenCalledWith('(min-width: 64em)');

      act(() => oyentes.forEach((fn) => fn({ matches: false })));
      expectAbierto();
      act(() => oyentes.forEach((fn) => fn({ matches: true })));
      expectCerrado();
      expect(oyentes.size).toBe(0);
    } finally {
      window.matchMedia = original;
    }
  });

  test('se cierra al tocar un iframe fuera del panel', () => {
    montar();
    abrir();

    act(() => {
      window.dispatchEvent(new Event('blur'));
    });
    expectAbierto();

    vi.spyOn(document, 'activeElement', 'get').mockReturnValue(
      document.createElement('iframe')
    );
    act(() => {
      window.dispatchEvent(new Event('blur'));
    });
    expectCerrado();
  });

  test('al desmontar con el panel abierto no quedan listeners', () => {
    const espias = [document, window].map((destino) => ({
      agregar: vi.spyOn(destino, 'addEventListener'),
      quitar: vi.spyOn(destino, 'removeEventListener'),
    }));
    const { unmount } = montar();
    abrir();

    unmount();

    const tipos = ['keydown', 'pointerdown', 'blur', 'scroll', 'mousemove'];
    const agregados = espias.flatMap(({ agregar, quitar }) =>
      agregar.mock.calls
        .filter(([tipo]) => tipos.includes(tipo))
        .map(([tipo, fn]) => ({
          tipo,
          quitado: quitar.mock.calls.some((c) => c[0] === tipo && c[1] === fn),
        }))
    );
    expect(new Set(agregados.map((a) => a.tipo))).toEqual(new Set(tipos));
    expect(agregados.filter((a) => !a.quitado)).toEqual([]);
  });
});
