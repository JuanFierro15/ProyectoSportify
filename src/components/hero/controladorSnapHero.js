import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import {
  REPOSO_HERO,
  TOLERANCIA_REPOSO,
  accionPorGesto,
  enFinalDeTramo,
  enReposoDeTramo,
  finalDeTramo,
  indiceEnHueco,
  indiceHeroEnZona,
  puedeDesplazarAncestro,
  puntoEstableMasCercano,
  reposoDeTramo,
} from '../../lib/modoHero';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

const TOLERANCIA_SCROLL_EXTERNO = 4;
const MARGEN_FIN_VIDEO = 0.05;
const UMBRAL_SEEK = 0.25;
const VENTANA_GESTO_WHEEL_MS = 250;
const DURACION_REPOSAR = 0.4;
const DURACION_DESLIZAMIENTO = 0.8;
const DURACION_REBOBINADO = 1.1;
const DURACION_SALIDA_HUECO = 0.65;
// Un temblor del dedo al soltar no cambia el sentido.
const HOLGURA_SENTIDO_PX = 10;
const CLASE_FRENO_INERCIA = 'frena-inercia';

const TECLAS_SCROLL = new Set([
  'ArrowDown',
  'ArrowUp',
  'PageDown',
  'PageUp',
  'Home',
  'End',
  ' ',
]);

const registros = [];
let listenersActivos = false;

let reproduciendo = null;
let tween = null;
let heroDestino = null;
let limpiarListenersVideo = null;
let ultimaYEscrita = 0;
let autoActivo = false;
// Con el dedo manda el scroll nativo: el gesto no se intercepta y dentro de un
// hero nada lo acomoda; solo se sale del hueco entre dos secciones.
let entradaTactil = false;
let dedoAbajo = false;
let yToque = 0;
// La página se mueve por el gesto (dedo o inercia), no por un enlace.
let gestoMueve = false;
let direccionToque = 1;
let yReferencia = 0;
let ultimoWheelMs = 0;
let ultimaDireccionWheel = 0;

function herosOrdenados() {
  return [...registros].sort((a, b) => a.st.start - b.st.start);
}

