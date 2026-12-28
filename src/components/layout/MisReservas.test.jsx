import React, { useEffect, useRef, useState } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { ReservasProvider, useReservas } from '../../context/ReservasContext';
import { armarTorneo } from '../../lib/torneo';
import { fechaCompleta } from '../../lib/fechas';
import { MENSAJES_CANCELACION } from '../../lib/cancelacion';
import MisReservas from './MisReservas';

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open');
  };
});

function ComponentePrueba({ onReservaCreada, abiertoInicial = true }) {
  const { reservar, dias, canchas } = useReservas();
  const [abierto, setAbierto] = useState(abiertoInicial);
  const yaReservoRef = useRef(false);
  const botonRef = useRef(null);

  useEffect(() => {
    if (yaReservoRef.current) return;
    yaReservoRef.current = true;
    // Se reserva en dias[2] a las 14:00 (futura con margen > 6 horas para ser cancelable)
    const fecha = dias[2] || '2026-11-05';
    const cancha = canchas[0] || { id: 'voley-1' };
    const res = reservar({
      canchaId: cancha.id,
      fecha,
      horas: ['14:00', '15:00'],
      nombre: 'Carlos Mendoza',
      telefono: '3101234567',
    });
    if (onReservaCreada) {
      onReservaCreada(res);
    }
  }, [reservar, dias, canchas, onReservaCreada]);

  return (
    <div>
      <button
        ref={botonRef}
        id="btn-navbar"
        type="button"
        onClick={() => setAbierto((prev) => !prev)}
      >
        Mis reservas
      </button>
      <MisReservas
        abierto={abierto}
        onCerrar={() => setAbierto(false)}
        botonDisparadorRef={botonRef}
      />
    </div>
  );
}

