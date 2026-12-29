import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Menu, Ticket, X } from 'lucide-react';
import { useVistaCanchas } from '../../context/VistaCanchasContext';
import { DEPORTES } from '../../data/deportes';
import { esClicNormal, rutaReserva } from '../../lib/rutas';
import LogoSportify from '../shared/LogoSportify';
import MisReservas from './MisReservas';
import useIrACanchas from './useIrACanchas';
import './Navbar.css';

const SECCIONES = [
  { id: 'servicios', texto: 'Canchas' },
  { id: 'eventos', texto: 'Eventos' },
  { id: 'ubicacion', texto: 'Ubicación' },
];
const ID_PANEL = 'menu-principal';
// `large` de Foundation: desde aquí los enlaces van en la barra.
const PANTALLA_GRANDE = '(min-width: 64em)';
// Alto del menú desde `large` (ver Navbar.css).
const ALTO_MENU = 84;

/**
 * Menú principal: enlaces a las secciones, la marca al centro y las acciones
 * ("Mis reservas" y "Reservar"). Bajo `large`, los enlaces van en un panel que
 * se despliega bajo la barra.
 *
 * - En el inicio está siempre a la vista: transparente sobre `#hero-placeholder`
 *   y sólido después o con el panel abierto.
 * - En la página de reserva se oculta al bajar y vuelve al subir, al acercar el
 *   cursor al borde superior o al recibir el foco.
 * - Desde la página de reserva, las secciones y el logo vuelven al inicio
 *   (`irASeccion`); "Reservar" sube al tope de la misma página.
 * - El panel se cierra al elegir un enlace, con Escape, al tocar fuera, cuando
 *   el foco sale de él y de su botón, al cambiar de página y al pasar a `large`.
 */
