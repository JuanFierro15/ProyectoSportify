import React, { useEffect, useRef, useState } from 'react';
import { finDeFranja, formatoPrecio } from '../../lib/precios';
import { MAX_INVITADOS } from './useReserva';
import './BarraConfirmar.css';

// Por debajo de 64em el resumen va debajo del formulario.
const MEDIA_QUERY_RESUMEN_ABAJO = '(max-width: 63.9375em)';
const MEDIA_QUERY_REDUCIDO = '(prefers-reduced-motion: reduce)';

// Primer campo de "Tus datos" que falta o tiene error, en el orden del formulario.
function campoPendiente(reserva) {
  if (reserva.modo === 'cumpleanos') {
    const invitados = Number(reserva.invitados);
    if (!Number.isInteger(invitados) || invitados < 1 || invitados > MAX_INVITADOS) {
      return 'reserva-invitados';
    }
  }
  if (reserva.errNombre) return 'reserva-nombre';
  if (reserva.errTelefono) return 'reserva-telefono';
  return null;
}

/**
 * BarraConfirmar — barra fija inferior de la reserva (en VistaCanchas, modos
 * cancha y cumpleaños, por debajo de 64em): total, horas elegidas y el botón
 * para confirmar o completar lo que falta. Se oculta mientras el resumen está
 * a la vista.
 *
 * @param {Object} props
 * @param {Object} props.reserva Objeto de estado y acciones devuelto por useReserva
 * @param {{ current: HTMLElement|null }} props.resumenRef Ref del resumen "Tu reserva"
 * @returns {React.ReactElement|null}
 */
function BarraConfirmar({ reserva, resumenRef }) {
  const [resumenAbajo, setResumenAbajo] = useState(
    () => window.matchMedia(MEDIA_QUERY_RESUMEN_ABAJO).matches
  );
  const [resumenALaVista, setResumenALaVista] = useState(false);
  const barraRef = useRef(null);

  const { horasSel, precio } = reserva;
  const activa = Boolean(
    resumenAbajo &&
      reserva.modo !== 'torneo' &&
      !reserva.confirmado &&
      horasSel.length > 0 &&
      precio.lineas.length > 0
  );
  const visible = activa && !resumenALaVista;

  useEffect(() => {
    const consulta = window.matchMedia(MEDIA_QUERY_RESUMEN_ABAJO);
    const actualizar = (e) => setResumenAbajo(e.matches);
    consulta.addEventListener('change', actualizar);
    return () => consulta.removeEventListener('change', actualizar);
  }, []);

  // Se observa desde que la página está montada: al elegir la primera hora ya
  // se sabe si el resumen está a la vista.
  useEffect(() => {
    const resumen = resumenRef.current;
    if (typeof IntersectionObserver !== 'function') return undefined;
    const observador = new IntersectionObserver((entradas) => {
      setResumenALaVista(entradas[entradas.length - 1].isIntersecting);
    });
    observador.observe(resumen);
    return () => observador.disconnect();
  }, [resumenRef]);

  // El espacio al final de la página no depende de si el resumen está a la
  // vista, para que la página no cambie de alto mientras se desplaza.
  useEffect(() => {
    if (!activa) return undefined;
    document.body.classList.add('con-barra-confirmar');
    return () => document.body.classList.remove('con-barra-confirmar');
  }, [activa]);

  // Misma convención de AsistenteTorneo: publica su alto para que el botón del
  // chat quede encima de la barra.
  useEffect(() => {
    if (!visible) return undefined;
    const barra = barraRef.current;
    const raiz = document.documentElement;
    const publicar = () => {
      raiz.style.setProperty('--alto-barra-inferior', `${barra.offsetHeight}px`);
    };
    publicar();
    const observador =
      typeof ResizeObserver === 'function' ? new ResizeObserver(publicar) : null;
    if (observador) observador.observe(barra);
    return () => {
      if (observador) observador.disconnect();
      raiz.style.removeProperty('--alto-barra-inferior');
    };
  }, [visible]);

  if (!visible) return null;

  const continuar = () => {
    const behavior = window.matchMedia(MEDIA_QUERY_REDUCIDO).matches ? 'auto' : 'smooth';
    const id = campoPendiente(reserva);
    if (!id) {
      resumenRef.current?.scrollIntoView({ behavior, block: 'start' });
      return;
    }
    const campo = document.getElementById(id);
    campo?.focus({ preventScroll: true });
    campo?.scrollIntoView({ behavior, block: 'center' });
  };

  const { puedeConfirmar, motivoBloqueo } = reserva;

  return (
    <section ref={barraRef} className="barra-confirmar tema-tiquete" aria-label="Total y confirmación">
      <div className="barra-confirmar__datos">
        <p className="barra-confirmar__linea">
          <strong className="barra-confirmar__total">
            {formatoPrecio.format(precio.total)}
          </strong>
          <span className="barra-confirmar__horas">
            {`${horasSel[0]} a ${finDeFranja(horasSel[horasSel.length - 1])}`}
          </span>
        </p>
        {!puedeConfirmar && (
          <p id="barra-confirmar-motivo" className="barra-confirmar__motivo">
            {motivoBloqueo}
          </p>
        )}
      </div>
      <button
        type="button"
        className="button barra-confirmar__boton"
        onClick={puedeConfirmar ? reserva.confirmar : continuar}
        aria-describedby={puedeConfirmar ? undefined : 'barra-confirmar-motivo'}
      >
        {puedeConfirmar ? 'Confirmar' : 'Continuar'}
      </button>
    </section>
  );
}

export default BarraConfirmar;
