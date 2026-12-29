import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReservas } from '../../context/ReservasContext';
import { useVistaCanchas } from '../../context/VistaCanchasContext';
import { DEPORTES, deportePorSlug } from '../../data/deportes';
import { estiloCampo, imagenGrandeCancha } from '../../lib/canchas';
import {
  DESCUENTO_POR_HORA,
  MAX_HORAS_SEGUIDAS,
  MIN_HORAS_BENEFICIO,
  formatoPrecioCorto,
  textoPrecioDesde,
} from '../../lib/precios';
import { esClicNormal, rutaReserva } from '../../lib/rutas';
import negocio from '../../data/negocio.json';
import './ResumenServicios.css';

gsap.registerPlugin(ScrollTrigger);

const RUTA_PORTADA = `${import.meta.env.BASE_URL}img/portada/`;

// Una franja por deporte, en el orden en que se muestran. La foto sale de una
// cancha del catálogo (`canchaFoto`) o es un archivo propio de la portada.
const FRANJAS = [
  {
    slug: 'futbol',
    enlace: 'Ver canchas de fútbol',
    canchaFoto: 'futbol-2',
    ancho: 720,
    alto: 892,
    alt: 'Cancha de fútbol de césped sintético con un arco al frente, iluminada de noche',
  },
  {
    slug: 'voley-playa',
    enlace: 'Ver canchas de vóley playa',
    foto: { chica: `${RUTA_PORTADA}voley.webp`, grande: `${RUTA_PORTADA}voley-lg.webp` },
    ancho: 720,
    alto: 406,
    alt: 'Dos jugadoras disputan un punto en la red de una cancha de arena al atardecer',
  },
  {
    slug: 'padel',
    enlace: 'Ver canchas de pádel',
    canchaFoto: 'padel-1',
    ancho: 720,
    alto: 892,
    alt: 'Cancha de pádel techada, con césped azul y paredes de cristal',
  },
];

const EN_PALABRAS = ['cero', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];

// "nueve canchas", "una cancha", "11 canchas". `uno` es la forma del número 1
// según el género del sustantivo ("un" o "una").
function cantidad(n, uno, singular, plural) {
  if (n === 1) return `${uno} ${singular}`;
  return `${EN_PALABRAS[n] ?? n} ${plural}`;
}

function conMayuscula(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function horas(n) {
  return n === 1 ? '1 hora' : `${n} horas`;
}

function fotoDeFranja({ foto, canchaFoto }, canchas) {
  if (foto) return foto;
  const imagen = canchas.find((c) => c.id === canchaFoto)?.imagen;
  return imagen ? { chica: imagen, grande: imagenGrandeCancha(imagen) } : null;
}

function ResumenServicios() {
  const { canchas } = useReservas();
  const { abrirVista } = useVistaCanchas();
  const rootRef = useRef(null);

  const titulo = conMayuscula(
    `${cantidad(DEPORTES.length, 'un', 'deporte', 'deportes')}, ${cantidad(canchas.length, 'una', 'cancha', 'canchas')}`
  );

  const extras = [
    {
      titulo: 'Pregúntale al asistente',
      detalle: 'Te dice precios, horarios y cómo llegar, y te ayuda a reservar conversando.',
    },
    {
      titulo: 'Cambio de planes',
      detalle: `Cancela hasta ${horas(negocio.cancelacion.horasMinimas)} antes con el código de tu reserva.`,
    },
    {
      titulo: 'Llega cómodo',
      detalle: 'Parqueadero, vestuarios con duchas, graderías y zona de espera con sombra.',
    },
  ];

  useEffect(() => {
    const mm = gsap.matchMedia(rootRef);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Solo escala: la foto y el texto se ven siempre.
      rootRef.current.querySelectorAll('.resumen-servicios__foto').forEach((foto) => {
        gsap.from(foto, {
          scale: 1.08,
          duration: 1.2,
          ease: 'power2.out',
          scrollTrigger: { trigger: foto.closest('.resumen-servicios__marco'), start: 'top 80%', once: true },
        });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="servicios" className="resumen-servicios" aria-labelledby="servicios-titulo" ref={rootRef}>
      <div className="resumen-servicios__contenedor resumen-servicios__encabezado">
        <h2 id="servicios-titulo" className="resumen-servicios__titulo">
          {titulo}
        </h2>
        <p className="resumen-servicios__bajada">
          Reserva de 1 a {horas(MAX_HORAS_SEGUIDAS)} seguidas. Desde {horas(MIN_HORAS_BENEFICIO)} pagas{' '}
          {formatoPrecioCorto(DESCUENTO_POR_HORA)} menos por cada una y el agua va por nuestra cuenta.
        </p>
      </div>

      {FRANJAS.map((franja) => {
        const { slug, enlace, ancho, alto, alt } = franja;
        const deporte = deportePorSlug(slug);
        const foto = fotoDeFranja(franja, canchas);
        const precio = textoPrecioDesde(canchas, slug);
        return (
          <article
            key={slug}
            className="resumen-servicios__franja"
            data-sport={slug}
            style={estiloCampo(deporte.colorCampo)}
          >
            {foto && (
              <div className="resumen-servicios__marco">
                <picture>
                  <source media="(min-width: 64em)" srcSet={foto.grande} />
                  <img
                    className="resumen-servicios__foto"
                    src={foto.chica}
                    alt={alt}
                    width={ancho}
                    height={alto}
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
              </div>
            )}
            <div className="resumen-servicios__texto">
              <h3 className="resumen-servicios__deporte">{deporte.nombrePortada}</h3>
              <p className="resumen-servicios__resumen">{deporte.resumen}</p>
              {precio && <p className="resumen-servicios__precio">{conMayuscula(precio)}</p>}
              <a
                className="resumen-servicios__enlace"
                href={rutaReserva(slug)}
                onClick={(e) => {
                  if (esClicNormal(e)) {
                    e.preventDefault();
                    abrirVista(slug);
                  }
                }}
              >
                {enlace}
              </a>
            </div>
          </article>
        );
      })}

      <div className="resumen-servicios__contenedor resumen-servicios__extras">
        <h2 className="resumen-servicios__titulo">Y todo lo demás, resuelto</h2>
        <ul className="resumen-servicios__lista">
          {extras.map((extra) => (
            <li key={extra.titulo} className="resumen-servicios__extra">
              <h3 className="resumen-servicios__extra-titulo">{extra.titulo}</h3>
              <p className="resumen-servicios__extra-detalle">{extra.detalle}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default ResumenServicios;