function Navbar() {
  const { deporteAbierto, irASeccion } = useVistaCanchas();
  const irACanchas = useIrACanchas();
  const [visible, setVisible] = useState(true);
  const [sobreHero, setSobreHero] = useState(() => !deporteAbierto);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [misReservasAbierto, setMisReservasAbierto] = useState(false);
  const botonMisReservasRef = useRef(null);
  const panelRef = useRef(null);
  const botonMenuRef = useRef(null);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const checkHero = () => {
      const heros = document.getElementById('hero-placeholder');
      if (!heros) return false;
      const rect = heros.getBoundingClientRect();
      // El píxel de más cubre el redondeo al anclar la sección siguiente.
      return rect.bottom > ALTO_MENU + 1;
    };

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setSobreHero(checkHero());

      if (currentScrollY <= 25) {
        // Estado inicial o tope de página: siempre visible
        setVisible(true);
      } else if (currentScrollY > lastScrollY + 5) {
        // Al bajar se oculta solo en la página de reserva
        setVisible(!deporteAbierto);
      } else if (currentScrollY < lastScrollY - 5) {
        // Al scrollear hacia arriba: desplegar inmediatamente
        setVisible(true);
      }

      lastScrollY = currentScrollY;
    };

    const handleMouseMove = (e) => {
      // Si el cursor se acerca al borde superior (< 80px)
      // o se desplaza hacia arriba con intención en la zona superior
      if (e.clientY <= 80 || (e.movementY < -3 && e.clientY < 260)) {
        setVisible(true);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // Sincronizar el estado al montar y al cambiar de página (inicio <-> reserva)
    setVisible(true);
    setSobreHero(checkHero());
    setMenuAbierto(false);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [deporteAbierto]);

  const estaEnElMenu = (nodo) =>
    panelRef.current.contains(nodo) || botonMenuRef.current.contains(nodo);

  useEffect(() => {
    if (!menuAbierto) return undefined;

    panelRef.current.querySelector('a').focus();

    const cerrar = () => setMenuAbierto(false);
    const alPresionarTecla = (e) => {
      if (e.key !== 'Escape') return;
      cerrar();
      botonMenuRef.current.focus();
    };
    const alTocar = (e) => {
      if (!estaEnElMenu(e.target)) cerrar();
    };
    // Tocar un iframe (el mapa) no llega al documento: solo sale de la ventana.
    const alSalirDeLaVentana = () => {
      if (document.activeElement.tagName === 'IFRAME') cerrar();
    };
    const pantallaGrande = window.matchMedia(PANTALLA_GRANDE);
    const alCambiarTamano = (e) => {
      if (e.matches) cerrar();
    };

    document.addEventListener('keydown', alPresionarTecla);
    document.addEventListener('pointerdown', alTocar, true);
    window.addEventListener('blur', alSalirDeLaVentana);
    pantallaGrande.addEventListener('change', alCambiarTamano);

    return () => {
      document.removeEventListener('keydown', alPresionarTecla);
      document.removeEventListener('pointerdown', alTocar, true);
      window.removeEventListener('blur', alSalirDeLaVentana);
      pantallaGrande.removeEventListener('change', alCambiarTamano);
    };
  }, [menuAbierto]);

  // Sin destino (`relatedTarget`) no se cierra: Safari no enfoca los botones al
  // tocarlos y el mismo toque volvería a abrir el panel.
  const alPerderFoco = (e) => {
    if (e.relatedTarget && !estaEnElMenu(e.relatedTarget)) {
      setMenuAbierto(false);
    }
  };

  const irAInicio = (e) => {
    if (esClicNormal(e)) {
      e.preventDefault();
      if (deporteAbierto) {
        irASeccion('hero-placeholder');
      } else {
        const prefiereReducido =
          typeof window !== 'undefined' &&
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({
          top: 0,
          behavior: prefiereReducido ? 'auto' : 'smooth',
        });
      }
    }
  };

  const manejarSeccion = (id) => (e) => {
    setMenuAbierto(false);
    if (esClicNormal(e)) {
      e.preventDefault();
      irASeccion(id);
    }
  };

  let fondo = 'solida';
  if (deporteAbierto) fondo = 'reserva';
  else if (sobreHero && !menuAbierto) fondo = 'sobre-video';

  return (
    <header
      className={`site-header site-header--${
        visible || menuAbierto ? 'visible' : 'hidden'
      } site-header--${fondo}`}
    >
      <div className="site-header__barra">
        <nav
          id={ID_PANEL}
          ref={panelRef}
          className={`site-header__nav${
            menuAbierto ? ' site-header__nav--abierta' : ''
          }`}
          aria-label="Principal"
          onBlur={alPerderFoco}
        >
          <ul className="site-header__enlaces">
            {SECCIONES.map(({ id, texto }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="site-header__enlace"
                  onClick={manejarSeccion(id)}
                >
                  {texto}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <a
          href="#hero-placeholder"
          className="site-header__marca"
          onClick={irAInicio}
        >
          <LogoSportify className="site-header__logo" />
          <span className="show-for-sr">Sportify</span>
        </a>

        <div className="site-header__acciones">
          <button
            type="button"
            ref={botonMisReservasRef}
            className="site-header__btn-mis-reservas"
            onClick={() => setMisReservasAbierto(true)}
            aria-label="Mis reservas"
          >
            <Ticket
              size={20}
              className="site-header__icono-reservas"
              aria-hidden="true"
            />
            <span className="site-header__texto-reservas">Mis reservas</span>
          </button>
          <a
            href={rutaReserva(DEPORTES[0].slug)}
            className="site-header__reservar"
            aria-current={deporteAbierto ? 'page' : undefined}
            onClick={irACanchas}
          >
            Reservar
          </a>
          <button
            type="button"
            ref={botonMenuRef}
            className="site-header__menu"
            aria-expanded={menuAbierto}
            aria-controls={ID_PANEL}
            aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setMenuAbierto((abierto) => !abierto)}
            onBlur={alPerderFoco}
          >
            {menuAbierto ? (
              <X size={24} aria-hidden="true" />
            ) : (
              <Menu size={24} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {typeof document !== 'undefined' &&
        createPortal(
          <MisReservas
            abierto={misReservasAbierto}
            onCerrar={() => setMisReservasAbierto(false)}
            botonDisparadorRef={botonMisReservasRef}
          />,
          document.body
        )}
    </header>
  );
}

export default Navbar;
