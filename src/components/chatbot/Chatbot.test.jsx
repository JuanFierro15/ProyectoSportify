import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within, act } from '@testing-library/react';
import { ReservasProvider, STORAGE_KEY } from '../../context/ReservasContext';
import { VistaCanchasProvider } from '../../context/VistaCanchasContext';
import Chatbot from './Chatbot';
import AvisoConflictoReserva from '../shared/AvisoConflictoReserva';

function renderChatbot() {
  return render(
    <ReservasProvider>
      <VistaCanchasProvider>
        <Chatbot />
      </VistaCanchasProvider>
    </ReservasProvider>
  );
}

function mananaISO() {
  const dt = new Date();
  dt.setDate(dt.getDate() + 1);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

describe('Chatbot UI', () => {
  let matchMediaOriginal;

  beforeEach(() => {
    window.sessionStorage.clear();
    window.localStorage.clear();
    matchMediaOriginal = window.matchMedia;
    window.matchMedia = (query) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    });
  });

  afterEach(() => {
    window.matchMedia = matchMediaOriginal;
    window.sessionStorage.clear();
    window.localStorage.clear();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('se monta en portal, abre el panel con foco al input y cierra con Escape devolviendo el foco', () => {
    const { container } = renderChatbot();

    // El widget vive en un portal sobre document.body, no dentro del contenedor raíz de render.
    expect(container.querySelector('.chatbot')).toBeNull();
    const boton = document.body.querySelector('.chatbot__boton');
    expect(boton).toBeInTheDocument();

    fireEvent.click(boton);

    const dialogo = screen.getByRole('dialog', { name: 'Asistente Sportify' });
    expect(dialogo).toBeInTheDocument();
    const input = screen.getByLabelText('Escribe tu mensaje');
    expect(document.activeElement).toBe(input);

    const listenerPadre = vi.fn();
    document.addEventListener('keydown', listenerPadre);
    fireEvent.keyDown(dialogo, { key: 'Escape' });
    document.removeEventListener('keydown', listenerPadre);

    // Escape dentro del chat detiene la propagación, desmonta el diálogo y devuelve el foco al botón.
    expect(listenerPadre).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog', { name: 'Asistente Sportify' })).not.toBeInTheDocument();
    expect(document.activeElement).toBe(boton);
  });

  it('confirma una reserva propuesta, abre el comprobante y maneja Escape y Listo', async () => {
    const fecha = mananaISO();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        respuesta: 'Te propongo esta reserva:',
        sugerencias: [],
        accion: {
          tipo: 'CONFIRMAR_RESERVA',
          canchaId: 'voley-1',
          fecha,
          horas: ['10:00'],
          nombre: 'Ana Gómez',
          telefono: '3001234567',
        },
      }),
    }));

    renderChatbot();
    fireEvent.click(document.body.querySelector('.chatbot__boton'));

    const input = screen.getByLabelText('Escribe tu mensaje');
    fireEvent.change(input, { target: { value: 'Quiero reservar voley-1 mañana a las 10' } });
    fireEvent.submit(input.closest('form'));

    const botonConfirmar = await screen.findByRole('button', { name: 'Confirmar' });
    fireEvent.click(botonConfirmar);

    const botonVerComprobante = await screen.findByRole('button', { name: 'Ver comprobante' });
    fireEvent.click(botonVerComprobante);

    const contenedorComprobante = document.body.querySelector('.chatbot__comprobante');
    expect(contenedorComprobante).toBeInTheDocument();
    expect(
      within(contenedorComprobante).getByRole('heading', { name: 'Reserva confirmada' })
    ).toBeInTheDocument();
    expect(within(contenedorComprobante).getByText(/^SPF-/)).toBeInTheDocument();
    expect(
      within(contenedorComprobante).getByRole('button', { name: /descargar qr/i })
    ).toBeInTheDocument();

    // Escape cierra solo el comprobante y devuelve el foco al input sin cerrar el panel.
    const dialogo = screen.getByRole('dialog', { name: 'Asistente Sportify' });
    fireEvent.keyDown(dialogo, { key: 'Escape' });

    await waitFor(() => {
      expect(document.body.querySelector('.chatbot__comprobante')).not.toBeInTheDocument();
    });
    expect(screen.getByRole('dialog', { name: 'Asistente Sportify' })).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByLabelText('Escribe tu mensaje'));

    // Al reabrir y pulsar "Listo", regresa a la conversación manteniendo el historial.
    fireEvent.click(screen.getByRole('button', { name: 'Ver comprobante' }));
    fireEvent.click(screen.getByRole('button', { name: 'Listo' }));
    expect(document.body.querySelector('.chatbot__comprobante')).not.toBeInTheDocument();
    expect(screen.getByText('Reserva confirmada')).toBeInTheDocument();
  });

  it('reinicia la conversación y cierra el comprobante abierto al pulsar Nueva conversación', async () => {
    const fecha = mananaISO();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        respuesta: 'Propuesta lista:',
        sugerencias: [],
        accion: {
          tipo: 'CONFIRMAR_RESERVA',
          canchaId: 'voley-1',
          fecha,
          horas: ['11:00'],
          nombre: 'Luis Ruiz',
          telefono: '3107654321',
        },
      }),
    }));

    renderChatbot();
    fireEvent.click(document.body.querySelector('.chatbot__boton'));

    const input = screen.getByLabelText('Escribe tu mensaje');
    fireEvent.change(input, { target: { value: 'Reserva voley-1 a las 11' } });
    fireEvent.submit(input.closest('form'));

    fireEvent.click(await screen.findByRole('button', { name: 'Confirmar' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Ver comprobante' }));
    expect(document.body.querySelector('.chatbot__comprobante')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Nueva conversación' }));

    await waitFor(() => {
      expect(document.body.querySelector('.chatbot__comprobante')).not.toBeInTheDocument();
    });
    expect(screen.queryByText('Propuesta lista:')).not.toBeInTheDocument();
  });
});

