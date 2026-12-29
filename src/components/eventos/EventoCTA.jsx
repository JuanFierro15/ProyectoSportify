import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useVistaCanchas } from '../../context/VistaCanchasContext';
import { DEPORTES } from '../../data/deportes';
import { esClicNormal, rutaReserva } from '../../lib/rutas';
import negocio from '../../data/negocio.json';
import { mantenerVisibleConFoco } from './entradaConFoco';
import './EventoCTA.css';

gsap.registerPlugin(ScrollTrigger);

// Tipos de evento: textos en src/data/negocio.json, compartidos con el chatbot.
const TIPOS_EVENTO = negocio.eventos;

// Sección de eventos: mensaje y enlace a la izquierda, lista de tipos de evento a la derecha.
// Las entradas GSAP van dentro de gsap.context con ctx.revert y se desactivan si se prefiere
// movimiento reducido. Animan `opacity` (el contenido siempre existe para teclado y lectores
// de pantalla) y la que recibe el foco se completa al instante.
function EventoCTA() {
  const { abrirVista } = useVistaCanchas();

  const rootRef = useRef(null);
  const textoRef = useRef(null);
  const listaRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const disparoTexto = { trigger: textoRef.current, start: 'top 75%', toggleActions: 'play none none reverse' };

        const onLeaveBack = (self) => mantenerVisibleConFoco(self.animation);

        // 1) Entrada del texto en cascada
        const entradaTexto = gsap.from('.evento-cta__anim', { y: 24, opacity: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out', scrollTrigger: { ...disparoTexto, onLeaveBack } });

        // 2) Entrada de la lista
        const entradaLista = gsap.from(listaRef.current, { x: 40, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: listaRef.current, start: 'top 80%', toggleActions: 'play none none reverse', onLeaveBack } });

        // 3) Con el foco dentro, la entrada no espera al scroll.
        const seccion = rootRef.current;
        const alEnfocar = () => [entradaTexto, entradaLista].forEach(mantenerVisibleConFoco);
        seccion.addEventListener('focusin', alEnfocar);

        return () => {
          seccion.removeEventListener('focusin', alEnfocar);
        };
      });
      return () => mm.revert();
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="eventos" className="evento-cta" ref={rootRef}>
      <div className="grid-container">
        <div className="grid-x grid-padding-x align-middle evento-cta__grid">
          <div className="cell small-12 large-6 evento-cta__texto" ref={textoRef}>
            <h2 className="evento-cta__titulo evento-cta__anim">¿Torneo o cumpleaños?</h2>
            <p className="evento-cta__bajada evento-cta__anim">Reserva varias canchas y una franja completa para tu evento, en un solo paso.</p>
            <div className="evento-cta__accion evento-cta__anim">
              <a
                className="button evento-cta__boton"
                href={rutaReserva(DEPORTES[0].slug, 'torneo')}
                onClick={(e) => {
                  if (esClicNormal(e)) {
                    e.preventDefault();
                    abrirVista(DEPORTES[0].slug, { modo: 'torneo' });
                  }
                }}
              >
                Reserva un evento
              </a>
            </div>
          </div>
          <div className="cell small-12 large-6">
            <dl className="evento-cta__lista" ref={listaRef}>
              {TIPOS_EVENTO.map(({ label, detalle }) => (
                <div className="evento-cta__tipo" key={label}>
                  <dt className="evento-cta__nombre">{label}</dt>
                  <dd className="evento-cta__detalle">{detalle}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

export default EventoCTA;
