import React, { useContext, useMemo } from 'react';
import ReservasContext from '../../context/ReservasContext';
import { finDeFranja, formatoPrecio } from '../../lib/precios';
import { fechaCorta } from './torneo/Bracket';
import {
  formatearHorasDeJornada,
  tieneHorasPorCancha,
} from './torneo/formatoJornadas';
import './VoucherReserva.css';

/**
 * VoucherReserva — comprobante con forma de tiquete (en VistaCanchas):
 * arriba título, pastilla con tipo de reserva y metadatos (cancha, fecha, horario,
 * invitados o fases del torneo). Perforación en el medio con semicírculos de corte.
 * Abajo desglose de horas, descuento y packs de agua en color de acento,
 * total en 32px y negrilla, botón Confirmar con fondo del acento y Limpiar con borde.
 *
 * Props: tipoEtiqueta, fechaTexto, horas (bloque elegido), precio (resultado
 * de calcularPrecioEvento o calcularPrecioJornadas), puedeConfirmar, motivoBloqueo (por qué aún no se
 * puede confirmar), onConfirmar, onCancelar, torneo (opcional), invitados (opcional),
 * resumenRef (opcional: ref del comprobante, para BarraConfirmar).
 */
function VoucherReserva({
  tipoEtiqueta,
  fechaTexto,
  horas = [],
  precio,
  puedeConfirmar,
  motivoBloqueo,
  onConfirmar,
  onCancelar,
  torneo = null,
  invitados = null,
  canchas = [],
  resumenRef,
}) {
  const reservasCtx = useContext(ReservasContext);
  const canchasContexto = reservasCtx?.canchas;
  const n = horas.length;
  const lineas = precio?.lineas || [];
  const esModoTorneo = !!torneo;
  const tieneInvitados =
    invitados !== null &&
    String(invitados).trim() !== '' &&
    Number(invitados) > 0;
  const sinSeleccion = esModoTorneo
    ? lineas.length === 0
    : lineas.length === 0 || n === 0;

  const textoHorario =
    n > 0
      ? `${horas[0]} a ${finDeFranja(horas[n - 1])} · ${n} ${n === 1 ? 'hora' : 'horas'}`
      : 'Sin elegir';

  const jornadasConfiguradas = useMemo(() => {
    if (!torneo) return [];
    const canchasRef =
      Array.isArray(canchas) && canchas.length > 0
        ? canchas
        : Array.isArray(canchasContexto) && canchasContexto.length > 0
        ? canchasContexto
        : Array.isArray(precio?.lineas)
        ? precio.lineas
        : [];

    if (Array.isArray(torneo.fases) && torneo.fases.length > 0) {
      const jMap = torneo.jornadas || {};
      return torneo.fases
        .map((fase) => {
          const j = Array.isArray(jMap)
            ? jMap.find((x) => x.ronda === fase.ronda)
            : jMap[fase.ronda];
          const combinada = { ...fase, ...j };
          const tieneHorarios =
            tieneHorasPorCancha(combinada) ||
            (Array.isArray(combinada.horas) && combinada.horas.length > 0);
          if (!tieneHorarios) return null;
          const fechaStr = fechaCorta(combinada.fecha);
          const detalle = formatearHorasDeJornada(
            combinada,
            canchasRef,
            'cancha',
            'canchas'
          );
          return {
            ronda: fase.ronda,
            nombreRonda: fase.nombreRonda,
            texto: `${fase.nombreRonda}: ${fechaStr} · ${detalle}`,
          };
        })
        .filter(Boolean);
    }

    if (Array.isArray(torneo.jornadas) && torneo.jornadas.length > 0) {
      return torneo.jornadas
        .map((j) => {
          const tieneHorarios =
            tieneHorasPorCancha(j) ||
            (Array.isArray(j?.horas) && j.horas.length > 0);
          if (!tieneHorarios) return null;
          const fechaStr = fechaCorta(j.fecha);
          const detalle = formatearHorasDeJornada(
            j,
            canchasRef,
            'cancha',
            'canchas'
          );
          const nom = j.nombreRonda || `Fase ${j.ronda}`;
          return {
            ronda: j.ronda,
            nombreRonda: nom,
            texto: `${nom}: ${fechaStr} · ${detalle}`,
          };
        })
        .filter(Boolean);
    }

    return [];
  }, [torneo, canchas, canchasContexto, precio]);

  return (
    <aside ref={resumenRef} className="voucher-reserva" aria-label="Resumen de tu reserva">
      <div className="voucher-reserva__superior">
        <div className="voucher-reserva__cabecera">
          <h2 className="voucher-reserva__titulo">Tu reserva</h2>
          {tipoEtiqueta && (
            <span className="voucher-reserva__tipo">{tipoEtiqueta}</span>
          )}
        </div>

        <div className="voucher-reserva__meta">
          {jornadasConfiguradas.length > 0 ? (
            <div className="voucher-reserva__jornadas">
              {jornadasConfiguradas.map((j) => (
                <div
                  key={j.ronda}
                  className="voucher-reserva__fila voucher-reserva__fila--fase"
                >
                  <span className="voucher-reserva__fase-item">{j.texto}</span>
                </div>
              ))}
            </div>
          ) : (
            <>
              {lineas.length === 1 && !torneo && (
                <div className="voucher-reserva__fila">
                  <span className="voucher-reserva__etiqueta">Cancha</span>
                  <span className="voucher-reserva__valor">{lineas[0].nombre}</span>
                </div>
              )}
              {lineas.length > 1 && !torneo && (
                <div className="voucher-reserva__fila">
                  <span className="voucher-reserva__etiqueta">Canchas</span>
                  <span className="voucher-reserva__valor">
                    {lineas.map((l) => l.nombre).join(' · ')}
                  </span>
                </div>
              )}
              <div className="voucher-reserva__fila">
                <span className="voucher-reserva__etiqueta">Fecha</span>
                <span className="voucher-reserva__valor">{fechaTexto || 'Sin elegir'}</span>
              </div>
              <div className="voucher-reserva__fila">
                <span className="voucher-reserva__etiqueta">Horario</span>
                <span className="voucher-reserva__valor">{textoHorario}</span>
              </div>
              {tieneInvitados && (
                <div className="voucher-reserva__fila">
                  <span className="voucher-reserva__etiqueta">Invitados</span>
                  <span className="voucher-reserva__valor">{Number(invitados)}</span>
                </div>
              )}
            </>
          )}

          {torneo && (
            <>
              <div className="voucher-reserva__fila">
                <span className="voucher-reserva__etiqueta">Formato</span>
                <span className="voucher-reserva__valor">
                  {`${torneo.equipos} equipos (${torneo.partidos ? torneo.partidos.length : torneo.equipos - 1} partidos)`}
                </span>
              </div>
              <div className="voucher-reserva__fila">
                <span className="voucher-reserva__etiqueta">Duración est.</span>
                <span className="voucher-reserva__valor">
                  {`${torneo.minutosRequeridos} min (${torneo.duracionPartido}m + desempate + transición)`}
                </span>
              </div>
              <div className="voucher-reserva__fila">
                <span className="voucher-reserva__etiqueta">Desempate</span>
                <span className="voucher-reserva__valor">
                  {torneo.desempate?.etiqueta || torneo.desempate?.metodo || '5 min'}
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="voucher-reserva__perforacion" aria-hidden="true">
        <span className="voucher-reserva__muesca voucher-reserva__muesca--izq" />
        <span className="voucher-reserva__linea-puntos" />
        <span className="voucher-reserva__muesca voucher-reserva__muesca--der" />
      </div>

      <div className="voucher-reserva__inferior">
        <div className="voucher-reserva__cuerpo" aria-live="polite">
          {sinSeleccion ? (
            <p className="voucher-reserva__vacio">
              Elige cancha y horario para ver el total.
            </p>
          ) : (
            <>
              <div className="voucher-reserva__lineas">
                {lineas.map((l) => {
                  const horasLinea = l.nHoras != null ? l.nHoras : n;
                  return (
                    <div key={l.canchaId} className="voucher-reserva__linea">
                      <div className="voucher-reserva__linea-info">
                        {lineas.length > 1 && (
                          <span className="voucher-reserva__linea-nombre">{l.nombre}</span>
                        )}
                        <span className="voucher-reserva__linea-calculo">
                          {lineas.length === 1 && !torneo
                            ? `${horasLinea} ${horasLinea === 1 ? 'hora de' : 'horas de'} ${formatoPrecio.format(l.precioHoraFinal)}`
                            : `${horasLinea} h × ${formatoPrecio.format(l.precioHoraFinal)}`}
                          {l.descuentoHora > 0 && (
                            <span className="voucher-reserva__linea-descuento">
                              {`−${formatoPrecio.format(l.descuentoHora)} por hora`}
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="voucher-reserva__linea-precio">
                        {l.descuentoHora > 0 && (
                          <s className="voucher-reserva__linea-tachado">
                            {formatoPrecio.format(l.subtotal)}
                          </s>
                        )}
                        <span className="voucher-reserva__linea-total">
                          {formatoPrecio.format(l.total)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="voucher-reserva__separador" />

              <div className="voucher-reserva__desglose">
                {precio.packsAgua > 0 && (
                  <div className="voucher-reserva__fila voucher-reserva__fila--agua">
                    <span className="voucher-reserva__etiqueta">
                      {precio.packsAgua === 1 ? 'Pack de agua' : 'Packs de agua'}
                    </span>
                    <span className="voucher-reserva__valor">
                      {precio.packsAgua === 1 ? 'Gratis' : `${precio.packsAgua} gratis`}
                    </span>
                  </div>
                )}

                {precio.ahorro > 0 && (
                  <div className="voucher-reserva__fila voucher-reserva__fila--ahorro">
                    <span className="voucher-reserva__etiqueta">
                      {torneo
                        ? 'Descuento de torneo por hora'
                        : 'Descuento por horas seguidas'}
                    </span>
                    <span className="voucher-reserva__valor voucher-reserva__valor--ahorro">
                      {`− ${formatoPrecio.format(precio.ahorro)}`}
                    </span>
                  </div>
                )}

                <div className="voucher-reserva__fila voucher-reserva__fila--total">
                  <span className="voucher-reserva__etiqueta-total">Total</span>
                  <strong className="voucher-reserva__valor-total">
                    {formatoPrecio.format(precio.total)}
                  </strong>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="voucher-reserva__acciones">
          <button
            type="button"
            className="button success expanded"
            disabled={!puedeConfirmar}
            onClick={onConfirmar}
          >
            Confirmar reserva
          </button>

          {motivoBloqueo && (
            <p className="voucher-reserva__bloqueo">{motivoBloqueo}</p>
          )}

          <button
            type="button"
            className="button clear secondary expanded"
            onClick={onCancelar}
          >
            Limpiar selección
          </button>
        </div>
      </div>
    </aside>
  );
}

export default VoucherReserva;
