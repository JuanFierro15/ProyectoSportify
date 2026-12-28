import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  QrCode,
  Search,
  Ticket,
  X,
} from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { gsap } from 'gsap';
import { useReservas } from '../../context/ReservasContext';
import { fechaCompleta } from '../../lib/fechas';
import { finDeFranja, formatoPrecio } from '../../lib/precios';
import { textoQr } from '../../lib/codigoReserva';
import {
  AVISO_NOMBRE,
  descartaCaracteresNombre,
  errorTelefono,
  limpiarNombre,
  limpiarTelefono,
} from '../../lib/validacion';
import {
  buscarReservaPorCodigo,
  buscarReservasDePersona,
  horasDeReserva,
  verificarCancelable,
} from '../../lib/cancelacion';
import {
  extraerJornadasDeReserva,
  formatearHorasDeJornada,
} from '../reservas/torneo/formatoJornadas';
import './MisReservas.css';

function obtenerTipoEtiqueta(r) {
  if (r.tipo === 'evento') {
    if (r.subtipo === 'torneo') return 'Torneo';
    if (r.subtipo === 'cumpleanos') return 'Cumpleaños';
    return r.tipoEtiqueta || 'Evento';
  }
  return 'Cancha';
}

function obtenerNombresCanchas(r, todasLasCanchas) {
  if (Array.isArray(r.canchaNombres) && r.canchaNombres.length > 0) {
    return r.canchaNombres.join(' · ');
  }
  if (r.canchaNombre) {
    return r.canchaNombre;
  }
  if (Array.isArray(r.canchaIds)) {
    return r.canchaIds
      .map((id) => {
        const c = todasLasCanchas.find((x) => x.id === id);
        return c ? c.nombre : id;
      })
      .join(' · ');
  }
  if (r.canchaId) {
    const c = todasLasCanchas.find((x) => x.id === r.canchaId);
    return c ? c.nombre : r.canchaId;
  }
  return 'Cancha asignada';
}

const PESTANAS = [
  {
    id: 'codigo',
    label: 'Por código',
    tabId: 'mis-reservas-tab-codigo',
    panelId: 'mis-reservas-panel-codigo',
  },
  {
    id: 'datos',
    label: 'Por nombre y teléfono',
    tabId: 'mis-reservas-tab-datos',
    panelId: 'mis-reservas-panel-datos',
  },
];

/**
 * Diálogo modal accesible para consultar y cancelar reservas.
 * Permite buscar por código de reserva o por nombre y teléfono.
 */