function esCampoEditable(target) {
  if (!target || typeof target !== 'object') return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName?.toUpperCase();
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

const SELECTOR_ZONAS_EXCLUIDAS = '.chatbot, dialog[open], [role="dialog"]';
const SELECTOR_CONTROLES_ESPACIO =
  'button, summary, [role="button"], [role="tab"], [role="menuitem"], [role="checkbox"], [role="radio"], [role="switch"]';
const SELECTOR_CONTROLES_CLIC = `a[href], input, select, textarea, label, ${SELECTOR_CONTROLES_ESPACIO}`;

function elementoDeObjetivo(target) {
  if (!target || typeof target !== 'object') return null;
  if (target.nodeType === 1) return target;
  return target.parentElement || null;
}

function coincideConSelector(target, selector) {
  const el = elementoDeObjetivo(target);
  return Boolean(el && typeof el.closest === 'function' && el.closest(selector));
}

function debeIgnorarObjetivo(target, dir) {
  const el = elementoDeObjetivo(target);
  if (!el || typeof el.closest !== 'function') return false;
  if (el.closest(SELECTOR_ZONAS_EXCLUIDAS)) return true;

  const ancestros = [];
  let nodo = el;
  while (nodo && nodo !== document.body && nodo !== document.documentElement) {
    if (nodo.nodeType === 1) {
      const { overflowY } = getComputedStyle(nodo);
      if (overflowY === 'auto' || overflowY === 'scroll') {
        ancestros.push({
          overflowY,
          scrollTop: nodo.scrollTop,
          scrollHeight: nodo.scrollHeight,
          clientHeight: nodo.clientHeight,
        });
      }
    }
    nodo = nodo.parentElement;
  }
  return puedeDesplazarAncestro(ancestros, dir);
}

function destinoEventos() {
  const el = document.getElementById('eventos');
  if (!el) return null;
  const top = el.getBoundingClientRect().top + window.scrollY;
  const margen = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  return top - margen;
}

function contextoZona() {
  const ordenados = herosOrdenados();
  if (ordenados.length === 0) {
    return { ordenados, tramos: [], eventosY: null, zonaFin: null };
  }
  const tramos = ordenados.map((h) => h.st);
  const eventosY = destinoEventos();
  const zonaFin =
    eventosY !== null ? eventosY : tramos[tramos.length - 1].end + 1;
  return { ordenados, tramos, eventosY, zonaFin };
}

function finAuto() {
  tween = null;
  heroDestino = null;
  autoActivo = false;
  ultimaYEscrita = 0;
}

function cancelar({ pausar = true } = {}) {
  if (tween) {
    tween.kill();
    tween = null;
  }
  if (limpiarListenersVideo) {
    limpiarListenersVideo();
  }
  if (pausar && reproduciendo) {
    reproduciendo.video?.pause();
  }
  reproduciendo = null;
  finAuto();
}

function reiniciarEstado() {
  cancelar({ pausar: false });
  entradaTactil = false;
  dedoAbajo = false;
  yToque = 0;
  gestoMueve = false;
  direccionToque = 1;
  yReferencia = 0;
  document.documentElement.classList.remove(CLASE_FRENO_INERCIA);
  ultimoWheelMs = 0;
  ultimaDireccionWheel = 0;
}

function pausarEnReposo(hero) {
  const video = hero?.video;
  if (!video) return;
  video.pause();
  const dur = video.duration;
  if (Number.isFinite(dur) && dur > 0) {
    const t = REPOSO_HERO * dur;
    if (Math.abs(video.currentTime - t) > UMBRAL_SEEK) {
      video.currentTime = t;
    }
  }
}

function asentarEnDestino(destino, puntoDestino) {
  if (!destino) return;
  if (puntoDestino === 'final') {
    destino.video?.pause();
    return;
  }
  pausarEnReposo(destino);
}

function deslizarA(
  y,
  duracion,
  destino = null,
  { puntoDestino = 'inicio', ease = 'power2.inOut' } = {}
) {
  if (tween) {
    tween.kill();
    tween = null;
  }
  autoActivo = true;
  heroDestino = destino;

  const reducir =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducir) {
    ultimaYEscrita = y;
    window.scrollTo(0, y);
    ScrollTrigger.update();
    asentarEnDestino(destino, puntoDestino);
    finAuto();
    return;
  }

  tween = gsap.to(window, {
    scrollTo: { y, autoKill: true, onAutoKill: cancelar },
    duration: duracion,
    ease,
    onComplete: () => {
      // Al llegar, el gesto queda cumplido: lo que se mueva después no es suyo.
      gestoMueve = false;
      asentarEnDestino(destino, puntoDestino);
      finAuto();
    },
  });
}

function heroSiguiente(hero) {
  const ordenados = herosOrdenados();
  const indice = ordenados.indexOf(hero);
  return indice >= 0 ? (ordenados[indice + 1] ?? null) : null;
}

function precargarSiguiente(hero) {
  const siguiente = heroSiguiente(hero);
  if (siguiente?.video && siguiente.video.preload !== 'auto') {
    siguiente.video.preload = 'auto';
  }
}

/** Hacia abajo: el reposo del hero que sigue o, tras el último, `#eventos`. */
function destinoSiguiente(hero) {
  const siguiente = heroSiguiente(hero);
  const y = siguiente ? reposoDeTramo(siguiente.st) : destinoEventos();
  return { siguiente, y };
}

function irAlSiguiente(hero) {
  const { siguiente, y } = destinoSiguiente(hero);

  if (y === null) {
    finAuto();
    return;
  }

  deslizarA(y, DURACION_DESLIZAMIENTO, siguiente, {
    puntoDestino: 'inicio',
  });
}

function alTerminar(hero) {
  if (reproduciendo !== hero) return;
  reproduciendo = null;
  irAlSiguiente(hero);
}

