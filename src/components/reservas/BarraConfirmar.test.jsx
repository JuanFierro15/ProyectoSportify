import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, act, within } from '@testing-library/react';
import { ReservasProvider, STORAGE_KEY } from '../../context/ReservasContext';
import { VistaCanchasProvider } from '../../context/VistaCanchasContext';
import VistaCanchas from '../canchas/VistaCanchas';
import canchasJson from '../../data/canchas.json';
import BarraConfirmar from './BarraConfirmar';

const NOMBRE_BARRA = 'Total y confirmación';
const ANGOSTO = '(max-width: 63.9375em)';
const REDUCIDO = '(prefers-reduced-motion: reduce)';

const matchMediaOriginal = window.matchMedia;
const ioOriginal = window.IntersectionObserver;
const roOriginal = window.ResizeObserver;

let medios;
let oyentes;
let observadores;
let observadoresTamano;

function simularMedios(iniciales) {
  medios = { ...iniciales };
  oyentes = {};
  window.matchMedia = (query) => ({
    get matches() {
      return Boolean(medios[query]);
    },
    media: query,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: (_, fn) => {
      (oyentes[query] ||= new Set()).add(fn);
    },
    removeEventListener: (_, fn) => {
      oyentes[query]?.delete(fn);
    },
  });
}

function cambiarMedio(query, valor) {
  medios[query] = valor;
  act(() => {
    oyentes[query]?.forEach((fn) => fn({ matches: valor }));
  });
}

class ObservadorFalso {
  constructor(callback) {
    this.callback = callback;
    this.elementos = [];
    this.desconectado = false;
    observadores.push(this);
  }
  observe(elemento) {
    this.elementos.push(elemento);
  }
  unobserve() {}
  disconnect() {
    this.desconectado = true;
  }
}

class ObservadorTamanoFalso {
  constructor(callback) {
    this.callback = callback;
    this.desconectado = false;
    observadoresTamano.push(this);
  }
  observe() {}
  unobserve() {}
  disconnect() {
    this.desconectado = true;
  }
}

// El observador de la barra es el que mira el resumen.
function observadorDelResumen() {
  return observadores.filter((o) =>
    o.elementos.some((e) => e.classList.contains('voucher-reserva'))
  );
}

function moverResumen(...estados) {
  const vivos = observadorDelResumen().filter((o) => !o.desconectado);
  act(() => {
    vivos.forEach((o) => o.callback(estados.map((v) => ({ isIntersecting: v }))));
  });
}

const barra = () => screen.queryByRole('region', { name: NOMBRE_BARRA });
const altoPublicado = () =>
  document.documentElement.style.getPropertyValue('--alto-barra-inferior');

beforeEach(() => {
  observadores = [];
  observadoresTamano = [];
  simularMedios({ [ANGOSTO]: true });
  window.IntersectionObserver = ObservadorFalso;
  window.ResizeObserver = ObservadorTamanoFalso;
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  window.matchMedia = matchMediaOriginal;
  window.IntersectionObserver = ioOriginal;
  window.ResizeObserver = roOriginal;
  delete Element.prototype.scrollIntoView;
});

