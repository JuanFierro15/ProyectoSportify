import React, { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useVistaCanchas } from '../../context/VistaCanchasContext';
import HeroPortada from '../hero/HeroPortada';
import ResumenServicios from '../servicios/ResumenServicios';
import EventoCTA from '../eventos/EventoCTA';
import Ubicacion from '../ubicacion/Ubicacion';

gsap.registerPlugin(ScrollTrigger);

// Contenido de la página de inicio (`/`): portada, resumen de servicios, sección
// de eventos y ubicación. Al volver desde la página de reserva, en el siguiente
// turno (con la página ya montada) vuelve a medir y restaura la posición o se
// desplaza a la sección pedida.
function PaginaInicio() {
  const { leerDestinoInicio, limpiarDestinoInicio } = useVistaCanchas();

  useEffect(() => {
    const destino = leerDestinoInicio();
    if (!destino) return undefined;

    const timerId = setTimeout(() => {
      ScrollTrigger.refresh();
      if (destino.seccion) {
        if (destino.seccion === 'hero-placeholder') {
          window.scrollTo(0, 0);
        } else {
          document.getElementById(destino.seccion)?.scrollIntoView({ block: 'start' });
        }
      } else if (typeof destino.y === 'number') {
        window.scrollTo(0, destino.y);
      }
      limpiarDestinoInicio();
    }, 0);

    return () => clearTimeout(timerId);
  }, [leerDestinoInicio, limpiarDestinoInicio]);

  return (
    <main id="contenido-principal" tabIndex={-1}>
      <HeroPortada />

      <ResumenServicios />

      <EventoCTA />

      <Ubicacion />
    </main>
  );
}

export default PaginaInicio;