function reproducir(hero) {
  const { video } = hero;
  const dur = video?.duration;
  if (!Number.isFinite(dur) || dur <= 0) {
    irAlSiguiente(hero);
    return;
  }

  const t = hero.progresoObjetivo() * dur;
  if (t >= dur - MARGEN_FIN_VIDEO) {
    irAlSiguiente(hero);
    return;
  }

  if (video.ended || Math.abs(video.currentTime - t) > UMBRAL_SEEK) {
    video.currentTime = t;
  }

  if (limpiarListenersVideo) {
    limpiarListenersVideo();
  }

  autoActivo = true;
  reproduciendo = hero;
  ultimaYEscrita = window.scrollY;

  const alAcabar = () => {
    limpiarListenersVideo?.();
    alTerminar(hero);
  };
  const alError = () => {
    if (reproduciendo !== hero) return;
    cancelar();
    irAlSiguiente(hero);
  };
  video.addEventListener('ended', alAcabar, { once: true });
  // Con hijos <source>, un fallo de carga dispara `error` en el <source>
  // mientras el navegador elige la fuente, antes de tener metadatos; ese caso
  // lo cubre la comprobación de `duration` al inicio de `reproducir` (sin
  // duración finita mayor que 0 pasa a `irAlSiguiente` sin llamar a `play()`),
  // y los errores posteriores (red o decodificación) llegan al <video>.
  video.addEventListener('error', alError, { once: true });
  limpiarListenersVideo = () => {
    video.removeEventListener('ended', alAcabar);
    video.removeEventListener('error', alError);
    limpiarListenersVideo = null;
  };

  const promesa = video.play();
  precargarSiguiente(hero);
  if (promesa && typeof promesa.catch === 'function') {
    promesa.catch(() => {
      if (reproduciendo === hero) {
        cancelar();
        irAlSiguiente(hero);
      }
    });
  }
}

function accionParaHeroEnY(dir, ordenados, indiceHero, y) {
  const hero = ordenados[indiceHero];
  const punto = enReposoDeTramo(y, hero.st)
    ? 'inicio'
    : enFinalDeTramo(y, hero.st)
      ? 'final'
      : 'otro';
  const reposoY = reposoDeTramo(hero.st);
  const largo = hero.st.end - hero.st.start;
  const pasadoReposo =
    reposoY !== null && largo > 0 && y > reposoY + TOLERANCIA_REPOSO * largo;

  return accionPorGesto({
    direccion: dir,
    punto,
    pasadoReposo,
    reproduciendo: Boolean(reproduciendo),
    animando: Boolean(tween),
    indiceHero,
    totalHeros: ordenados.length,
  });
}

function ejecutarAccion(accion, ordenados, indiceHero) {
  const hero = ordenados[indiceHero];
  if (accion === 'reproducir') {
    reproducir(hero);
  } else if (accion === 'siguiente_inicio') {
    irAlSiguiente(hero);
  } else if (accion === 'anterior_final') {
    const anterior = ordenados[indiceHero - 1];
    const finalPrev = anterior ? finalDeTramo(anterior.st) : null;
    if (finalPrev !== null) {
      deslizarA(finalPrev, DURACION_DESLIZAMIENTO, anterior, {
        puntoDestino: 'final',
      });
    }
  } else if (accion === 'rebobinar') {
    const reposoY = reposoDeTramo(hero.st);
    if (reposoY !== null) {
      deslizarA(reposoY, DURACION_REBOBINADO, hero, {
        puntoDestino: 'inicio',
      });
    }
  } else if (accion === 'cancelar_y_reposar') {
    cancelar();
    const reposoY = reposoDeTramo(hero.st);
    if (reposoY !== null) {
      deslizarA(reposoY, DURACION_REPOSAR, hero, {
        puntoDestino: 'inicio',
      });
    }
  } else if (accion === 'reposar') {
    const reposoY = reposoDeTramo(hero.st);
    if (reposoY !== null) {
      deslizarA(reposoY, DURACION_REPOSAR, hero, {
        puntoDestino: 'inicio',
      });
    }
  }
}