// matchMedia simulado: movimiento reducido siempre; el ancho de celular se puede
// cambiar con el panel abierto.
function simularPantalla(celular) {
  const oyentes = new Set();
  const estado = { celular };
  window.matchMedia = (query) => ({
    // Solo la consulta exacta del panel a pantalla completa cuenta como celular.
    get matches() {
      return query === '(max-width: 39.9375em)'
        ? estado.celular
        : query.includes('prefers-reduced-motion');
    },
    media: query,
    addEventListener: (_tipo, fn) => oyentes.add(fn),
    removeEventListener: (_tipo, fn) => oyentes.delete(fn),
  });
  return {
    oyentes,
    cambiar(valor) {
      estado.celular = valor;
      act(() => oyentes.forEach((fn) => fn()));
    },
  };
}

function respuestaChat(cuerpo) {
  return { ok: true, status: 200, json: async () => ({ sugerencias: [], accion: null, ...cuerpo }) };
}

async function pedir(texto) {
  const input = screen.getByLabelText('Escribe tu mensaje');
  fireEvent.change(input, { target: { value: texto } });
  await act(async () => {
    fireEvent.submit(input.closest('form'));
  });
}

async function reservarDesdeChat(fecha, hora) {
  fetch.mockResolvedValueOnce(
    respuestaChat({
      respuesta: 'Te propongo esta reserva:',
      accion: {
        tipo: 'CONFIRMAR_RESERVA',
        canchaId: 'voley-1',
        fecha,
        horas: [hora],
        nombre: 'Ana Gómez',
        telefono: '3001234567',
      },
    })
  );
  await pedir('Quiero reservar');
  fireEvent.click(screen.getAllByRole('button', { name: 'Confirmar' }).find((b) => !b.disabled));
}

