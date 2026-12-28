import puppeteer from 'puppeteer-core';
const [url, modo] = process.argv.slice(2);
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
  args: ['--autoplay-policy=no-user-gesture-required'],
});
let fallas = 0;
const ok = (n, c, d = '') => { if (!c) fallas++; console.log(`${c ? 'OK   ' : 'FALLA'} ${n} ${d}`); };
try {
  const movil = modo === 'movil';
  const p = await b.newPage();
  await p.setViewport(movil
    ? { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
    : { width: 1440, height: 900 });
  const errores = [];
  p.on('pageerror', (e) => errores.push(e.message));
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForFunction(() => [...document.querySelectorAll('.deporte-hero video')].every((v) => v.duration > 0), { timeout: 60000 });
  await espera(1500);
  const estado = () => p.evaluate(() => {
    const vs = [...document.querySelectorAll('.deporte-hero video')];
    return {
      y: Math.round(scrollY),
      ev: Math.round(document.getElementById('eventos').getBoundingClientRect().top + scrollY),
      t: vs.map((v) => +v.currentTime.toFixed(2)),
      pausa: vs.every((v) => v.paused),
      precarga: vs.map((v) => v.preload),
    };
  });
  // Quieto: 30 cuadros y 450 ms seguidos sin que cambie el scroll ni se reproduzca un video.
  const quieto = async (ms = 450) => {
    await p.evaluate((ms) => new Promise((fin) => {
      const vs = [...document.querySelectorAll('.deporte-hero video')];
      let y = scrollY, t0 = performance.now(), n = 0; const tope = t0 + 20000;
      const f = (t) => {
        if (scrollY !== y || vs.some((v) => !v.paused)) { y = scrollY; t0 = t; n = 0; } else n++;
        if ((n >= 30 && t - t0 >= ms) || t > tope) fin(); else requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    }), ms);
    return estado();
  };
  if (movil) {
    const c = await p.createCDPSession();
    // Toque crudo: el gesto sintético no entrega touchmove si la página lo previene.
    const dedo = async (dy, { inercia = false } = {}) => {
      const y0 = dy < 0 ? 700 : 200, pasos = Math.max(4, Math.round(Math.abs(dy) / 40));
      const ev = (type, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: y === undefined ? [] : [{ x: 60, y }] });
      await ev('touchStart', y0);
      for (let i = 1; i <= pasos; i++) { await ev('touchMove', y0 + (dy * i) / pasos); await espera(12); }
      if (!inercia) { for (let i = 0; i < 3; i++) { await espera(50); await ev('touchMove', y0 + dy); } }
      await ev('touchEnd');
    };
    await p.evaluate(() => { window.__plays = 0; const o = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__plays++; return o.call(this); }; });
    const a0 = await estado();
    await dedo(-120); await espera(100);
    const a1 = await estado(); await espera(1800); const a2 = await estado();
    ok('arrastre corto mueve lo que mueve el dedo', a1.y - a0.y > 80 && a1.y - a0.y <= 125, `${a0.y} -> ${a1.y}`);
    ok('al soltar no se mueve sola', a1.y === a2.y, `${a1.y} -> ${a2.y}`);
    ok('el video avanza con el dedo', a2.t[0] > a0.t[0], `${a0.t[0]} -> ${a2.t[0]}`);
    ok('precarga el siguiente y no el tercero', a2.precarga[1] === 'auto' && a2.precarga[2] !== 'auto', a2.precarga.join());
    await dedo(60); const r1 = await estado(); await espera(1200); const r2 = await estado();
    ok('hacia arriba retrocede el video y queda quieto', r2.t[0] < a2.t[0] && r1.y === r2.y, `${a2.t[0]} -> ${r2.t[0]}`);
    const H = await p.evaluate(() => { const hs = [...document.querySelectorAll('.deporte-hero')], ev = document.getElementById('eventos').getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(document.getElementById('eventos')).scrollMarginTop) || 0); const sp = hs.map((h) => { const e = h.closest('.pin-spacer'); const t = e.getBoundingClientRect().top + scrollY; return [t, t + e.offsetHeight - h.offsetHeight]; }); return sp.map(([, f], i) => [f, i < 2 ? sp[i + 1][0] : ev]); });
    const enHueco = (y) => H.some(([a, z]) => y > a + 1 && y < z - 1);
    let paradas = 0, movidas = 0, e = r2;
    for (let i = 0; i < 15 && e.y < e.ev; i++) { await dedo(-500); const s1 = await estado(); await espera(900); e = await estado(); paradas++; if (enHueco(e.y) || (e.y !== s1.y && !enHueco(s1.y))) movidas++; }
    ok('recorre los tres heros hasta Eventos', e.y >= e.ev, `${paradas} gestos, y=${e.y}, eventos=${e.ev}`);
    ok('ninguna parada queda entre dos secciones ni se mueve dentro de un hero (bajando)', movidas === 0, `${movidas}`);
    movidas = 0;
    for (let i = 0; i < 15 && e.y > 0; i++) { await dedo(500); const s1 = await estado(); await espera(900); e = await estado(); if (enHueco(e.y) || (e.y !== s1.y && !enHueco(s1.y))) movidas++; }
    ok('vuelve hasta arriba', e.y === 0, `y=${e.y}`);
    ok('ninguna parada queda entre dos secciones ni se mueve dentro de un hero (subiendo)', movidas === 0, `${movidas}`);
    await dedo(-500, { inercia: true });
    const f1 = await quieto(); await espera(1500); const f2 = await estado();
    ok('deslizamiento rápido con inercia termina fuera del hueco y queda quieto', f1.y > 300 && f1.y === f2.y && !enHueco(f1.y), `${f1.y} -> ${f2.y}`);
    ok('ningún video se reprodujo con el dedo', (await p.evaluate(() => window.__plays)) === 0);
    await p.evaluate(() => scrollTo(0, 0)); await espera(500);
    await dedo(-200); await espera(500);
    const m0 = await estado();
    await p.mouse.move(195, 400); await p.mouse.wheel({ deltaY: 120 });
    const m1 = await quieto(1000);
    ok('tocar y luego rueda: vuelve el comportamiento de PC', m1.y > m0.y + 200 && (await p.evaluate(() => window.__plays)) === 1, `${m0.y} -> ${m1.y}`);
    await p.evaluate(() => scrollTo(0, 0)); await espera(800);
    await dedo(-40); await espera(300);
    await p.tap('.deporte-hero__cta'); await espera(1500);
    ok('tocar "Ver canchas" abre la reserva', p.url().includes('/reservar/'), p.url());
  } else {
    const paradas = [];
    const anota = async (n) => { const e = await quieto(); paradas.push(`${n}:${e.y}:${e.t.map((x) => x.toFixed(1)).join('/')}`); };
    await p.mouse.move(700, 450);
    const rueda = async (d) => { await p.mouse.wheel({ deltaY: d }); await espera(300); };
    await anota('inicio');
    for (let i = 0; i < 4; i++) { await rueda(120); await anota('baja'); }
    for (let i = 0; i < 7; i++) { await rueda(-120); await anota('sube'); }
    for (let i = 0; i < 4; i++) { await p.keyboard.press('ArrowDown'); await espera(400); await anota('flecha abajo'); }
    for (let i = 0; i < 3; i++) { await p.keyboard.press('PageUp'); await espera(400); await anota('RePag'); }
    await p.evaluate(() => scrollTo(0, 400)); await espera(400); await anota('scroll externo');
    await rueda(120); await espera(500); await rueda(120); await anota('rueda durante el video');
    await rueda(120); await espera(500); await rueda(-120); await anota('rueda arriba durante el video');
    console.log(paradas.join('\n'));
  }
  ok('sin errores en la página', errores.length === 0, errores.join(' | '));
} finally { await b.close(); }
process.exitCode = fallas ? 1 : 0;