function esMismoGestoWheel(dir) {
  const ahora = Date.now();
  if (
    ultimoWheelMs > 0 &&
    ahora - ultimoWheelMs <= VENTANA_GESTO_WHEEL_MS &&
    dir === ultimaDireccionWheel
  ) {
    ultimoWheelMs = ahora;
    return true;
  }
  ultimoWheelMs = ahora;
  ultimaDireccionWheel = dir;
  return false;
}

function alTick() {
  vigilarToque();
  if (!reproduciendo) return;
  if (Math.abs(window.scrollY - ultimaYEscrita) > TOLERANCIA_SCROLL_EXTERNO) {
    cancelar();
    return;
  }
  const { video, st } = reproduciendo;
  const dur = video?.duration;
  if (!Number.isFinite(dur) || dur <= 0 || !st) return;
  const y = st.start + (video.currentTime / dur) * (st.end - st.start);
  ultimaYEscrita = y;
  window.scrollTo(0, y);
}

function cancelarSiActivo() {
  if (reproduciendo || tween) {
    cancelar();
  }
}

function alClick(e) {
  // El clic que acompaña a un toque fuera de los controles no detiene la salida
  // del hueco que acaba de reanudarse al soltar.
  if (entradaTactil && !coincideConSelector(e.target, SELECTOR_CONTROLES_CLIC)) {
    return;
  }
  cancelarSiActivo();
}

function alPointerDown(e) {
  // Arrastrar la barra de desplazamiento en un portátil táctil.
  if (e.pointerType === 'mouse') entradaTactil = false;
  cancelarSiActivo();
}

function entrarDesdeEventos(ordenados) {
  if (tween) return;
  const ultimo = ordenados[ordenados.length - 1];
  const finalUltimo = ultimo ? finalDeTramo(ultimo.st) : null;
  if (finalUltimo !== null) {
    deslizarA(finalUltimo, DURACION_DESLIZAMIENTO, ultimo, {
      puntoDestino: 'final',
    });
  }
}

function alWheel(e) {
  if (e.ctrlKey) return;
  if (esCampoEditable(e.target)) return;
  entradaTactil = false;

  const dir = e.deltaY > 0 ? 1 : e.deltaY < 0 ? -1 : 0;
  if (dir === 0) return;

  const { ordenados, tramos, eventosY, zonaFin } = contextoZona();
  if (ordenados.length === 0) return;

  const y = window.scrollY;
  const indiceHero = indiceHeroEnZona(y, tramos, zonaFin);

  if (indiceHero >= 0) {
    const accion = accionParaHeroEnY(dir, ordenados, indiceHero, y);
    if (accion === null) return;
    if (debeIgnorarObjetivo(e.target, dir)) return;

    e.preventDefault();
    if (esMismoGestoWheel(dir)) return;
    ejecutarAccion(accion, ordenados, indiceHero);
    return;
  }

  if (dir === -1 && eventosY !== null && y >= zonaFin) {
    const deltaPx =
      e.deltaMode === 1
        ? e.deltaY * 40
        : e.deltaMode === 2
          ? e.deltaY * window.innerHeight
          : e.deltaY;

    if (y === zonaFin || y + deltaPx < zonaFin) {
      if (debeIgnorarObjetivo(e.target, dir)) return;
      e.preventDefault();
      if (esMismoGestoWheel(dir)) return;
      entrarDesdeEventos(ordenados);
    }
  }
}

function alTouchStart() {
  entradaTactil = true;
  dedoAbajo = true;
  gestoMueve = false;
  yToque = window.scrollY;
  yReferencia = yToque;
  cancelarSiActivo();

  // Con el dedo no hay reproducción que precargue el video siguiente. Fuera de
  // la zona el índice es -1 y no hay siguiente.
  const { ordenados, tramos, zonaFin } = contextoZona();
  const indice = indiceHeroEnZona(window.scrollY, tramos, zonaFin);
  precargarSiguiente(ordenados[indice]);
}

function direccionDeTecla(e) {
  if (e.key === 'ArrowDown' || e.key === 'PageDown') return 1;
  if (e.key === 'ArrowUp' || e.key === 'PageUp') return -1;
  if (e.key === ' ') return e.shiftKey ? -1 : 1;
  return 0;
}

