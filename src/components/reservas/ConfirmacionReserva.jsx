import React, { useContext, useEffect, useRef, useState } from 'react';
import { Check, CheckCircle2, Copy, Download, Gift } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import ReservasContext from '../../context/ReservasContext';
import Bracket, { fechaCorta } from './torneo/Bracket';
import {
  extraerJornadasDeReserva,
  formatearHorasDeJornada,
} from './torneo/formatoJornadas';
import { formatoPrecio } from '../../lib/precios';
import { formatoTelefono } from '../../lib/negocio';
import negocio from '../../data/negocio.json';
import './ConfirmacionReserva.css';

/**
 * ConfirmacionReserva — pantalla final de la reserva (en VistaCanchas): código de reserva grande, QR
 * (con los datos en texto, ver lib/codigoReserva) sobre fondo blanco con margen blanco alrededor
 * para mostrar al llegar, resumen, copia rápida del código, condiciones del negocio
 * y opciones de descargar el QR como imagen y finalizar con Listo.
 *
 * Props: codigo, textoQr, resumen ({ tipoEtiqueta, fechaTexto, horario,
 * canchas, total, packsAgua, torneo, invitados }), onListo, tituloRef (opcional:
 * ref del título para que quien la muestra le pueda llevar el foco).
 */
function ConfirmacionReserva({ codigo, textoQr, resumen = {}, onListo, tituloRef }) {
  const qrRef = useRef(null);
  const reservasCtx = useContext(ReservasContext);
  const canchas = reservasCtx?.canchas || [];

  const [copiadoEstado, setCopiadoEstado] = useState(null); // 'copiado' | 'error' | null
  const timeoutCopiarRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timeoutCopiarRef.current) {
        clearTimeout(timeoutCopiarRef.current);
      }
    };
  }, []);

  const copiarCodigo = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(codigo);
        setCopiadoEstado('copiado');
      } else {
        setCopiadoEstado('error');
      }
    } catch {
      setCopiadoEstado('error');
    }

    if (timeoutCopiarRef.current) {
      clearTimeout(timeoutCopiarRef.current);
    }
    timeoutCopiarRef.current = setTimeout(() => {
      setCopiadoEstado(null);
    }, 2000);
  };

  const {
    tipoEtiqueta,
    fechaTexto,
    horario,
    canchas: nombresCanchas = [],
    total = 0,
    packsAgua = 0,
    invitados = null,
    torneo = null,
  } = resumen;

  const descargarQr = () => {
    if (!qrRef.current) return;
    const canvas = qrRef.current.querySelector('canvas');
    if (!canvas) return;
    const enlace = document.createElement('a');
    enlace.href = canvas.toDataURL('image/png');
    enlace.download = `reserva-${codigo}.png`;
    enlace.click();
  };

  const lineaMeta = [tipoEtiqueta, fechaTexto, horario]
    .filter(Boolean)
    .join(' · ');

  const listaJornadas = !torneo
    ? []
    : Array.isArray(torneo.fases) && torneo.fases.length > 0
    ? torneo.fases.map((fase) => {
        const jMap = torneo.jornadas || {};
        const j = Array.isArray(jMap)
          ? jMap.find((x) => x.ronda === fase.ronda)
          : jMap[fase.ronda];
        return { ...fase, ...j };
      })
    : extraerJornadasDeReserva({ torneo });

  const mediosAbono = Array.isArray(negocio.pagos?.abonoMedios)
    ? negocio.pagos.abonoMedios.join(' o ')
    : '';

  const esEvento = Boolean(
    torneo ||
      invitados > 0 ||
      (tipoEtiqueta && tipoEtiqueta !== 'Reserva de cancha')
  );

  return (
    <div className="confirmacion-reserva tema-tiquete">
      <div className="confirmacion-reserva__principal">
        <CheckCircle2
          size={48}
          color="currentColor"
          className="confirmacion-reserva__icono"
          aria-hidden="true"
        />

        <h2
          ref={tituloRef}
          tabIndex={tituloRef ? -1 : undefined}
          className="confirmacion-reserva__titulo"
        >
          Reserva confirmada
        </h2>

        <div className="confirmacion-reserva__codigo-caja">
          <span className="confirmacion-reserva__codigo-etiqueta">
            Código de reserva
          </span>
          <div className="confirmacion-reserva__codigo-fila">
            <p className="confirmacion-reserva__codigo">{codigo}</p>
            <button
              type="button"
              className={`button confirmacion-reserva__boton-copiar${copiadoEstado === 'copiado' ? ' confirmacion-reserva__boton-copiar--copiado' : ''}`}
              onClick={copiarCodigo}
              aria-label="Copiar código"
            >
              {copiadoEstado === 'copiado' ? (
                <>
                  <Check size={16} aria-hidden="true" />
                  <span aria-live="polite">¡Copiado!</span>
                </>
              ) : copiadoEstado === 'error' ? (
                <span aria-live="polite">No se pudo copiar</span>
              ) : (
                <>
                  <Copy size={16} aria-hidden="true" />
                  <span>Copiar código</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div ref={qrRef} className="confirmacion-reserva__qr">
          <QRCodeCanvas
            value={textoQr}
            size={208}
            level="M"
            marginSize={2}
            bgColor="#ffffff"
            fgColor="#141414"
            title={`Código QR de la reserva ${codigo}`}
          />
        </div>

        <p className="confirmacion-reserva__aviso">
          Muestra este código al llegar: tiene los datos de tu reserva.
        </p>
      </div>

      <div className="confirmacion-reserva__detalle">
        <div className="confirmacion-reserva__resumen">
          {lineaMeta && (
            <p className="confirmacion-reserva__meta">{lineaMeta}</p>
          )}

          {nombresCanchas.length > 0 && (
            <p className="confirmacion-reserva__canchas">{nombresCanchas.join(' · ')}</p>
          )}

          {invitados > 0 && (
            <p className="confirmacion-reserva__invitados">
              Invitados: <strong>{invitados}</strong>
            </p>
          )}

          {torneo && (
            <div className="confirmacion-reserva__torneo">
              <p className="confirmacion-reserva__torneo-equipos">
                {`${torneo.equipos} equipos · Eliminación directa (${torneo.partidos?.length || torneo.equipos - 1} partidos)`}
              </p>
              <p className="confirmacion-reserva__torneo-tiempo">
                {`Tiempo estimado (peor caso): ${torneo.minutosRequeridos} min (${torneo.duracionPartido} min/partido)`}
              </p>
              {torneo.desempate && (
                <p className="confirmacion-reserva__torneo-desempate">
                  {`Desempate: ${torneo.desempate.descripcion}`}
                </p>
              )}

              {listaJornadas.length > 0 && (
                <div className="confirmacion-reserva__torneo-jornadas">
                  <span className="confirmacion-reserva__torneo-jornadas-titulo">
                    Programación por fases:
                  </span>
                  <ul className="confirmacion-reserva__torneo-jornadas-lista">
                    {listaJornadas.map((j, idx) => {
                      const detalleTxt = formatearHorasDeJornada(
                        j,
                        canchas,
                        'cancha efectiva',
                        'canchas efectivas'
                      );
                      const nom = j.nombreRonda || `Fase ${j.ronda || idx + 1}`;
                      return (
                        <li key={j.ronda || idx} className="confirmacion-reserva__torneo-jornada-item">
                          <strong>{nom}:</strong> {fechaCorta(j.fecha)} · {detalleTxt}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          )}

          <p className="confirmacion-reserva__total">
            <span>Total</span>
            <strong>{formatoPrecio.format(total)}</strong>
          </p>

          {packsAgua > 0 && (
            <p className="confirmacion-reserva__agua">
              <Gift size={16} aria-hidden="true" />
              <span>
                {`Incluye ${packsAgua} ${packsAgua === 1 ? 'pack' : 'packs'} de agua gratis`}
              </span>
            </p>
          )}
        </div>

        {torneo && (
          <div className="confirmacion-reserva__bracket">
            {/* Nivel intermedio antes de los títulos de ronda de las llaves */}
            <h3 className="show-for-sr">Llaves del torneo</h3>
            <Bracket partidos={torneo.partidos || []} canchas={canchas} compacto />
          </div>
        )}

        <div className="confirmacion-reserva__condiciones">
          <h3 className="confirmacion-reserva__condiciones-titulo">Condiciones</h3>
          <ul className="confirmacion-reserva__condiciones-lista">
            <li>
              Abono del {negocio.pagos.abonoPorcentaje} % dentro de las {negocio.pagos.abonoPlazoHoras} horas siguientes por {mediosAbono}.
            </li>
            <li>
              Cancelación sin costo hasta {negocio.cancelacion.horasMinimas} horas antes. {negocio.cancelacion.condicion}
            </li>
            <li>
              {esEvento
                ? `Puedes consultar tu reserva en Mis reservas, con tu código. Para cancelarla, comunícate con el local al ${formatoTelefono(negocio.telefono)}.`
                : 'Puedes consultar o cancelar tu reserva en Mis reservas, con tu código.'}
            </li>
          </ul>
        </div>

        <div className="confirmacion-reserva__acciones">
          <button
            type="button"
            className="button confirmacion-reserva__boton-descargar"
            onClick={descargarQr}
          >
            <Download size={16} aria-hidden="true" />
            Descargar QR
          </button>

          <button
            type="button"
            className="button success confirmacion-reserva__boton-listo"
            onClick={onListo}
          >
            Listo
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmacionReserva;
