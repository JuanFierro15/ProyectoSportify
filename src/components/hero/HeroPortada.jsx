import React, { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { useReservas } from '../../context/ReservasContext';
import { useVistaCanchas } from '../../context/VistaCanchasContext';
import { deportePorSlug } from '../../data/deportes';
import { estiloCampo } from '../../lib/canchas';
import { textoPrecioDesde } from '../../lib/precios';
import { esClicNormal, rutaReserva } from '../../lib/rutas';
import {
  MEDIA_VIDEO_VERTICAL,
  ORDEN_PORTADA,
  deporteEnTiempo,
  inicioDeTramo,
  progresoDeTramo,
} from '../../lib/tramosVideo';
import './HeroPortada.css';

// BASE_URL ya termina en '/'.
const MEDIA = `${import.meta.env.BASE_URL}media/`;
const MEDIA_REDUCIDO = '(prefers-reduced-motion: reduce)';
// Umbrales cada 1 %: el aviso llega a medida que la barra asoma o se esconde.
const UMBRALES_BARRA = Array.from({ length: 101 }, (_, i) => i / 100);

/**
 * HeroPortada — portada a pantalla completa de la página de inicio: un video en
 * bucle que pasa por los tres deportes, el gancho para reservar y la barra para
 * elegir deporte. El scroll de la página queda libre.
 *
 * El deporte activo es el elegido en la barra o, si no hay ninguno, el del
 * tramo que muestra el video. El video corre solo (salvo con movimiento
 * reducido), se pausa fuera de la pantalla y respeta la pausa de la persona.
 */
function HeroPortada() {
  const { abrirVista } = useVistaCanchas();
  const { canchas } = useReservas();
  const [deporteVideo, setDeporteVideo] = useState(ORDEN_PORTADA[0]);
  const [elegido, setElegido] = useState(null);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [poster] = useState(() => {
    const vertical = window.matchMedia(MEDIA_VIDEO_VERTICAL).matches;
    return `${MEDIA}hero_portada${vertical ? '-v' : ''}-poster.webp`;
  });
  const seccionRef = useRef(null);
  const videoRef = useRef(null);
  const barraRef = useRef(null);
  const elegidoRef = useRef(null);
  // Lo que pidió la persona con el botón: `true` reproducir, `false` pausar,
  // `null` nada (manda la preferencia de movimiento).
  const decisionRef = useRef(null);
  const visibleRef = useRef(true);

  const slugActivo = elegido ?? deporteVideo;

  // Pone el video como debe estar según la persona, la preferencia de
  // movimiento y si la portada está en pantalla.
  const sincronizar = useCallback(() => {
    const video = videoRef.current;
    const quiere =
      decisionRef.current ?? !window.matchMedia(MEDIA_REDUCIDO).matches;
    if (quiere && visibleRef.current) {
      // Si el navegador no deja reproducir, queda el póster.
      video.play().catch(() => setReproduciendo(false));
    } else {
      video.pause();
    }
  }, []);

  useEffect(() => {
    const seccion = seccionRef.current;
    const video = videoRef.current;
    const reducido = window.matchMedia(MEDIA_REDUCIDO);
    const vertical = window.matchMedia(MEDIA_VIDEO_VERTICAL);

    // React no escribe el atributo `muted`, y sin él iOS no deja arrancar solo.
    video.muted = true;
    video.defaultMuted = true;

    // Se guarda aparte: en Chromium, leer `reducido.matches` en cada cuadro
    // consume el cambio y el evento `change` no llega a salir.
    let pideReducir = reducido.matches;

    const alCambiarPreferencia = (evento) => {
      pideReducir = evento.matches;
      // La preferencia nueva pesa más que un "reproducir" anterior, pero no
      // reanuda lo que la persona pausó.
      if (decisionRef.current) decisionRef.current = null;
      sincronizar();
    };

    // El navegador elige el <source> solo al cargar.
    const alGirar = () => {
      video.load();
      if (elegidoRef.current) {
        video.currentTime = inicioDeTramo(elegidoRef.current);
      }
      sincronizar();
    };

    const observador = new IntersectionObserver((entradas) => {
      visibleRef.current = entradas[entradas.length - 1].isIntersecting;
      sincronizar();
    });

    reducido.addEventListener('change', alCambiarPreferencia);
    vertical.addEventListener('change', alGirar);
    observador.observe(seccion);
    sincronizar();

    const contexto = gsap.context(() => {
      const seguirVideo = () => {
        const fijo = elegidoRef.current;
        let tiempo = video.currentTime;
        // Con un deporte elegido, el video se queda en su tramo.
        if (fijo && deporteEnTiempo(tiempo) !== fijo) {
          tiempo = inicioDeTramo(fijo);
          video.currentTime = tiempo;
        }
        setDeporteVideo(deporteEnTiempo(tiempo));
        // Directo en el elemento: React no vuelve a pintar en cada cuadro.
        seccion.style.setProperty(
          '--progreso',
          pideReducir ? '1' : String(progresoDeTramo(tiempo))
        );
      };
      gsap.ticker.add(seguirVideo);
      return () => gsap.ticker.remove(seguirVideo);
    });

    return () => {
      contexto.revert();
      observador.disconnect();
      reducido.removeEventListener('change', alCambiarPreferencia);
      vertical.removeEventListener('change', alGirar);
      video.pause();
    };
  }, [sincronizar]);

  // Mientras la barra de deportes se ve, publica cuánto asoma para que el botón
  // del chat quede encima sin subir más de la cuenta: con su alto completo, en
  // ventanas bajas taparía "Reservar cancha".
  useEffect(() => {
    const barra = barraRef.current;
    const raiz = document.documentElement;
    // Parte de la barra que está en pantalla, de 0 a 1.
    let parteVisible = 0;
    const publicar = () => {
      if (parteVisible) {
        const alto = Math.round(barra.offsetHeight * parteVisible);
        raiz.style.setProperty('--alto-barra-inferior', `${alto}px`);
      }
    };
    // Solo quita lo que publicó esta barra.
    const quitar = () => {
      if (parteVisible) raiz.style.removeProperty('--alto-barra-inferior');
    };
    const observador = new IntersectionObserver(
      (entradas) => {
        quitar();
        parteVisible = entradas[entradas.length - 1].intersectionRatio;
        publicar();
      },
      { threshold: UMBRALES_BARRA }
    );
    const medidor = new ResizeObserver(publicar);
    observador.observe(barra);
    medidor.observe(barra);
    return () => {
      observador.disconnect();
      medidor.disconnect();
      quitar();
    };
  }, []);

  const elegir = (slug) => {
    const nuevo = elegidoRef.current === slug ? null : slug;
    elegidoRef.current = nuevo;
    setElegido(nuevo);
    if (nuevo) videoRef.current.currentTime = inicioDeTramo(nuevo);
  };

  const alternarVideo = () => {
    decisionRef.current = !reproduciendo;
    sincronizar();
  };

  return (
    <section
      id="hero-placeholder"
      className="hero-portada"
      aria-labelledby="hero-portada-titulo"
      ref={seccionRef}
    >
      <video
        ref={videoRef}
        className="hero-portada__video"
        poster={poster}
        loop
        playsInline
        preload="auto"
        tabIndex={-1}
        aria-hidden="true"
        // Si fallaron todas las fuentes, `play` avisa igual pero no hay video.
        onPlay={({ currentTarget: video }) =>
          setReproduciendo(video.networkState !== video.NETWORK_NO_SOURCE)
        }
        onPause={() => setReproduciendo(false)}
        // Al recargar la fuente el video se detiene sin avisar con `pause`.
        onEmptied={() => setReproduciendo(false)}
      >
        <source
          src={`${MEDIA}hero_portada-v.mp4`}
          media={MEDIA_VIDEO_VERTICAL}
          type="video/mp4"
        />
        {/* El error de la última fuente es el de todo el video. */}
        <source
          src={`${MEDIA}hero_portada.mp4`}
          type="video/mp4"
          onError={() => setReproduciendo(false)}
        />
      </video>

      <div className="hero-portada__gancho">
        <h1 id="hero-portada-titulo" className="hero-portada__titulo">
          Arma el partido
          <span className="show-for-sr">
            : reserva canchas de fútbol, vóley playa y pádel en Neiva
          </span>
        </h1>
        <p className="hero-portada__texto">
          La cancha la ponemos nosotros. Elige deporte, día y hora, y reserva en
          línea.
        </p>
        <a
          className="hero-portada__reservar"
          href={rutaReserva(slugActivo)}
          onClick={(e) => {
            if (esClicNormal(e)) {
              e.preventDefault();
              abrirVista(slugActivo);
            }
          }}
        >
          Reservar cancha
          <ArrowRight size={22} aria-hidden="true" />
        </a>
      </div>

      <div className="hero-portada__pie">
        <button
          type="button"
          className="hero-portada__pausa"
          aria-label={reproduciendo ? 'Pausar video' : 'Reproducir video'}
          onClick={alternarVideo}
        >
          {reproduciendo ? (
            <Pause size={20} aria-hidden="true" />
          ) : (
            <Play size={20} aria-hidden="true" />
          )}
        </button>
        <div
          className="hero-portada__barra"
          role="group"
          aria-label="Elige un deporte"
          ref={barraRef}
        >
          {ORDEN_PORTADA.map((slug) => {
            const deporte = deportePorSlug(slug);
            return (
              <button
                key={slug}
                type="button"
                className={`hero-portada__deporte hero-portada__deporte--${slug}${
                  slug === slugActivo ? ' hero-portada__deporte--activo' : ''
                }`}
                style={estiloCampo(deporte.colorCampo)}
                aria-pressed={slug === elegido}
                onClick={() => elegir(slug)}
              >
                <span className="hero-portada__nombre">{deporte.nombrePortada}</span>
                <span className="hero-portada__precio">
                  {textoPrecioDesde(canchas, slug)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default HeroPortada;