function alPresionarTecla(e) {
  if (e.defaultPrevented) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (esCampoEditable(e.target)) return;
  if (coincideConSelector(e.target, SELECTOR_ZONAS_EXCLUIDAS)) return;
  if (!TECLAS_SCROLL.has(e.key)) return;
  if (e.key === ' ' && coincideConSelector(e.target, SELECTOR_CONTROLES_ESPACIO)) {
    return;
  }
  entradaTactil = false;

  const dir = direccionDeTecla(e);
  if (dir === 0) {
    if (reproduciendo || tween) {
      cancelar();
    }
    return;
  }

  if (debeIgnorarObjetivo(e.target, dir)) return;

  const { ordenados, tramos, eventosY, zonaFin } = contextoZona();
  if (ordenados.length === 0) return;

  const y = window.scrollY;
  const indiceHero = indiceHeroEnZona(y, tramos, zonaFin);

  if (indiceHero >= 0) {
    const accion = accionParaHeroEnY(dir, ordenados, indiceHero, y);
    if (accion === null) return;

    e.preventDefault();
    ejecutarAccion(accion, ordenados, indiceHero);
    return;
  }

  if (
    dir === -1 &&
    eventosY !== null &&
    y >= zonaFin &&
    (y === zonaFin ||
      (e.key === 'PageUp' && y - (window.innerHeight || 0) < zonaFin))
  ) {
    e.preventDefault();
    entrarDesdeEventos(ordenados);
    return;
  }

  if (reproduciendo || tween) {
    cancelar();
  }
}

/** Invierte el sentido solo si el movimiento en contra supera la holgura. */
function seguirSentido(y) {
  if (direccionToque === 1) yReferencia = Math.max(yReferencia, y);
  else yReferencia = Math.min(yReferencia, y);
  if ((yReferencia - y) * direccionToque > HOLGURA_SENTIDO_PX) {
    direccionToque = -direccionToque;
    yReferencia = y;
  }
}

/**
 * Corta la inercia nativa, que si no pelea con el deslizamiento. Usa una clase y
 * no `style.overflow`, que los diálogos guardan y restauran.
 */
function frenarInercia() {
  const { classList } = document.documentElement;
  classList.add(CLASE_FRENO_INERCIA);
  requestAnimationFrame(() =>
    requestAnimationFrame(() => classList.remove(CLASE_FRENO_INERCIA))
  );
}

/** Con el dedo solo se acomoda el hueco entre dos secciones, hacia donde iba. */
function salirDelHueco() {
  const { ordenados, tramos, zonaFin } = contextoZona();
  const hero = ordenados[indiceEnHueco(window.scrollY, tramos, zonaFin)];
  if (!hero) return;

  const baja = direccionToque === 1;
  const { siguiente: destino, y } = baja
    ? destinoSiguiente(hero)
    : { siguiente: hero, y: finalDeTramo(hero.st) };

  if (gestoMueve) frenarInercia();
  deslizarA(y, DURACION_SALIDA_HUECO, destino, {
    puntoDestino: baja ? 'inicio' : 'final',
    ease: 'power2.out',
  });
}

/** Sigue el gesto en cada cuadro y saca del hueco a la inercia. */
function vigilarToque() {
  if (!entradaTactil || autoActivo) return;
  const y = window.scrollY;
  if (dedoAbajo && y !== yToque) gestoMueve = true;
  if (!gestoMueve) return;
  seguirSentido(y);
  if (!dedoAbajo) salirDelHueco();
}

function alSoltar(e) {
  if (e.touches?.length > 0) return;
  vigilarToque();
  dedoAbajo = false;
  if (!autoActivo) salirDelHueco();
}

