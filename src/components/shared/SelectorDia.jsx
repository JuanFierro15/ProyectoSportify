import React from 'react';
import { aDate, etiquetaDia, MES_CORTO } from '../../lib/fechas';
import './SelectorDia.css';

/**
 * SelectorDia — tira de 7 días (hoy + 6) hecha a mano con botones de Foundation.
 * Lo usa el formulario de reserva (FormularioReserva) en sus tres modos.
 *
 * Props:
 *  - dias           {string[]}  fechas ISO (las mismas del ReservasContext)
 *  - valor          {string}    fecha ISO seleccionada
 *  - onChange       {(iso) => void}
 *  - contarLibres   {(iso) => number}  opcional; si se pasa, muestra "N libres" /
 *                   "completo" bajo cada día. Si el día está lleno (0 libres) y no
 *                   está seleccionado, el botón se deshabilita preventivamente.
 *  - esDiaBloqueado {(iso) => boolean} opcional; si retorna true para un día,
 *                   lo deshabilita y muestra "bloqueado"
 */
function SelectorDia({ dias, valor, onChange, contarLibres, esDiaBloqueado }) {
  return (
    <div className="selector-dia" role="group" aria-label="Elige el día">
      {dias.map((iso) => {
        const d = aDate(iso);
        const sel = valor === iso;
        const bloqueado = esDiaBloqueado ? Boolean(esDiaBloqueado(iso)) : false;
        const libres = contarLibres ? contarLibres(iso) : null;
        const lleno = libres === 0;
        const textoLibres = libres === 1 ? '1 libre' : `${libres} libres`;
        const conCuenta = !bloqueado && !lleno;
        const deshabilitado = Boolean(bloqueado || (lleno && !sel));

        let estadoAria = '';
        if (bloqueado) {
          estadoAria = ', bloqueado';
        } else if (lleno) {
          estadoAria = ', sin horarios libres';
        } else if (libres != null) {
          estadoAria = `, ${textoLibres}`;
        }
        const textoAria = `${etiquetaDia(iso, dias)} ${d.getDate()} de ${MES_CORTO[d.getMonth()]}${estadoAria}`;

        return (
          <button
            key={iso}
            type="button"
            disabled={deshabilitado}
            aria-label={textoAria}
            aria-pressed={sel}
            className={
              'selector-dia__opcion' +
              (sel ? ' selector-dia__opcion--sel' : '') +
              (lleno ? ' selector-dia__opcion--lleno' : '') +
              (bloqueado ? ' selector-dia__opcion--bloqueado' : '')
            }
            onClick={() => !deshabilitado && onChange(iso)}
          >
            <span className="selector-dia__sem">{etiquetaDia(iso, dias)}</span>
            <span className="selector-dia__num">{d.getDate()}</span>
            <span className="selector-dia__mes">{MES_CORTO[d.getMonth()]}</span>
            {(bloqueado || libres != null) && (
              <span
                className={
                  'selector-dia__libres' +
                  (conCuenta ? ' selector-dia__libres--cuenta' : '')
                }
              >
                {bloqueado ? 'bloqueado' : lleno ? 'completo' : textoLibres}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default SelectorDia;