function MisReservas({ abierto, onCerrar, botonDisparadorRef }) {
  const dialogRef = useRef(null);
  const primerInputRef = useRef(null);
  const tabsRef = useRef([]);
  const telefonoRef = useRef(null);
  const preguntaRef = useRef(null);
  const exitoRef = useRef(null);
  const volverACancelarRef = useRef(null);
  const abiertoPrevioRef = useRef(abierto);
  const { reservas, canchas, cancelar } = useReservas();

  const [pestana, setPestana] = useState('codigo'); // 'codigo' | 'datos'
  const [codigoInput, setCodigoInput] = useState('');
  const [errCodigo, setErrCodigo] = useState('');

  const [nombreInput, setNombreInput] = useState('');
  const [avisoNombre, setAvisoNombre] = useState('');
  const [telefonoInput, setTelefonoInput] = useState('');
  const [errNombre, setErrNombre] = useState('');
  const [errTelefono, setErrTelefono] = useState('');

  const [resultados, setResultados] = useState(null);
  const [qrVisibleId, setQrVisibleId] = useState(null);
  const [cancelandoId, setCancelandoId] = useState(null);
  const [mensajeExito, setMensajeExito] = useState(null);
  const [errorCancelacion, setErrorCancelacion] = useState(null);

  const limpiarResultadosYErrores = useCallback(() => {
    setErrCodigo('');
    setErrNombre('');
    setAvisoNombre('');
    setErrTelefono('');
    setResultados(null);
    setQrVisibleId(null);
    setCancelandoId(null);
    setMensajeExito(null);
    setErrorCancelacion(null);
  }, []);

  const reiniciarEstado = useCallback(() => {
    setPestana('codigo');
    setCodigoInput('');
    setNombreInput('');
    setTelefonoInput('');
    limpiarResultadosYErrores();
  }, [limpiarResultadosYErrores]);

  // Apertura del diálogo nativo y foco inicial
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (abierto && !dlg.open) {
      if (typeof dlg.showModal === 'function') {
        dlg.showModal();
      } else {
        dlg.setAttribute('open', '');
      }
      primerInputRef.current?.focus();
    }
  }, [abierto]);

  // Bloqueo del scroll del documento mientras el modal está abierto
  useEffect(() => {
    if (!abierto) return undefined;
    const html = document.documentElement;
    const anchoBarra = window.innerWidth - html.clientWidth;
    const overflowPrevio = html.style.overflow;
    const paddingPrevio = html.style.paddingRight;
    html.style.overflow = 'hidden';
    if (anchoBarra > 0) {
      html.style.paddingRight = `${anchoBarra}px`;
    }
    return () => {
      html.style.overflow = overflowPrevio;
      html.style.paddingRight = paddingPrevio;
    };
  }, [abierto]);

  // Retorno del foco al botón del navbar solo en la transición abierto -> cerrado
  // y reinicio del estado de búsqueda
  useEffect(() => {
    if (abiertoPrevioRef.current && !abierto) {
      reiniciarEstado();
      if (botonDisparadorRef?.current) {
        botonDisparadorRef.current.focus();
      }
    }
    abiertoPrevioRef.current = abierto;
  }, [abierto, botonDisparadorRef, reiniciarEstado]);

  // Animación de entrada GSAP respetando prefers-reduced-motion
  useEffect(() => {
    if (!abierto) return undefined;
    const prefiereReducido =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefiereReducido) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.mis-reservas__contenido',
        { opacity: 0, y: 16, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.25, ease: 'power2.out' }
      );
    }, dialogRef);

    return () => ctx.revert();
  }, [abierto]);

  // Al pedir la confirmación el foco va a la pregunta, y al cancelar con éxito,
  // al mensaje: el botón que lo tenía se desmonta.
  useEffect(() => {
    if (cancelandoId !== null) {
      preguntaRef.current?.focus();
    }
  }, [cancelandoId]);

  useEffect(() => {
    if (mensajeExito) {
      exitoRef.current?.focus();
    }
  }, [mensajeExito]);

  const cambiarPestana = (nuevaPestana) => {
    setPestana(nuevaPestana);
    limpiarResultadosYErrores();
  };

  const activarPestana = (nuevaPestana, enfocar = false) => {
    cambiarPestana(nuevaPestana);
    if (enfocar) {
      const idx = PESTANAS.findIndex((p) => p.id === nuevaPestana);
      if (idx !== -1) {
        tabsRef.current[idx]?.focus();
      }
    }
  };

  const manejarTecladoPestana = (e, idxActual) => {
    const total = PESTANAS.length;
    if (total === 0) return;
    let nuevoIdx = -1;
    if (e.key === 'ArrowRight') {
      nuevoIdx = (idxActual + 1) % total;
    } else if (e.key === 'ArrowLeft') {
      nuevoIdx = (idxActual - 1 + total) % total;
    } else if (e.key === 'Home') {
      nuevoIdx = 0;
    } else if (e.key === 'End') {
      nuevoIdx = total - 1;
    }
    if (nuevoIdx !== -1) {
      e.preventDefault();
      activarPestana(PESTANAS[nuevoIdx].id, true);
    }
  };

  const manejarCerrar = () => {
    reiniciarEstado();
    onCerrar();
  };

  const manejarBuscarCodigo = (e) => {
    e.preventDefault();
    setMensajeExito(null);
    setErrorCancelacion(null);
    setCancelandoId(null);
    const limpio = codigoInput.trim();
    if (!limpio) {
      setErrCodigo('Por favor, escribe el código de tu reserva.');
      setResultados(null);
      primerInputRef.current?.focus();
      return;
    }
    setErrCodigo('');
    const res = buscarReservaPorCodigo(reservas, limpio);
    setResultados(res ? [res] : []);
  };

  const manejarBuscarDatos = (e) => {
    e.preventDefault();
    setMensajeExito(null);
    setErrorCancelacion(null);
    setCancelandoId(null);
    let hayError = false;

    if (!nombreInput.trim()) {
      setErrNombre('Por favor, escribe tu nombre.');
      hayError = true;
    } else {
      setErrNombre('');
    }

    const errTel = errorTelefono(telefonoInput);
    if (!telefonoInput.trim()) {
      setErrTelefono('Por favor, escribe tu número de teléfono.');
      hayError = true;
    } else if (errTel) {
      setErrTelefono(errTel);
      hayError = true;
    } else {
      setErrTelefono('');
    }

    if (hayError) {
      setResultados(null);
      const primerCampoConError = nombreInput.trim() ? telefonoRef : primerInputRef;
      primerCampoConError.current?.focus();
      return;
    }

    const encontradas = buscarReservasDePersona({
      reservas,
      nombre: nombreInput,
      telefono: telefonoInput,
      ahora: new Date(),
    });
    setResultados(encontradas);
  };

  const ejecutarCancelacion = (reservaId) => {
    const res = cancelar(reservaId);
    if (res.ok) {
      setMensajeExito('Tu reserva ha sido cancelada exitosamente.');
      setErrorCancelacion(null);
      setCancelandoId(null);
      setResultados((prev) => (prev ? prev.filter((r) => r.id !== reservaId) : []));
    } else {
      setErrorCancelacion(res.error || 'No se pudo cancelar la reserva.');
    }
  };

  if (!abierto) return null;

  const descripcionNombre = [
    avisoNombre && 'mis-reservas-nombre-aviso',
    errNombre && 'mis-reservas-nombre-error',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <dialog
      ref={dialogRef}
      className="mis-reservas"
      aria-labelledby="mis-reservas-titulo"
      onClose={manejarCerrar}
      onClick={(e) => {
        if (!e.target.closest('.mis-reservas__contenido')) {
          manejarCerrar();
        }
      }}
    >
      <div className="mis-reservas__contenido">
        <button
          type="button"
          className="mis-reservas__cerrar"
          aria-label="Cerrar"
          onClick={manejarCerrar}
        >
          <X size={20} aria-hidden="true" />
        </button>

        <div className="mis-reservas__cabecera">
          <Ticket size={24} className="mis-reservas__icono-titulo" aria-hidden="true" />
          <h2 id="mis-reservas-titulo" className="mis-reservas__titulo">
            Mis reservas
          </h2>
        </div>

        <div className="mis-reservas__pestanas" role="tablist" aria-label="Método de búsqueda">
          {PESTANAS.map((p, idx) => {
            const esActiva = pestana === p.id;
            return (
              <button
                key={p.id}
                ref={(el) => {
                  tabsRef.current[idx] = el;
                }}
                id={p.tabId}
                type="button"
                role="tab"
                aria-selected={esActiva}
                aria-controls={esActiva ? p.panelId : undefined}
                tabIndex={esActiva ? 0 : -1}
                className={`mis-reservas__pestana ${
                  esActiva ? 'mis-reservas__pestana--activa' : ''
                }`}
                onClick={() => activarPestana(p.id)}
                onKeyDown={(e) => manejarTecladoPestana(e, idx)}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        {pestana === 'codigo' ? (
          <div
            id="mis-reservas-panel-codigo"
            role="tabpanel"
            aria-labelledby="mis-reservas-tab-codigo"
          >
            <form onSubmit={manejarBuscarCodigo} className="mis-reservas__form" noValidate>
              <div className="mis-reservas__campo">
                <label htmlFor="mis-reservas-codigo" className="mis-reservas__etiqueta">
                  Código de reserva
                </label>
                <div className="mis-reservas__input-con-boton">
                  <input
                    ref={primerInputRef}
                    id="mis-reservas-codigo"
                    type="text"
                    className={`mis-reservas__input ${errCodigo ? 'is-invalid-input' : ''}`}
                    placeholder="SPF-XXXXXX"
                    value={codigoInput}
                    onChange={(e) => {
                      setCodigoInput(e.target.value);
                      if (errCodigo) setErrCodigo('');
                    }}
                    autoCapitalize="characters"
                    aria-invalid={errCodigo ? true : undefined}
                    aria-describedby={errCodigo ? 'mis-reservas-codigo-error' : undefined}
                  />
                  <button type="submit" className="button mis-reservas__btn-buscar">
                    <Search size={16} aria-hidden="true" />
                    <span>Buscar</span>
                  </button>
                </div>
                {errCodigo && (
                  <span id="mis-reservas-codigo-error" className="form-error is-visible">
                    {errCodigo}
                  </span>
                )}
              </div>
            </form>
          </div>
        ) : (
          <div
            id="mis-reservas-panel-datos"
            role="tabpanel"
            aria-labelledby="mis-reservas-tab-datos"
          >
            <form onSubmit={manejarBuscarDatos} className="mis-reservas__form" noValidate>
              <div className="mis-reservas__campo">
                <label htmlFor="mis-reservas-nombre" className="mis-reservas__etiqueta">
                  Nombre completo
                </label>
                <input
                  ref={primerInputRef}
                  id="mis-reservas-nombre"
                  type="text"
                  className={`mis-reservas__input ${errNombre ? 'is-invalid-input' : ''}`}
                  placeholder="Como registraste la reserva"
                  value={nombreInput}
                  onChange={(e) => {
                    const valor = e.target.value;
                    setNombreInput(limpiarNombre(valor));
                    setAvisoNombre(descartaCaracteresNombre(valor) ? AVISO_NOMBRE : '');
                    if (errNombre) setErrNombre('');
                  }}
                  aria-invalid={errNombre ? true : undefined}
                  aria-describedby={descripcionNombre || undefined}
                />
                <span id="mis-reservas-nombre-aviso" className="help-text" aria-live="polite">
                  {avisoNombre}
                </span>
                {errNombre && (
                  <span id="mis-reservas-nombre-error" className="form-error is-visible">
                    {errNombre}
                  </span>
                )}
              </div>

              <div className="mis-reservas__campo">
                <label htmlFor="mis-reservas-telefono" className="mis-reservas__etiqueta">
                  Teléfono
                </label>
                <input
                  ref={telefonoRef}
                  id="mis-reservas-telefono"
                  type="tel"
                  className={`mis-reservas__input ${errTelefono ? 'is-invalid-input' : ''}`}
                  placeholder="300 123 4567"
                  value={telefonoInput}
                  onChange={(e) => {
                    setTelefonoInput(limpiarTelefono(e.target.value));
                    if (errTelefono) setErrTelefono('');
                  }}
                  aria-invalid={errTelefono ? true : undefined}
                  aria-describedby={errTelefono ? 'mis-reservas-telefono-error' : undefined}
                />
                {errTelefono && (
                  <span id="mis-reservas-telefono-error" className="form-error is-visible">
                    {errTelefono}
                  </span>
                )}
              </div>

              <button type="submit" className="button expanded mis-reservas__btn-buscar-datos">
                <Search size={16} aria-hidden="true" />
                <span>Buscar reservas</span>
              </button>
            </form>
          </div>
        )}

        {mensajeExito && (
          <div
            ref={exitoRef}
            tabIndex={-1}
            className="callout success mis-reservas__alerta"
            role="status"
          >
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>{mensajeExito}</span>
          </div>
        )}

        {errorCancelacion && (
          <div className="callout alert mis-reservas__alerta" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{errorCancelacion}</span>
          </div>
        )}

        <div className="mis-reservas__resultados" aria-live="polite">
          {resultados === null ? null : resultados.length === 0 ? (
            !mensajeExito && (
              <p className="mis-reservas__vacio">No encontramos reservas con esos datos.</p>
            )
          ) : (
            <ul className="mis-reservas__lista">
              {resultados.map((r) => {
                const jornadasTorneo =
                  r.subtipo === 'torneo' ? extraerJornadasDeReserva(r) : [];
                const tieneFasesTorneo = jornadasTorneo.length > 0;
                const horas = horasDeReserva(r);
                const horario = tieneFasesTorneo
                  ? (() => {
                      const bloquesR = Array.isArray(r.bloques) ? r.bloques : [];
                      const fasesUnicas = new Set(bloquesR.map((b) => b.ronda)).size;
                      const totalJ =
                        fasesUnicas > 1
                          ? fasesUnicas
                          : bloquesR.length > 1
                          ? bloquesR.length
                          : jornadasTorneo.length;
                      return totalJ > 1
                        ? `${totalJ} jornadas`
                        : formatearHorasDeJornada(jornadasTorneo[0], canchas);
                    })()
                  : horas.length > 0
                  ? `${horas[0]} a ${finDeFranja(horas[horas.length - 1])}`
                  : 'Horario';
                const tipo = obtenerTipoEtiqueta(r);
                const canchasTexto = obtenerNombresCanchas(r, canchas);
                const verif = verificarCancelable(r, new Date());
                const qrVisible = qrVisibleId === r.id;

                const qrData = textoQr({
                  codigo: r.codigo,
                  tipo,
                  fecha: fechaCompleta(r.fecha),
                  horario,
                  canchas: [canchasTexto],
                  nombre: r.nombre || '',
                  telefono: r.telefono || '',
                  total: r.total || 0,
                  torneo: r.torneo,
                });

                return (
                  <li key={r.id || r.codigo} className="mis-reservas__tarjeta">
                    <div className="mis-reservas__tarjeta-cabecera">
                      <div>
                        <span className="mis-reservas__tarjeta-tipo">{tipo}</span>
                        <strong className="mis-reservas__tarjeta-codigo">{r.codigo}</strong>
                      </div>
                      <span className="mis-reservas__tarjeta-precio">
                        {formatoPrecio.format(r.total || 0)}
                      </span>
                    </div>

                    <div className="mis-reservas__tarjeta-detalles">
                      <p className="mis-reservas__tarjeta-canchas">{canchasTexto}</p>
                      {tieneFasesTorneo ? (
                        <ul className="mis-reservas__torneo-fases">
                          {jornadasTorneo.map((j, idx) => (
                            <li
                              key={j.ronda || idx}
                              className="mis-reservas__torneo-fase"
                            >
                              <strong>{j.nombreRonda}:</strong>{' '}
                              {j.fecha
                                ? fechaCompleta(j.fecha)
                                : fechaCompleta(r.fecha)}{' '}
                              · {formatearHorasDeJornada(j, canchas)}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mis-reservas__tarjeta-fecha">
                          {fechaCompleta(r.fecha)} · {horario}
                        </p>
                      )}
                    </div>

                    {qrVisible && (
                      <div className="mis-reservas__qr-caja">
                        <QRCodeCanvas
                          value={qrData}
                          size={160}
                          level="M"
                          marginSize={2}
                          bgColor="#ffffff"
                          fgColor="#141414"
                          title={`Código QR de la reserva ${r.codigo}`}
                        />
                        <p className="mis-reservas__qr-aviso">
                          Muestra este código al llegar a las canchas.
                        </p>
                      </div>
                    )}

                    {cancelandoId === r.id ? (
                      <div
                        className="mis-reservas__confirmar callout warning"
                        role="group"
                        aria-label="Confirmar cancelación"
                      >
                        <p
                          ref={preguntaRef}
                          tabIndex={-1}
                          className="mis-reservas__confirmar-texto"
                        >
                          ¿Seguro? Esta acción libera el horario.
                        </p>
                        <div className="mis-reservas__confirmar-acciones">
                          <button
                            type="button"
                            className="button alert small"
                            onClick={() => ejecutarCancelacion(r.id)}
                          >
                            Sí, cancelar
                          </button>
                          <button
                            type="button"
                            className="button secondary hollow small"
                            onClick={() => {
                              volverACancelarRef.current = r.id;
                              setCancelandoId(null);
                            }}
                          >
                            No
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="mis-reservas__acciones">
                        <button
                          type="button"
                          className="button hollow small mis-reservas__btn-qr"
                          onClick={() => setQrVisibleId(qrVisible ? null : r.id)}
                        >
                          <QrCode size={15} aria-hidden="true" />
                          <span>{qrVisible ? 'Ocultar QR' : 'Ver QR'}</span>
                        </button>

                        {verif.ok ? (
                          <button
                            ref={(el) => {
                              // Con "No" este botón se monta de nuevo y
                              // recupera el foco.
                              if (volverACancelarRef.current === r.id) {
                                volverACancelarRef.current = null;
                                el?.focus();
                              }
                            }}
                            type="button"
                            className="button alert hollow small mis-reservas__btn-cancelar"
                            onClick={() => {
                              setCancelandoId(r.id);
                              setErrorCancelacion(null);
                              // Sin esto, una segunda cancelación dejaría el
                              // mismo mensaje y no lo enfocaría ni anunciaría.
                              setMensajeExito(null);
                            }}
                          >
                            Cancelar reserva
                          </button>
                        ) : (
                          <p className="mis-reservas__no-cancelable">{verif.error}</p>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </dialog>
  );
}

export default MisReservas;