// Deja la escritura de reservas fallando y devuelve cómo "otra pestaña" ocupa una hora.
function bloquearGuardado(fecha) {
  const base = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
  const setItemOriginal = Storage.prototype.setItem;
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function escribir(clave, valor) {
    if (clave === STORAGE_KEY) throw new DOMException('QuotaExceededError', 'QuotaExceededError');
    setItemOriginal.call(this, clave, valor);
  });
  return (hora) => {
    const ocupados = structuredClone(base.ocupados);
    ocupados['voley-1'][fecha].push(hora);
    const otra = {
      id: `voley-1__${fecha}__${hora}__200`,
      codigo: 'SPF-OTRA02',
      tipo: 'individual',
      canchaId: 'voley-1',
      fecha,
      hora,
      horas: [hora],
      nombre: 'Carlos Otra',
    };
    const json = JSON.stringify({ ocupados, reservas: [otra] });
    setItemOriginal.call(window.localStorage, STORAGE_KEY, json);
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY, newValue: json }));
    });
  };
}

describe('Chatbot: reserva descartada y foco en celular', () => {
  let matchMediaOriginal;

  beforeEach(() => {
    window.sessionStorage.clear();
    window.localStorage.clear();
    matchMediaOriginal = window.matchMedia;
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    window.matchMedia = matchMediaOriginal;
    window.sessionStorage.clear();
    window.localStorage.clear();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const abrir = () => fireEvent.click(document.body.querySelector('.chatbot__boton'));
  const comprobante = () => document.body.querySelector('.chatbot__comprobante');
  const tarjetas = () =>
    Array.from(document.body.querySelectorAll('.chatbot__tarjeta-estado'), (e) => e.textContent);

  it('con el comprobante abierto, el choque lo cambia por el panel sin QR y solo marca esa reserva', async () => {
    simularPantalla(false);
    const fecha = mananaISO();
    renderChatbot();
    const ocuparEnOtraPestana = bloquearGuardado(fecha);
    abrir();
    await reservarDesdeChat(fecha, '10:00');
    await reservarDesdeChat(fecha, '11:00');

    fireEvent.click(screen.getAllByRole('button', { name: 'Ver comprobante' })[0]);
    const codigo = within(comprobante()).getByText(/^SPF-/).textContent;

    // Con el foco en un botón del comprobante, que va a desaparecer.
    screen.getByRole('button', { name: 'Listo' }).focus();
    ocuparEnOtraPestana('10:00');

    expect(screen.queryByRole('heading', { name: 'Reserva confirmada' })).not.toBeInTheDocument();
    expect(comprobante().querySelector('canvas')).toBeNull();
    expect(screen.getByRole('heading', { name: 'Tu reserva no pudo completarse' })).toBeInTheDocument();
    expect(document.activeElement).toBe(comprobante());

    fireEvent.click(screen.getByRole('button', { name: 'Volver al chat' }));
    expect(document.activeElement).toBe(screen.getByLabelText('Escribe tu mensaje'));
    expect(tarjetas()).toEqual(['No se pudo reservar', 'Reserva confirmada']);
    expect(
      screen.getByText(
        `Tu reserva con código ${codigo} no pudo completarse porque el horario se ocupó antes de quedar registrada.`
      )
    ).toBeInTheDocument();

    // La otra reserva sigue igual.
    fireEvent.click(screen.getByRole('button', { name: 'Ver comprobante' }));
    expect(within(comprobante()).getByRole('heading', { name: 'Reserva confirmada' })).toBeInTheDocument();
  });

  it('la marca sigue al cerrar el aviso y recargar, y el asistente ya no la recibe como confirmada', async () => {
    simularPantalla(false);
    const fecha = mananaISO();
    const arbol = (
      <ReservasProvider>
        <VistaCanchasProvider>
          <AvisoConflictoReserva />
          <Chatbot />
        </VistaCanchasProvider>
      </ReservasProvider>
    );
    const { unmount } = render(arbol);
    const ocuparEnOtraPestana = bloquearGuardado(fecha);
    abrir();
    await reservarDesdeChat(fecha, '10:00');
    expect(screen.getByRole('button', { name: 'Ver comprobante' })).toBeInTheDocument();

    ocuparEnOtraPestana('10:00');
    // Cerrar el aviso no mueve la conversación de donde la dejó el usuario.
    const lista = document.body.querySelector('.chatbot__mensajes');
    Object.defineProperty(lista, 'scrollHeight', { value: 900 });
    Object.defineProperty(lista, 'scrollTop', { value: 5, writable: true });
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar aviso' }));
    expect(lista.scrollTop).toBe(5);
    unmount();
    render(arbol);
    abrir();

    expect(screen.queryByRole('button', { name: 'Ver comprobante' })).not.toBeInTheDocument();
    expect(tarjetas()).toEqual(['No se pudo reservar']);

    fetch.mockResolvedValueOnce(respuestaChat({ respuesta: 'Claro.' }));
    await pedir('¿Quedó mi reserva?');
    const { historial } = JSON.parse(fetch.mock.calls.at(-1)[1].body);
    const textos = historial.map((m) => m.texto).join('\n');
    expect(textos).toContain('no pudo completarse');
    expect(textos).not.toContain('quedó confirmada');
  });

  it('a pantalla completa es modal y Tab da la vuelta dentro del panel', async () => {
    simularPantalla(true);
    renderChatbot();
    abrir();
    const dialogo = screen.getByRole('dialog');
    const primero = screen.getByRole('button', { name: 'Nueva conversación' });
    const input = screen.getByLabelText('Escribe tu mensaje');
    expect(dialogo).toHaveAttribute('aria-modal', 'true');

    // Con "Enviar" deshabilitado, el último es el campo de texto.
    expect(fireEvent.keyDown(input, { key: 'Tab' })).toBe(false);
    expect(document.activeElement).toBe(primero);
    expect(fireEvent.keyDown(primero, { key: 'Tab', shiftKey: true })).toBe(false);
    expect(document.activeElement).toBe(input);

    // Otras teclas en los bordes no se interceptan.
    expect(fireEvent.keyDown(input, { key: 'a' })).toBe(true);
    expect(document.activeElement).toBe(input);
    primero.focus();
    expect(fireEvent.keyDown(primero, { key: 'Enter', shiftKey: true })).toBe(true);
    expect(document.activeElement).toBe(primero);
    input.focus();

    // En el medio, y en el borde contrario, Tab sigue su curso.
    expect(fireEvent.keyDown(input, { key: 'Tab', shiftKey: true })).toBe(true);
    primero.focus();
    expect(fireEvent.keyDown(primero, { key: 'Tab' })).toBe(true);

    fireEvent.change(input, { target: { value: 'Hola' } });
    const enviar = screen.getByRole('button', { name: 'Enviar' });
    primero.focus();
    fireEvent.keyDown(primero, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(enviar);
  });

  it('en pantallas grandes no es modal y se ajusta al cambiar el tamaño con el panel abierto', () => {
    const pantalla = simularPantalla(false);
    const { unmount } = renderChatbot();
    abrir();
    const dialogo = screen.getByRole('dialog');
    const input = screen.getByLabelText('Escribe tu mensaje');
    expect(dialogo).not.toHaveAttribute('aria-modal');
    expect(fireEvent.keyDown(input, { key: 'Tab' })).toBe(true);
    expect(document.activeElement).toBe(input);

    pantalla.cambiar(true);
    expect(dialogo).toHaveAttribute('aria-modal', 'true');
    pantalla.cambiar(false);
    expect(dialogo).not.toHaveAttribute('aria-modal');

    unmount();
    expect(pantalla.oyentes.size).toBe(0);
  });
});
