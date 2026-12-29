import React, { StrictMode } from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { act, render } from '@testing-library/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ReservasProvider } from '../../context/ReservasContext';
import VistaCanchasContext, {
  VistaCanchasProvider,
} from '../../context/VistaCanchasContext';
import PaginaInicio from './PaginaInicio';

// Monta la página como al volver de la reserva, con un destino pendiente.
function volverDeLaReserva(destino) {
  let pendiente = destino;
  const limpiarDestinoInicio = vi.fn(() => {
    pendiente = null;
  });
  const valor = {
    abrirVista: vi.fn(),
    leerDestinoInicio: () => pendiente,
    limpiarDestinoInicio,
  };
  const vista = render(
    <StrictMode>
      <ReservasProvider>
        <VistaCanchasContext.Provider value={valor}>
          <PaginaInicio />
        </VistaCanchasContext.Provider>
      </ReservasProvider>
    </StrictMode>
  );
  return { ...vista, limpiarDestinoInicio };
}

describe('PaginaInicio', () => {
  it('tiene un solo h1, visible y con el gancho de la portada', () => {
    const { container } = render(
      <ReservasProvider>
        <VistaCanchasProvider>
          <PaginaInicio />
        </VistaCanchasProvider>
      </ReservasProvider>
    );

    const titulos = container.querySelectorAll('h1');
    expect(titulos).toHaveLength(1);
    expect(titulos[0]).toHaveTextContent('Arma el partido');
    expect(titulos[0]).not.toHaveClass('show-for-sr');
  });

  it('pone la portada, los servicios, los eventos y la ubicación en ese orden', () => {
    const { container } = render(
      <ReservasProvider>
        <VistaCanchasProvider>
          <PaginaInicio />
        </VistaCanchasProvider>
      </ReservasProvider>
    );

    const principal = container.querySelector('main');
    expect([...principal.children].map((hijo) => hijo.id)).toEqual([
      'hero-placeholder',
      'servicios',
      'eventos',
      'ubicacion',
    ]);
  });
});

describe('PaginaInicio al volver de la reserva', () => {
  const scrollIntoViewOriginal = Element.prototype.scrollIntoView;

  function preparar() {
    vi.useFakeTimers();
    const irA = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const refrescar = vi.spyOn(ScrollTrigger, 'refresh');
    const haciaSeccion = vi.fn();
    Element.prototype.scrollIntoView = function scrollIntoView(opciones) {
      haciaSeccion(this.id, opciones);
    };
    return { irA, refrescar, haciaSeccion };
  }

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    Element.prototype.scrollIntoView = scrollIntoViewOriginal;
  });

  it('baja una sola vez a la sección pedida, sin esperar al video', () => {
    const { refrescar, haciaSeccion, irA } = preparar();
    const { limpiarDestinoInicio } = volverDeLaReserva({ seccion: 'ubicacion' });
    expect(haciaSeccion).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(0);
    });

    expect(refrescar).toHaveBeenCalled();
    expect(haciaSeccion.mock.calls).toEqual([['ubicacion', { block: 'start' }]]);
    expect(refrescar.mock.invocationCallOrder[0]).toBeLessThan(
      haciaSeccion.mock.invocationCallOrder[0]
    );
    expect(irA).not.toHaveBeenCalled();
    expect(limpiarDestinoInicio).toHaveBeenCalledTimes(1);
  });

  it('restaura una sola vez la posición guardada', () => {
    const { irA, haciaSeccion } = preparar();
    const { limpiarDestinoInicio } = volverDeLaReserva({ y: 640 });

    act(() => {
      vi.runAllTimers();
    });

    expect(irA.mock.calls).toEqual([[0, 640]]);
    expect(haciaSeccion).not.toHaveBeenCalled();
    expect(limpiarDestinoInicio).toHaveBeenCalledTimes(1);
  });

  it('sube al tope cuando el destino es la portada', () => {
    const { irA, haciaSeccion } = preparar();
    volverDeLaReserva({ seccion: 'hero-placeholder' });

    act(() => {
      vi.advanceTimersByTime(0);
    });

    expect(irA.mock.calls).toEqual([[0, 0]]);
    expect(haciaSeccion).not.toHaveBeenCalled();
  });

  it('no mueve la página sin destino ni si se desmonta antes de aplicarlo', () => {
    const { irA, haciaSeccion } = preparar();
    const sinDestino = volverDeLaReserva(null);
    act(() => {
      vi.advanceTimersByTime(0);
    });
    expect(sinDestino.limpiarDestinoInicio).not.toHaveBeenCalled();
    sinDestino.unmount();

    const desmontada = volverDeLaReserva({ y: 300 });
    desmontada.unmount();
    act(() => {
      vi.runAllTimers();
    });

    expect(irA).not.toHaveBeenCalled();
    expect(haciaSeccion).not.toHaveBeenCalled();
    expect(desmontada.limpiarDestinoInicio).not.toHaveBeenCalled();
  });
});
