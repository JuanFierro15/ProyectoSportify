import React from 'react';
import { AlertTriangle } from 'lucide-react';

// Reemplaza al comprobante abierto cuando la reserva se descarta porque otra
// pestaña ocupó el horario. Mismo texto que la vista de canchas.
function ReservaDescartada({ onVolver }) {
  return (
    <div className="chatbot__descartada">
      <AlertTriangle
        size={48}
        color="currentColor"
        className="chatbot__descartada-icono"
        aria-hidden="true"
      />
      <h3 className="chatbot__descartada-titulo">Tu reserva no pudo completarse</h3>
      <p className="chatbot__descartada-texto">
        Otra persona ocupó ese horario antes de que tu reserva quedara registrada.
      </p>
      <button type="button" className="chatbot__boton-primario" onClick={onVolver}>
        Volver al chat
      </button>
    </div>
  );
}

export default ReservaDescartada;
