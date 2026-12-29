// Comportamiento compartido por los tres mockups: logo, iconos, video sincronizado con el deporte y avisos.
{
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const {c,l}=window.LOGO;
$$('[data-logo]').forEach(e=>e.innerHTML=`<svg viewBox="${l.viewBox}" role="img" aria-label="Sportify"><path d="${l.naranja}" fill="${c.naranja}" fill-rule="evenodd"/><path d="${l.verde}" fill="${e.dataset.logo||c.verde}" fill-rule="evenodd"/><path d="${l.palabra}" fill="currentColor" fill-rule="evenodd"/></svg>`);
const I={flecha:'<path d="M5 12h14M13 6l6 6-6 6"/>',ticket:'<path d="M3 9V6h18v3a3 3 0 0 0 0 6v3H3v-3a3 3 0 0 0 0-6zM14 6v2.5M14 11v2M14 15.500V18"/>',chat:'<path d="M21 12a8.500 8.500 0 0 1-12.500 7.500L3 21l1.500-5.500A8.500 8.500 0 1 1 21 12z"/>',menu:'<path d="M4 8h16M4 16h16"/>',pin:'<path d="M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>'};
$$('[data-i]').forEach(e=>e.insertAdjacentHTML('beforeend',`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[e.dataset.i]}</svg>`));

// Tramos del video en segundos: el deporte activo cambia a mitad de cada transición.
const T={padel:[8.83,2.17,0],futbol:[2.17,5.17,2.5],voley:[5.17,8.83,5.5]};
const v=document.querySelector('video'),raiz=document.documentElement,quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
let actual='',fijo='';
function marcar(d){ if(d===actual)return; actual=d; raiz.dataset.dep=d;
  $$('[data-dep]').forEach(b=>{if(b!==raiz){b.classList.toggle('on',b.dataset.dep===d);if(b.matches('button'))b.setAttribute('aria-pressed',b.dataset.dep===d)}});
  document.dispatchEvent(new CustomEvent('deporte',{detail:d})); }
function cuadro(){ const t=v.currentTime;
  const d=t>=T.futbol[0]&&t<T.futbol[1]?'futbol':t>=T.voley[0]&&t<T.voley[1]?'voley':'padel';
  // Si la persona eligió un deporte, el video se queda en ese tramo.
  if(fijo&&d!==fijo){v.currentTime=T[fijo][2];marcar(fijo)}else marcar(d);
  const [a,b]=d==='padel'?[0,2.17]:T[d]; raiz.style.setProperty('--p',Math.min(1,Math.max(0,(t-a)/(b-a))));
  requestAnimationFrame(cuadro); }
$$('button[data-dep]').forEach(b=>b.addEventListener('click',()=>{fijo=b.dataset.dep;v.currentTime=T[fijo][2];marcar(fijo)}));
v.muted=true; if(quieto){v.removeAttribute('autoplay');v.pause();marcar('padel')}else{v.play().catch(()=>{});requestAnimationFrame(cuadro)}

// En el mockup los botones de acción solo explican a dónde llevarían.
const aviso=document.createElement('div');aviso.className='aviso';aviso.setAttribute('role','status');document.body.append(aviso);let q;
document.addEventListener('click',e=>{const b=e.target.closest('[data-va]');if(!b)return;e.preventDefault();aviso.textContent=b.dataset.va;aviso.classList.add('ver');clearTimeout(q);q=setTimeout(()=>aviso.classList.remove('ver'),2600)});
$$('nav a[href^="#"]').forEach(a=>a.addEventListener('click',()=>a.closest('details')?.removeAttribute('open')));
const cab=document.querySelector('.cab');addEventListener('scroll',()=>cab.classList.toggle('baja',scrollY>innerHeight*.75),{passive:true});

// Próximos 7 días reales, la misma ventana que usa la página de reserva.
window.DIAS=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i);return{n:d.getDate(),c:d.toLocaleDateString('es-CO',{weekday:'short'}).replace('.',''),t:i===0?'Hoy':i===1?'Mañana':d.toLocaleDateString('es-CO',{weekday:'long',day:'numeric'})}});
window.HORAS=Array.from({length:13},(_,i)=>{const h=8+i;return `${h%12||12}:00 ${h<12?'a. m.':'p. m.'}`});
}