describe('BarraConfirmar — componente', () => {
  function crearReserva(cambios = {}) {
    return {
      modo: 'cancha',
      confirmado: null,
      horasSel: ['14:00', '15:00'],
      precio: { total: 90000, lineas: [{ canchaId: 'padel-1' }] },
      puedeConfirmar: false,
      motivoBloqueo: 'Escribe tu nombre para confirmar.',
      invitados: '',
      errNombre: 'Falta',
      errTelefono: '',
      confirmar: vi.fn(),
      ...cambios,
    };
  }

  function Escena({ reserva }) {
    const resumenRef = React.useRef(null);
    return (
      <>
        <input id="reserva-invitados" aria-label="Invitados" />
        <input id="reserva-nombre" aria-label="Nombre" />
        <input id="reserva-telefono" aria-label="Teléfono" />
        <aside ref={resumenRef} className="voucher-reserva">
          resumen
        </aside>
        <BarraConfirmar reserva={reserva} resumenRef={resumenRef} />
      </>
    );
  }

  const montar = (cambios) => render(<Escena reserva={crearReserva(cambios)} />);
  const continuar = () =>
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));

  it('muestra total, horario, motivo asociado al botón y no mueve el foco', () => {
    montar();

    const region = barra();
    expect(region).toHaveTextContent('$ 90.000');
    expect(region).toHaveTextContent('14:00 a 16:00');
    expect(
      within(region).getByRole('button', { name: 'Continuar' })
    ).toHaveAccessibleDescription('Escribe tu nombre para confirmar.');
    expect(document.activeElement).toBe(document.body);
  });

  it('con todo listo el botón es "Confirmar", sin motivo, y llama a confirmar', () => {
    const reserva = crearReserva({
      puedeConfirmar: true,
      motivoBloqueo: '',
      errNombre: '',
    });
    render(<Escena reserva={reserva} />);

    const boton = screen.getByRole('button', { name: 'Confirmar' });
    expect(boton).not.toHaveAttribute('aria-describedby');
    expect(
      barra().querySelector('.barra-confirmar__motivo')
    ).not.toBeInTheDocument();
    fireEvent.click(boton);
    expect(reserva.confirmar).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['en torneo', { modo: 'torneo' }],
    ['con la reserva confirmada', { confirmado: { codigo: 'SPF-1' } }],
    ['sin horas', { horasSel: [] }],
    ['sin total', { precio: { total: 0, lineas: [] } }],
  ])('no aparece %s ni reserva espacio', (_, cambios) => {
    montar(cambios);

    expect(barra()).not.toBeInTheDocument();
    expect(document.body).not.toHaveClass('con-barra-confirmar');
    expect(altoPublicado()).toBe('');
  });

  it('desde 64em no aparece y sigue los cambios de ancho', () => {
    simularMedios({ [ANGOSTO]: false });
    const { unmount } = montar();
    expect(barra()).not.toBeInTheDocument();

    cambiarMedio(ANGOSTO, true);
    expect(barra()).toBeInTheDocument();

    cambiarMedio(ANGOSTO, false);
    expect(barra()).not.toBeInTheDocument();

    unmount();
    expect(oyentes[ANGOSTO].size).toBe(0);
  });

  it('usa la última entrada del observador, conserva el espacio y lo desconecta', () => {
    const { unmount } = montar();

    moverResumen(false, true);
    expect(barra()).not.toBeInTheDocument();
    expect(altoPublicado()).toBe('');
    expect(document.body).toHaveClass('con-barra-confirmar');

    moverResumen(true, false);
    expect(barra()).toBeInTheDocument();

    unmount();
    expect(observadorDelResumen()[0].desconectado).toBe(true);
    expect(document.body).not.toHaveClass('con-barra-confirmar');
  });

  it('sin IntersectionObserver se muestra igual', () => {
    delete window.IntersectionObserver;
    montar();
    expect(barra()).toBeInTheDocument();
  });

  it('publica su alto, lo actualiza y lo quita al desmontar', () => {
    const alto = vi
      .spyOn(HTMLElement.prototype, 'offsetHeight', 'get')
      .mockReturnValue(72);
    const { unmount } = montar();
    expect(altoPublicado()).toBe('72px');

    alto.mockReturnValue(96);
    act(() => observadoresTamano.forEach((o) => o.callback()));
    expect(altoPublicado()).toBe('96px');

    unmount();
    expect(altoPublicado()).toBe('');
    expect(observadoresTamano.every((o) => o.desconectado)).toBe(true);
    alto.mockRestore();
  });

  it('sin ResizeObserver también publica su alto', () => {
    delete window.ResizeObserver;
    const { unmount } = montar();
    expect(altoPublicado()).toMatch(/px$/);
    unmount();
  });

  it('sin barra visible no borra el alto que publicó otra barra', () => {
    document.documentElement.style.setProperty('--alto-barra-inferior', '80px');
    const { unmount } = montar({ modo: 'torneo' });
    unmount();
    expect(altoPublicado()).toBe('80px');
    document.documentElement.style.removeProperty('--alto-barra-inferior');
  });

  it.each([
    ['nombre', {}, 'Nombre'],
    ['teléfono', { errNombre: '', errTelefono: 'Mal' }, 'Teléfono'],
    ['invitados vacíos', { modo: 'cumpleanos', invitados: '' }, 'Invitados'],
    ['invitados con decimales', { modo: 'cumpleanos', invitados: '2.5' }, 'Invitados'],
    [
      'invitados de más',
      { modo: 'cumpleanos', invitados: '101' },
      'Invitados',
    ],
    ['un solo invitado válido', { modo: 'cumpleanos', invitados: '1' }, 'Nombre'],
    [
      'el máximo de invitados',
      { modo: 'cumpleanos', invitados: '100' },
      'Nombre',
    ],
  ])('"Continuar" lleva el foco al campo pendiente: %s', (_, cambios, campo) => {
    const reserva = crearReserva(cambios);
    render(<Escena reserva={reserva} />);

    continuar();

    const destino = screen.getByRole('textbox', { name: campo });
    expect(document.activeElement).toBe(destino);
    expect(destino.scrollIntoView).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'center',
    });
    expect(reserva.confirmar).not.toHaveBeenCalled();
  });

  it('sin campos pendientes "Continuar" desplaza hasta el resumen', () => {
    montar({ errNombre: '' });

    continuar();

    expect(Element.prototype.scrollIntoView).toHaveBeenCalledTimes(1);
    expect(Element.prototype.scrollIntoView.mock.contexts[0]).toHaveClass(
      'voucher-reserva'
    );
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'start',
    });
  });

  it.each([
    ['hacia el campo', {}, 'center'],
    ['hacia el resumen', { errNombre: '' }, 'start'],
  ])('con movimiento reducido desplaza sin suavidad %s', (_, cambios, block) => {
    simularMedios({ [ANGOSTO]: true, [REDUCIDO]: true });
    montar(cambios);

    continuar();

    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({
      behavior: 'auto',
      block,
    });
  });
});