function alDetenerse() {
  if (autoActivo) return;
  if (entradaTactil) {
    if (dedoAbajo) {
      // Quieta bajo el dedo: solo un movimiento posterior puede dejar inercia.
      gestoMueve = false;
      yToque = window.scrollY;
      return;
    }
    // Respaldo del hueco, solo para el movimiento que empezó con el dedo.
    if (!gestoMueve) return;
    salirDelHueco();
    if (!autoActivo) gestoMueve = false;
    return;
  }

  const { ordenados, tramos, zonaFin } = contextoZona();
  if (ordenados.length === 0) return;

  const y = window.scrollY;
  if (y < tramos[0].start || y >= zonaFin) return;

  const cercano = puntoEstableMasCercano(y, tramos);
  if (!cercano) return;

  const heroCercano = ordenados[cercano.indice];
  if (
    (cercano.punto === 'inicio' && enReposoDeTramo(y, heroCercano.st)) ||
    (cercano.punto === 'final' && enFinalDeTramo(y, heroCercano.st))
  ) {
    return;
  }

  deslizarA(cercano.y, DURACION_REPOSAR, heroCercano, {
    puntoDestino: cercano.punto,
  });
}

function instalarListeners() {
  if (listenersActivos) return;
  listenersActivos = true;
  reiniciarEstado();
  window.addEventListener('wheel', alWheel, { passive: false });
  window.addEventListener('pointerdown', alPointerDown, { passive: true });
  window.addEventListener('click', alClick, {
    capture: true,
    passive: true,
  });
  window.addEventListener('touchstart', alTouchStart, { passive: true });
  window.addEventListener('touchend', alSoltar, { passive: true });
  window.addEventListener('touchcancel', alSoltar, { passive: true });
  window.addEventListener('keydown', alPresionarTecla);
  ScrollTrigger.addEventListener('scrollEnd', alDetenerse);
  gsap.ticker.add(alTick);
}

function quitarListeners() {
  if (!listenersActivos) return;
  listenersActivos = false;
  window.removeEventListener('wheel', alWheel, { passive: false });
  window.removeEventListener('pointerdown', alPointerDown);
  window.removeEventListener('click', alClick, { capture: true });
  window.removeEventListener('touchstart', alTouchStart);
  window.removeEventListener('touchend', alSoltar);
  window.removeEventListener('touchcancel', alSoltar);
  window.removeEventListener('keydown', alPresionarTecla);
  ScrollTrigger.removeEventListener('scrollEnd', alDetenerse);
  gsap.ticker.remove(alTick);
}

/** Indica si la última entrada del usuario fue con el dedo. */
export function ultimaEntradaTactil() {
  return entradaTactil;
}

/**
 * Registra un hero en el controlador compartido del modo snap.
 * Devuelve la función para desregistrarlo en el cleanup.
 */
export function registrarHeroSnap({ seccion, video, st, progresoObjetivo }) {
  const registro = { seccion, video, st, progresoObjetivo };
  registros.push(registro);
  if (registros.length === 1) {
    instalarListeners();
  }

  let desregistrado = false;
  return () => {
    if (desregistrado) return;
    desregistrado = true;

    if (reproduciendo === registro || heroDestino === registro) {
      cancelar({ pausar: false });
    }

    const indice = registros.indexOf(registro);
    if (indice !== -1) {
      registros.splice(indice, 1);
    }

    if (registros.length === 0) {
      quitarListeners();
      reiniciarEstado();
    }
  };
}

/**
 * Lleva la página al punto de reposo del hero de `seccion`, donde su texto se
 * ve. Se usa cuando el foco del teclado entra a un hero con el texto oculto.
 */
export function mostrarHeroEnfocado(seccion) {
  const hero = registros.find((r) => r.seccion === seccion);
  const y = hero ? reposoDeTramo(hero.st) : null;
  if (y === null) return false;
  cancelar();
  window.scrollTo(0, y);
  ScrollTrigger.update();
  pausarEnReposo(hero);
  return true;
}

/** Indica si el hero de `seccion` se está reproduciendo en el controlador snap. */
export function heroEstaReproduciendo(seccion) {
  return Boolean(seccion && reproduciendo?.seccion === seccion);
}

/**
 * Cancela la reproducción solo si es la del hero de `seccion`. Se usa antes de
 * recargar su video, que ya no emitiría `ended`.
 */
export function cancelarReproduccionDe(seccion) {
  if (heroEstaReproduciendo(seccion)) cancelar();
}
