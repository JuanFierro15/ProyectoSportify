import puppeteer from 'puppeteer-core';
const [url, dir] = process.argv.slice(2); const esp = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
let mal = 0; const T = [[320, 640], [360, 740], [390, 844], [640, 900], [641, 900], [768, 1024], [844, 390], [667, 375], [1024, 480]];
await Promise.all(['', 'reservar/padel'].map(async (ruta) => {
  const p = await b.newPage(); await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true }); await p.goto(url + ruta, { waitUntil: 'load' }); await esp(1200);
  for (const [w, h] of T) {
    await p.setViewport({ width: w, height: h, isMobile: true, hasTouch: true }); await esp(500); await p.evaluate(() => scrollTo(0, 0)); await esp(400);
    const r = await p.evaluate(() => { const R = (e) => e.getBoundingClientRect(); const c = [...document.querySelectorAll('.site-header .menu a, .site-header .menu button')].map((e) => { const x = R(e); return [Math.round(x.top), Math.round(x.width), Math.round(x.height), x.left >= 0 && x.right <= innerWidth]; }); const hd = R(document.querySelector('.site-header')); const t = document.querySelector('.deporte-hero__eyebrow'); const cta = document.querySelector('.deporte-hero__cta'); return { alto: Math.round(hd.height), filas: new Set(c.map((x) => x[0])).size, minAlto: Math.min(...c.map((x) => x[2])), misAncho: c[4][1], dentro: c.every((x) => x[3]), desborda: document.documentElement.scrollWidth > innerWidth, texto: t && Math.round(R(t).top), cta: cta && [Math.round(R(cta).height), Math.round(R(cta).bottom)], h1: document.querySelectorAll('h1').length }; });
    const ok = r.alto <= (w <= 640 ? 104 : 70) && r.minAlto >= 44 && r.misAncho >= 44 && r.dentro && !r.desborda && r.h1 === 1 && (r.texto === null || r.texto >= r.alto) && (!r.cta || (r.cta[0] >= 43.5 && r.cta[1] <= h)); if (!ok) mal++;
    console.log(ok ? 'OK   ' : 'FALLA', ruta || 'inicio', `${w}x${h}`, JSON.stringify(r));
    if (!ruta && [390, 844, 768].includes(w)) await p.screenshot({ path: `${dir}/inicio-${w}.png` });
  }
  if (!ruta) { await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true }); await esp(300); await p.evaluate(() => document.querySelector('.site-header__btn-mis-reservas').click()); await esp(600); await p.evaluate(() => { const f = document.querySelector('dialog form, .mis-reservas form'); [...document.querySelectorAll('.mis-reservas__btn-buscar')][0]?.click(); }); await esp(400); console.log('Mis reservas:', JSON.stringify(await p.evaluate(() => { const i = document.querySelector('.mis-reservas__input'), e = document.querySelector('.mis-reservas .form-error, .form-error.is-visible'); return { ejemplo: getComputedStyle(i, '::placeholder').color, separacion: e && Math.round(e.getBoundingClientRect().top - i.getBoundingClientRect().bottom) }; }))); await p.screenshot({ path: `${dir}/misreservas.png` }); }
}));
await b.close(); process.exitCode = mal ? 1 : 0;