describe('BarraConfirmar — en la página de reserva', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-11-09T07:00:00'));
  });

  afterEach(() => {
    vi.useRealTimers();
    window.history.pushState({}, '', '/');
  });

  function montarPagina(ruta = '/reservar/padel') {
    window.history.pushState({}, '', ruta);
    return render(
      <ReservasProvider>
        <VistaCanchasProvider>
          <VistaCanchas />
        </VistaCanchasProvider>
      </ReservasProvider>
    );
  }

  const boton = (hora) => document.querySelector(`[data-hora="${hora}"]`);

  // Primer bloque de tres horas seguidas libres.
  function bloqueLibre() {
    const { horas } = canchasJson;
    for (let i = 0; i + 2 < horas.length; i += 1) {
      const bloque = horas.slice(i, i + 3);
      if (bloque.every((h) => !boton(h).disabled)) return bloque;
    }
    throw new Error('No hay tres horas seguidas libres');
  }

  const primeraPadel = canchasJson.canchas.find((c) => c.deporte === 'padel');
  const reservasGuardadas = () =>
    JSON.parse(localStorage.getItem(STORAGE_KEY))?.reservas || [];
  const escribir = (etiqueta, valor) =>
    fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });

  function esperarBarra(horario, total) {
    expect(barra()).toHaveTextContent(total);
    expect(barra()).toHaveTextContent(horario);
  }

  it('sigue la selección con 1, 2 y 3 horas y se quita al limpiar', () => {
    montarPagina();
    expect(barra()).not.toBeInTheDocument();
    // padel-1 a $ 65.000 la hora; desde 2 horas, $ 5.000 menos por hora.
    fireEvent.click(boton('12:00'));
    esperarBarra('12:00 a 13:00', '$ 65.000');
    fireEvent.click(boton('13:00'));
    esperarBarra('12:00 a 14:00', '$ 120.000');
    fireEvent.click(boton('14:00'));
    esperarBarra('12:00 a 15:00', '$ 180.000');

    fireEvent.click(screen.getByRole('button', { name: 'Limpiar selección' }));
    expect(barra()).not.toBeInTheDocument();
    expect(altoPublicado()).toBe('');
  });

  it('observa el resumen: se oculta mientras está a la vista y vuelve al salir', () => {
    montarPagina();
    fireEvent.click(boton(bloqueLibre()[0]));
    expect(observadorDelResumen()).toHaveLength(1);

    moverResumen(true);
    expect(barra()).not.toBeInTheDocument();
    expect(altoPublicado()).toBe('');

    moverResumen(false);
    expect(barra()).toBeInTheDocument();
    expect(altoPublicado()).toMatch(/px$/);
  });

  it('"Confirmar" crea una sola reserva aunque se toque dos veces, y la barra desaparece', () => {
    montarPagina();
    const [hora] = bloqueLibre();
    fireEvent.click(boton(hora));
    escribir('Nombre', 'Ana Pérez');
    const antes = reservasGuardadas().length;

    const confirmar = within(barra()).getByRole('button', { name: 'Confirmar' });
    act(() => {
      confirmar.click();
      confirmar.click();
    });

    const nuevas = reservasGuardadas().slice(antes);
    expect(nuevas).toHaveLength(1);
    expect(nuevas[0]).toMatchObject({
      canchaId: primeraPadel.id,
      horas: [hora],
      nombre: 'Ana Pérez',
    });
    expect(
      screen.getByRole('heading', { level: 2, name: 'Reserva confirmada' })
    ).toBeInTheDocument();
    expect(barra()).not.toBeInTheDocument();
    expect(altoPublicado()).toBe('');
    expect(document.body).not.toHaveClass('con-barra-confirmar');
  });

  it('en cumpleaños "Continuar" pasa por invitados, nombre y teléfono sin confirmar', () => {
    montarPagina('/reservar/padel?modo=cumpleanos');
    fireEvent.click(screen.getByRole('button', { name: 'Elegir todas de Pádel' }));
    // Las tres canchas de pádel, a $ 65.000 la hora cada una.
    fireEvent.click(boton('09:00'));
    const antes = reservasGuardadas().length;
    esperarBarra('09:00 a 10:00', '$ 195.000');

    const continuar = () =>
      fireEvent.click(within(barra()).getByRole('button', { name: 'Continuar' }));

    continuar();
    expect(document.activeElement).toBe(screen.getByLabelText('Invitados'));

    escribir('Invitados', '10');
    continuar();
    expect(document.activeElement).toBe(screen.getByLabelText('Nombre'));

    escribir('Nombre', 'Ana Pérez');
    escribir('Teléfono (opcional)', '123');
    continuar();
    expect(document.activeElement).toBe(
      screen.getByLabelText('Teléfono (opcional)')
    );
    expect(reservasGuardadas()).toHaveLength(antes);
  });

  it('al pasar a torneo en celular no borra el alto de la barra del asistente', () => {
    simularMedios({ [ANGOSTO]: true });
    montarPagina();
    fireEvent.click(boton(bloqueLibre()[0]));
    expect(barra()).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^torneo$/i }));

    expect(screen.getByTestId('asistente-torneo')).toBeInTheDocument();
    expect(barra()).not.toBeInTheDocument();
    expect(altoPublicado()).toMatch(/px$/);
  });
});