describe('MisReservas', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('busca una reserva por código, muestra sus datos, el QR y permite cancelarla en dos pasos', () => {
    let reservaCreada = null;

    render(
      <ReservasProvider>
        <ComponentePrueba
          onReservaCreada={(res) => {
            reservaCreada = res;
          }}
        />
      </ReservasProvider>
    );

    expect(reservaCreada).toBeTruthy();
    expect(reservaCreada.ok).toBe(true);
    const codigo = reservaCreada.codigo;

    // Buscar por código
    const inputCodigo = screen.getByPlaceholderText('SPF-XXXXXX');
    fireEvent.change(inputCodigo, { target: { value: codigo } });

    const btnBuscar = screen.getByRole('button', { name: /buscar/i });
    fireEvent.click(btnBuscar);

    // Debe mostrar la tarjeta con el código y el tipo
    expect(screen.getByText(codigo)).toBeInTheDocument();
    expect(screen.getByText('Cancha')).toBeInTheDocument();

    // Ver QR
    const btnVerQr = screen.getByRole('button', { name: /ver qr/i });
    fireEvent.click(btnVerQr);
    expect(
      screen.getByTitle(new RegExp(`Código QR de la reserva ${codigo}`, 'i'))
    ).toBeInTheDocument();

    // Intentar cancelar: primer paso muestra confirmación sin confirm nativo
    const btnCancelar = screen.getByRole('button', { name: /cancelar reserva/i });
    fireEvent.click(btnCancelar);

    expect(
      screen.getByText('¿Seguro? Esta acción libera el horario.')
    ).toBeInTheDocument();

    // Segundo paso: confirmar
    const btnConfirmar = screen.getByRole('button', { name: /sí, cancelar/i });
    fireEvent.click(btnConfirmar);

    // Mensaje de éxito
    expect(
      screen.getByText(/tu reserva ha sido cancelada exitosamente/i)
    ).toBeInTheDocument();
  });

  test('busca una reserva por nombre y teléfono normalizados y la encuentra', () => {
    let reservaCreada = null;

    render(
      <ReservasProvider>
        <ComponentePrueba
          onReservaCreada={(res) => {
            reservaCreada = res;
          }}
        />
      </ReservasProvider>
    );

    expect(reservaCreada.ok).toBe(true);

    // Cambiar a la pestaña de nombre y teléfono
    const pestanaDatos = screen.getByRole('tab', { name: /por nombre y teléfono/i });
    fireEvent.click(pestanaDatos);

    const inputNombre = screen.getByPlaceholderText(/como registraste la reserva/i);
    const inputTelefono = screen.getByPlaceholderText(/300 123 4567/i);

    // Escribir en minúsculas y con espacios en el teléfono
    fireEvent.change(inputNombre, { target: { value: 'carlos mendoza' } });
    fireEvent.change(inputTelefono, { target: { value: '310 123 4567' } });

    const btnBuscar = screen.getByRole('button', { name: /buscar reservas/i });
    fireEvent.click(btnBuscar);

    // Debe encontrar la reserva
    expect(screen.getByText(reservaCreada.codigo)).toBeInTheDocument();
  });

  test('muestra aviso si no encuentra reservas', () => {
    render(
      <ReservasProvider>
        <ComponentePrueba />
      </ReservasProvider>
    );

    const inputCodigo = screen.getByPlaceholderText('SPF-XXXXXX');
    fireEvent.change(inputCodigo, { target: { value: 'SPF-999999' } });

    const btnBuscar = screen.getByRole('button', { name: /buscar/i });
    fireEvent.click(btnBuscar);

    expect(
      screen.getByText('No encontramos reservas con esos datos.')
    ).toBeInTheDocument();
  });

  test('muestra errores de validación si los campos requeridos están vacíos o incompletos', () => {
    render(
      <ReservasProvider>
        <ComponentePrueba />
      </ReservasProvider>
    );

    // Formulario por código vacío
    const btnBuscar = screen.getByRole('button', { name: /buscar/i });
    fireEvent.click(btnBuscar);
    expect(
      screen.getByText('Por favor, escribe el código de tu reserva.')
    ).toBeInTheDocument();

    // Formulario por datos con teléfono inválido
    const pestanaDatos = screen.getByRole('tab', { name: /por nombre y teléfono/i });
    fireEvent.click(pestanaDatos);

    const inputNombre = screen.getByPlaceholderText(/como registraste la reserva/i);
    const inputTelefono = screen.getByPlaceholderText(/300 123 4567/i);
    fireEvent.change(inputNombre, { target: { value: 'Carlos' } });
    fireEvent.change(inputTelefono, { target: { value: '123' } });

    const btnBuscarDatos = screen.getByRole('button', { name: /buscar reservas/i });
    fireEvent.click(btnBuscarDatos);

    expect(
      screen.getByText(/debe empezar por 3 y tener 10 dígitos/i)
    ).toBeInTheDocument();
  });

  test('el botón cerrar invoca onCerrar', () => {
    const handleCerrar = vi.fn();
    render(
      <ReservasProvider>
        <MisReservas abierto={true} onCerrar={handleCerrar} />
      </ReservasProvider>
    );

    const btnCerrar = screen.getByRole('button', { name: 'Cerrar' });
    fireEvent.click(btnCerrar);

    expect(handleCerrar).toHaveBeenCalledTimes(1);
  });

  test('S6: montado cerrado no enfoca el disparador; al abrir y cerrar sí devuelve el foco', () => {
    render(
      <ReservasProvider>
        <ComponentePrueba abiertoInicial={false} />
      </ReservasProvider>
    );

    const btnNavbar = screen.getByRole('button', { name: /mis reservas/i });
    expect(document.activeElement).not.toBe(btnNavbar);

    // Abrir modal
    fireEvent.click(btnNavbar);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // Cerrar modal
    const btnCerrar = screen.getByRole('button', { name: 'Cerrar' });
    fireEvent.click(btnCerrar);

    // El foco debe volver al disparador
    expect(document.activeElement).toBe(btnNavbar);
  });

  test('S7: al cerrar y volver a abrir se reinicia el estado y vuelve a la pestaña inicial', () => {
    let reservaCreada = null;
    render(
      <ReservasProvider>
        <ComponentePrueba
          abiertoInicial={true}
          onReservaCreada={(res) => {
            reservaCreada = res;
          }}
        />
      </ReservasProvider>
    );

    const codigo = reservaCreada.codigo;

    // Buscar por código
    const inputCodigo = screen.getByPlaceholderText('SPF-XXXXXX');
    fireEvent.change(inputCodigo, { target: { value: codigo } });
    fireEvent.click(screen.getByRole('button', { name: /buscar/i }));

    expect(screen.getByText(codigo)).toBeInTheDocument();

    // Cerrar el modal
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Reabrir
    fireEvent.click(screen.getByRole('button', { name: /mis reservas/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // No debe aparecer la búsqueda anterior ni el código escrito
    expect(screen.queryByText(codigo)).not.toBeInTheDocument();
    const inputCodigoReabierto = screen.getByPlaceholderText('SPF-XXXXXX');
    expect(inputCodigoReabierto.value).toBe('');

    // Cambiar a la pestaña de datos, escribir algo y cerrar
    const tabDatos = screen.getByRole('tab', { name: /por nombre y teléfono/i });
    fireEvent.click(tabDatos);
    const inputNombre = screen.getByPlaceholderText(/como registraste la reserva/i);
    fireEvent.change(inputNombre, { target: { value: 'Carlos' } });

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));

    // Reabrir: debe estar en la pestaña inicial ('codigo')
    fireEvent.click(screen.getByRole('button', { name: /mis reservas/i }));
    const tabCodigo = screen.getByRole('tab', { name: /por código/i });
    expect(tabCodigo).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByPlaceholderText(/como registraste la reserva/i)).not.toBeInTheDocument();
  });

  test('S8: pestañas con patrón ARIA completo (aria-controls, tabpanel, aria-labelledby, tabIndex móvil y navegación por teclado)', () => {
    render(
      <ReservasProvider>
        <ComponentePrueba abiertoInicial={true} />
      </ReservasProvider>
    );

    const tabCodigo = screen.getByRole('tab', { name: /por código/i });
    const tabDatos = screen.getByRole('tab', { name: /por nombre y teléfono/i });

    // aria-selected y tabIndex móvil inicial
    expect(tabCodigo).toHaveAttribute('aria-selected', 'true');
    expect(tabCodigo).toHaveAttribute('tabIndex', '0');
    expect(tabDatos).toHaveAttribute('aria-selected', 'false');
    expect(tabDatos).toHaveAttribute('tabIndex', '-1');

    // aria-controls solo apunta a un panel existente en el DOM con role="tabpanel"
    const pestanasIniciales = screen.getAllByRole('tab');
    pestanasIniciales.forEach((tab) => {
      const controlsId = tab.getAttribute('aria-controls');
      if (controlsId) {
        const panel = document.getElementById(controlsId);
        expect(panel).toBeInTheDocument();
        expect(panel).toHaveAttribute('role', 'tabpanel');
      }
    });

    const panelCodigoId = tabCodigo.getAttribute('aria-controls');
    expect(panelCodigoId).toBeTruthy();
    const panelCodigo = document.getElementById(panelCodigoId);
    expect(panelCodigo).toBeInTheDocument();
    expect(panelCodigo).toHaveAttribute('role', 'tabpanel');
    expect(panelCodigo).toHaveAttribute('aria-labelledby', tabCodigo.id);

    // Navegación por teclado: ArrowRight activa la siguiente pestaña
    fireEvent.keyDown(tabCodigo, { key: 'ArrowRight' });
    expect(tabDatos).toHaveAttribute('aria-selected', 'true');
    expect(tabDatos).toHaveAttribute('tabIndex', '0');
    expect(tabCodigo).toHaveAttribute('aria-selected', 'false');
    expect(tabCodigo).toHaveAttribute('tabIndex', '-1');
    expect(document.activeElement).toBe(tabDatos);

    // El panel cambia a datos
    screen.getAllByRole('tab').forEach((tab) => {
      const controlsId = tab.getAttribute('aria-controls');
      if (controlsId) {
        const panel = document.getElementById(controlsId);
        expect(panel).toBeInTheDocument();
        expect(panel).toHaveAttribute('role', 'tabpanel');
      }
    });

    const panelDatosId = tabDatos.getAttribute('aria-controls');
    expect(panelDatosId).toBeTruthy();
    const panelDatos = document.getElementById(panelDatosId);
    expect(panelDatos).toBeInTheDocument();
    expect(panelDatos).toHaveAttribute('role', 'tabpanel');
    expect(panelDatos).toHaveAttribute('aria-labelledby', tabDatos.id);

    // ArrowRight circular: de la última vuelve a la primera
    fireEvent.keyDown(tabDatos, { key: 'ArrowRight' });
    expect(tabCodigo).toHaveAttribute('aria-selected', 'true');
    expect(document.activeElement).toBe(tabCodigo);

    // ArrowLeft circular: de la primera va a la última
    fireEvent.keyDown(tabCodigo, { key: 'ArrowLeft' });
    expect(tabDatos).toHaveAttribute('aria-selected', 'true');
    expect(document.activeElement).toBe(tabDatos);

    // Home va a la primera
    fireEvent.keyDown(tabDatos, { key: 'Home' });
    expect(tabCodigo).toHaveAttribute('aria-selected', 'true');
    expect(document.activeElement).toBe(tabCodigo);

    // End va a la última
    fireEvent.keyDown(tabDatos, { key: 'End' });
    expect(tabDatos).toHaveAttribute('aria-selected', 'true');
    expect(document.activeElement).toBe(tabDatos);
  });

  test('muestra las fases y horas por cancha de un torneo nuevo (bloques separados por cancha)', () => {
    let codigoCreado = null;
    let diasCap = [];

    function TorneoNuevoHarness() {
      const { reservarEvento, dias } = useReservas();
      const [abierto, setAbierto] = useState(true);
      const yaRef = useRef(false);
      diasCap = dias;

      useEffect(() => {
        if (yaRef.current) return;
        yaRef.current = true;
        const f1 = dias[3];
        const f2 = dias[5];
        const jornadas = {
          1: {
            fecha: f1,
            horasPorCancha: {
              'padel-1': ['16:00', '18:00'],
              'padel-2': ['19:00'],
            },
          },
          2: {
            fecha: f2,
            horasPorCancha: {
              'padel-1': ['10:00', '11:00'],
            },
          },
        };
        const res = reservarEvento({
          subtipo: 'torneo',
          fecha: f1,
          canchaIds: ['padel-1', 'padel-2'],
          horas: ['16:00', '18:00', '19:00'],
          bloques: [
            {
              ronda: 1,
              nombreRonda: 'Semifinal',
              fecha: f1,
              canchaIds: ['padel-1'],
              horas: ['16:00', '18:00'],
            },
            {
              ronda: 1,
              nombreRonda: 'Semifinal',
              fecha: f1,
              canchaIds: ['padel-2'],
              horas: ['19:00'],
            },
            {
              ronda: 2,
              nombreRonda: 'Final',
              fecha: f2,
              canchaIds: ['padel-1'],
              horas: ['10:00', '11:00'],
            },
          ],
          equipos: 4,
          canchasNecesarias: 2,
          torneo: armarTorneo({
            deporte: 'padel',
            equipos: 4,
            duracionPartido: 20,
            emparejamiento: 'aleatorio',
            orden: [1, 2, 3, 4],
            canchaIds: ['padel-1', 'padel-2'],
            jornadas,
          }),
          nombre: 'Mateo Silva',
          telefono: '3107654321',
        });
        codigoCreado = res.codigo;
      }, [dias, reservarEvento]);

      return <MisReservas abierto={abierto} onCerrar={() => setAbierto(false)} />;
    }

    render(
      <ReservasProvider>
        <TorneoNuevoHarness />
      </ReservasProvider>
    );

    expect(codigoCreado).toBeTruthy();
    fireEvent.change(screen.getByPlaceholderText('SPF-XXXXXX'), {
      target: { value: codigoCreado },
    });
    fireEvent.click(screen.getByRole('button', { name: /buscar/i }));

    expect(screen.getByText(codigoCreado)).toBeInTheDocument();
    expect(screen.getByText('Torneo')).toBeInTheDocument();
    expect(screen.getAllByText(/^Semifinal:$/i)).toHaveLength(1);
    expect(screen.getAllByText(/^Final:$/i)).toHaveLength(1);
    expect(
      screen.getByText(
        new RegExp(
          `${fechaCompleta(diasCap[3])}.*Pádel 1: 16:00, 18:00 · Pádel 2: 19:00`
        )
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        new RegExp(`${fechaCompleta(diasCap[5])}.*Pádel 1: 10:00 a 12:00`)
      )
    ).toBeInTheDocument();
  });

  test('muestra las fases de un torneo legado (1 bloque por fase con 2 canchas)', () => {
    let codigoCreado = null;
    let diasCap = [];

    function TorneoLegadoHarness() {
      const { reservarEvento, dias } = useReservas();
      const [abierto, setAbierto] = useState(true);
      const yaRef = useRef(false);
      diasCap = dias;

      useEffect(() => {
        if (yaRef.current) return;
        yaRef.current = true;
        const f1 = dias[4];
        const f2 = dias[6];
        const jornadas = {
          1: { fecha: f1, horas: ['14:00', '15:00'] },
          2: { fecha: f2, horas: ['10:00', '11:00'] },
        };
        const res = reservarEvento({
          subtipo: 'torneo',
          fecha: f1,
          canchaIds: ['padel-2', 'padel-3'],
          horas: ['14:00', '15:00'],
          bloques: [
            {
              ronda: 1,
              nombreRonda: 'Semifinal',
              fecha: f1,
              canchaIds: ['padel-2', 'padel-3'],
              horas: ['14:00', '15:00'],
            },
            {
              ronda: 2,
              nombreRonda: 'Final',
              fecha: f2,
              canchaIds: ['padel-2'],
              horas: ['10:00', '11:00'],
            },
          ],
          equipos: 4,
          canchasNecesarias: 2,
          torneo: armarTorneo({
            deporte: 'padel',
            equipos: 4,
            duracionPartido: 20,
            emparejamiento: 'aleatorio',
            orden: [1, 2, 3, 4],
            canchaIds: ['padel-2', 'padel-3'],
            jornadas,
          }),
          nombre: 'Lucía Paredes',
          telefono: '3112223344',
        });
        codigoCreado = res.codigo;
      }, [dias, reservarEvento]);

      return <MisReservas abierto={abierto} onCerrar={() => setAbierto(false)} />;
    }

    render(
      <ReservasProvider>
        <TorneoLegadoHarness />
      </ReservasProvider>
    );

    expect(codigoCreado).toBeTruthy();
    fireEvent.change(screen.getByPlaceholderText('SPF-XXXXXX'), {
      target: { value: codigoCreado },
    });
    fireEvent.click(screen.getByRole('button', { name: /buscar/i }));

    expect(screen.getByText(codigoCreado)).toBeInTheDocument();
    expect(screen.getAllByText(/^Semifinal:$/i)).toHaveLength(1);
    expect(screen.getAllByText(/^Final:$/i)).toHaveLength(1);
    expect(
      screen.getByText(
        new RegExp(`${fechaCompleta(diasCap[4])}.*14:00 a 16:00 \\(2 canchas\\)`)
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        new RegExp(`${fechaCompleta(diasCap[6])}.*10:00 a 12:00 \\(1 cancha\\)`)
      )
    ).toBeInTheDocument();
  });

  test('muestra el aviso de solo letras y espacios en el nombre y lo oculta en la siguiente edición válida', () => {
    render(
      <ReservasProvider>
        <ComponentePrueba />
      </ReservasProvider>
    );

    fireEvent.click(screen.getByRole('tab', { name: /por nombre y teléfono/i }));

    const inputNombre = screen.getByLabelText(/Nombre completo/i);
    expect(screen.queryByText('Solo letras y espacios')).not.toBeInTheDocument();

    fireEvent.change(inputNombre, { target: { value: 'Ana 123' } });
    expect(inputNombre).toHaveValue('Ana ');
    const aviso = screen.getByText('Solo letras y espacios');
    expect(aviso).toBeInTheDocument();
    expect(aviso).toHaveAttribute('aria-live', 'polite');

    fireEvent.change(inputNombre, { target: { value: 'Ana  Gómez' } });
    expect(inputNombre).toHaveValue('Ana Gómez');
    expect(screen.queryByText('Solo letras y espacios')).not.toBeInTheDocument();
  });
});

