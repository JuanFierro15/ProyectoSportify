import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MapPin } from 'lucide-react';
import negocio from '../../data/negocio.json';
import canchasData from '../../data/canchas.json';
import { enlaceTelefono, formatoTelefono, textoHorario } from '../../lib/negocio';
import { mantenerVisibleConFoco } from '../eventos/entradaConFoco';
import './Ubicacion.css';

gsap.registerPlugin(ScrollTrigger);

// Cuánto puede tardar en llegar al mapa el foco pedido con Tab.
const MARGEN_TAB_MS = 1000;

// Sección de ubicación y datos de contacto del local; datos cargados desde negocio.json y canchas.json.
// Las entradas animan `opacity` (el contenido siempre existe para teclado y lectores de pantalla)
// y la que recibe el foco se completa al instante.
function Ubicacion() {
  const rootRef = useRef(null);
  const panelRef = useRef(null);
  const mapaRef = useRef(null);
  const { direccion, zona, ciudad, telefono, dias, mapaEmbed, mapaEnlace } = negocio;

  // Bajo `large` el mapa se ve arriba: el panel pasa detrás de él en el documento
  // para que Tab siga lo que se ve. Se mueve el panel, no el mapa, porque mover
  // un iframe lo recarga.
  useLayoutEffect(() => {
    const ancha = window.matchMedia('(min-width: 64em)');
    const ordenar = () => {
      const panel = panelRef.current;
      const enfocado = document.activeElement;
      if (ancha.matches) mapaRef.current.before(panel);
      else mapaRef.current.after(panel);
      // Al moverlo, lo que tenía el foco dentro lo pierde.
      if (panel.contains(enfocado)) enfocado.focus({ preventScroll: true });
    };
    ordenar();
    ancha.addEventListener('change', ordenar);
    return () => ancha.removeEventListener('change', ordenar);
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const onLeaveBack = (self) => mantenerVisibleConFoco(self.animation);
        const entradaTexto = gsap.from('.ubicacion__anim', {
          y: 24,
          opacity: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top 75%',
            toggleActions: 'play none none reverse',
            onLeaveBack,
          },
        });
        const entradaMapa = gsap.from(mapaRef.current, {
          x: 40,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: mapaRef.current,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
            onLeaveBack,
          },
        });

        // Con el foco dentro, la entrada no espera al scroll.
        const seccion = rootRef.current;
        const mapa = mapaRef.current;
        const alEnfocar = () => [entradaTexto, entradaMapa].forEach(mantenerVisibleConFoco);

        // El mapa es un iframe de otro origen: al enfocarlo no hay `focusin`,
        // solo `blur` de la ventana. Y si ya asoma, el navegador no desplaza la
        // página; al llegar con Tab se muestra completo (con clic o toque, no).
        let ultimoTab = -Infinity;
        const alPresionarTecla = (e) => { if (e.key === 'Tab') ultimoTab = Date.now(); };
        const alPulsar = () => { ultimoTab = -Infinity; };
        const alSalirDeLaVentana = () => {
          if (!mapa.contains(document.activeElement)) return;
          alEnfocar();
          if (Date.now() - ultimoTab < MARGEN_TAB_MS) mapa.scrollIntoView({ block: 'nearest' });
        };

        seccion.addEventListener('focusin', alEnfocar);
        window.addEventListener('keydown', alPresionarTecla);
        window.addEventListener('pointerdown', alPulsar);
        window.addEventListener('blur', alSalirDeLaVentana);
        return () => {
          seccion.removeEventListener('focusin', alEnfocar);
          window.removeEventListener('keydown', alPresionarTecla);
          window.removeEventListener('pointerdown', alPulsar);
          window.removeEventListener('blur', alSalirDeLaVentana);
        };
      });
      return () => mm.revert();
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="ubicacion" className="ubicacion" aria-labelledby="ubicacion-titulo" ref={rootRef}>
      <div className="grid-x ubicacion__contenido">
        <div className="cell small-12 large-shrink ubicacion__texto" ref={panelRef}>
          <h2 id="ubicacion-titulo" className="ubicacion__titulo ubicacion__anim">Visítanos</h2>
          <ul className="ubicacion__datos ubicacion__anim">
            <li>{direccion}, {zona}, {ciudad}</li>
            <li>{dias}, {textoHorario(canchasData.horas)}</li>
            <li>
              <a href={enlaceTelefono(telefono)}>{formatoTelefono(telefono)}</a>
            </li>
          </ul>
          <div className="ubicacion__accion ubicacion__anim">
            <a
              className="button ubicacion__boton"
              href={mapaEnlace}
              target="_blank"
              rel="noopener noreferrer"
            >
              Cómo llegar
              <MapPin size={20} aria-hidden="true" />
              <span className="show-for-sr"> (se abre en una pestaña nueva)</span>
            </a>
          </div>
        </div>
        <div className="cell small-12 large-auto ubicacion__mapa" ref={mapaRef}>
          <iframe
            src={mapaEmbed}
            title="Mapa con la ubicación del local"
            loading="lazy"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      </div>
    </section>
  );
}

export default Ubicacion;