describe('MisReservas — foco y errores (#89)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-11-09T07:00:00'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function ConDosReservas() {
    const { reservar, disponibilidad, dias, canchas } = useReservas();
    const yaRef = useRef(false);

    useEffect(() => {
      if (yaRef.current) return;
      yaRef.current = true;
      const canchaId = canchas[0].id;
      const libres = disponibilidad(canchaId, dias[2]).filter((h) => h.disponible);
      libres.slice(0, 2).forEach(({ hora }) => {
        reservar({
          canchaId,
          fecha: dias[2],
          horas: [hora],
          nombre: 'Carlos Mendoza',
          telefono: '3101234567',
        });
      });
    }, [reservar, disponibilidad, dias, canchas]);

    return <MisReservas abierto onCerrar={() => {}} />;
  }

  function abrirDialogo() {
    return render(
      <ReservasProvider>
        <ConDosReservas />
      </ReservasProvider>
    );
  }

  function pulsar(boton) {
    boton.focus();
    fireEvent.click(boton);
  }

  function buscarPorDatos(nombre, telefono) {
    fireEvent.change(screen.getByLabelText('Nombre completo'), {
      target: { value: nombre },
    });
    fireEvent.change(screen.getByLabelText('Teléfono'), {
      target: { value: telefono },
    });
    pulsar(screen.getByRole('button', { name: 'Buscar reservas' }));
  }

  function buscarMisDosReservas() {
    fireEvent.click(screen.getByRole('tab', { name: /por nombre y teléfono/i }));
    buscarPorDatos('Carlos Mendoza', '3101234567');
    expect(botonesCancelar()).toHaveLength(2);
  }

  const botonesCancelar = () =>
    screen.getAllByRole('button', { name: 'Cancelar reserva' });
  const pregunta = () => screen.getByText('¿Seguro? Esta acción libera el horario.');
  const exito = () =>
    screen.getByText(/cancelada exitosamente/i).closest('[role="status"]');

  function esperarSinError(campo) {
    expect(campo).not.toHaveAttribute('aria-invalid');
    expect(campo).not.toHaveAttribute('aria-describedby');
  }

  function esperarError(campo, id, mensaje) {
    expect(campo).toHaveAttribute('aria-invalid', 'true');
    expect(campo.getAttribute('aria-describedby').split(' ')).toContain(id);
    expect(document.getElementById(id)).toHaveTextContent(mensaje);
    campo
      .getAttribute('aria-describedby')
      .split(' ')
      .forEach((ref) => expect(document.getElementById(ref)).not.toBeNull());
  }

  test('el código vacío queda asociado a su error, recibe el foco y se limpia al corregirlo', () => {
    abrirDialogo();
    const codigo = screen.getByLabelText('Código de reserva');
    esperarSinError(codigo);

    pulsar(screen.getByRole('button', { name: 'Buscar' }));

    esperarError(codigo, 'mis-reservas-codigo-error', 'escribe el código de tu reserva');
    expect(codigo).toHaveFocus();

    fireEvent.change(codigo, { target: { value: 'S' } });
    esperarSinError(codigo);
  });

  test('el foco va al primer campo con error y cada campo apunta a su mensaje', () => {
    abrirDialogo();
    fireEvent.click(screen.getByRole('tab', { name: /por nombre y teléfono/i }));
    const nombre = screen.getByLabelText('Nombre completo');
    const telefono = screen.getByLabelText('Teléfono');
    esperarSinError(nombre);
    esperarSinError(telefono);

    pulsar(screen.getByRole('button', { name: 'Buscar reservas' }));

    expect(nombre).toHaveFocus();
    esperarError(nombre, 'mis-reservas-nombre-error', 'escribe tu nombre');
    esperarError(telefono, 'mis-reservas-telefono-error', 'escribe tu número');

    fireEvent.change(nombre, { target: { value: 'Carlos' } });
    esperarSinError(nombre);
    fireEvent.change(telefono, { target: { value: '123' } });
    esperarSinError(telefono);

    pulsar(screen.getByRole('button', { name: 'Buscar reservas' }));

    expect(telefono).toHaveFocus();
    esperarSinError(nombre);
    esperarError(telefono, 'mis-reservas-telefono-error', 'Debe empezar por 3');
  });

  test('el nombre describe también su aviso, solo o junto al error', () => {
    abrirDialogo();
    fireEvent.click(screen.getByRole('tab', { name: /por nombre y teléfono/i }));
    const nombre = screen.getByLabelText('Nombre completo');

    fireEvent.change(nombre, { target: { value: '123' } });
    expect(nombre).toHaveAttribute('aria-describedby', 'mis-reservas-nombre-aviso');
    expect(nombre).not.toHaveAttribute('aria-invalid');
    expect(document.getElementById('mis-reservas-nombre-aviso')).toHaveTextContent(
      'Solo letras y espacios'
    );

    pulsar(screen.getByRole('button', { name: 'Buscar reservas' }));

    expect(nombre).toHaveAttribute(
      'aria-describedby',
      'mis-reservas-nombre-aviso mis-reservas-nombre-error'
    );
    esperarError(nombre, 'mis-reservas-nombre-error', 'escribe tu nombre');
  });

  test('la región de resultados existe vacía desde el inicio y recibe el aviso sin resultados', () => {
    abrirDialogo();
    const region = screen
      .getByRole('dialog')
      .querySelector('.mis-reservas__resultados');
    expect(region).toHaveAttribute('aria-live', 'polite');
    expect(region).toBeEmptyDOMElement();

    fireEvent.change(screen.getByLabelText('Código de reserva'), {
      target: { value: 'SPF-000000' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Buscar' }));

    expect(region).toContainElement(
      screen.getByText('No encontramos reservas con esos datos.')
    );
  });

  test('"Cancelar reserva" enfoca la pregunta y "No" devuelve el foco al botón de esa tarjeta', () => {
    abrirDialogo();
    buscarMisDosReservas();

    [1, 0].forEach((indice) => {
      pulsar(botonesCancelar()[indice]);
      expect(pregunta()).toHaveFocus();
      expect(
        screen.getByRole('group', { name: 'Confirmar cancelación' })
      ).toContainElement(pregunta());

      pulsar(screen.getByRole('button', { name: 'No' }));
      expect(botonesCancelar()[indice]).toHaveFocus();
    });

    // Otro render no le quita el foco al control que lo tenga
    const verQr = screen.getAllByRole('button', { name: 'Ver QR' })[1];
    pulsar(verQr);
    expect(verQr).toHaveFocus();
  });

  test('al pasar la confirmación de una tarjeta a otra el foco va a la nueva pregunta', () => {
    abrirDialogo();
    buscarMisDosReservas();

    pulsar(botonesCancelar()[0]);
    pulsar(botonesCancelar()[0]); // el de la otra tarjeta

    expect(pregunta()).toHaveFocus();
  });

  test('cada cancelación con éxito lleva el foco al mensaje, también la segunda', () => {
    abrirDialogo();
    buscarMisDosReservas();

    pulsar(botonesCancelar()[0]);
    pulsar(screen.getByRole('button', { name: 'Sí, cancelar' }));
    expect(exito()).toHaveFocus();

    pulsar(botonesCancelar()[0]);
    pulsar(screen.getByRole('button', { name: 'Sí, cancelar' }));
    expect(exito()).toHaveFocus();
    // Sin reservas que mostrar, el éxito no va acompañado del aviso sin resultados
    expect(
      screen.queryByText('No encontramos reservas con esos datos.')
    ).not.toBeInTheDocument();
  });

  test('si la cancelación falla el foco se queda en "Sí, cancelar" y el error se anuncia', () => {
    abrirDialogo();
    buscarMisDosReservas();
    pulsar(botonesCancelar()[0]);

    // El plazo vence con la confirmación abierta
    vi.setSystemTime(new Date('2026-11-30T07:00:00'));
    const confirmarCancelacion = screen.getByRole('button', { name: 'Sí, cancelar' });
    pulsar(confirmarCancelacion);

    expect(screen.getByRole('alert').textContent).toBe(
      MENSAJES_CANCELACION.fueraDePlazo
    );
    expect(confirmarCancelacion).toHaveFocus();
  });
});
