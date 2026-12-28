// Barra fija de la reserva, días y botón del evento, a 360 y 390 px.
import puppeteer from 'puppeteer-core';
const [url, cap, soloAncho, soloModo] = process.argv.slice(2); const esp = (ms) => new Promise((r) => setTimeout(r, ms));
let mal = 0; const ok = (c, t, d = '') => { if (!c) mal++; console.log(`${c ? 'ok   ' : 'FALLA'} ${t}${d !== '' ? ' -> ' + (typeof d === 'string' ? d : JSON.stringify(d)) : ''}`); };
const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
const barra = (p) => p.evaluate(() => { const s = document.querySelector('.barra-confirmar'); if (!s) return null; const r = s.getBoundingClientRect(), bt = s.querySelector('button'), rb = bt.getBoundingClientRect(), ch = document.querySelector('.chatbot button').getBoundingClientRect(); return { total: s.querySelector('.barra-confirmar__total').textContent, horas: s.querySelector('.barra-confirmar__horas').textContent, motivo: s.querySelector('.barra-confirmar__motivo')?.textContent ?? null, boton: bt.textContent, altoBoton: Math.round(rb.height), abajo: Math.round(innerHeight - r.bottom), arriba: Math.round(r.top), chatAbajo: Math.round(ch.bottom), alto: getComputedStyle(document.documentElement).getPropertyValue('--alto-barra-inferior'), nombre: s.getAttribute('aria-label') }; });
const horas = (p) => p.$$('#reserva-horario button:not([disabled])');
const toca = async (p, h) => { await h.evaluate((e) => e.scrollIntoView({ block: 'center' })); await esp(250); await h.tap(); await esp(350); };
const escribe = async (p, id, t) => { await p.evaluate((id) => document.getElementById(id).focus({ preventScroll: true }), id); await p.keyboard.type(t); await esp(150); };
const totalResumen = (p) => p.evaluate(() => document.querySelector('.voucher-reserva__valor-total')?.textContent ?? null);
const reservas = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('sportify_reservas_v2') || '{"reservas":[]}').reservas.length);
const sinDesborde = (p) => p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
for (const [w, h] of [[390, 844], [360, 740]].filter((x) => x[0] === Number(soloAncho))) {
  for (const modo of ['cancha', 'cumpleaños'].filter((m) => m.startsWith(soloModo))) {
    console.log(`== ${modo} ${w}x${h}`);
    const ctx = await b.createBrowserContext(); const p = await ctx.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await p.goto(url + 'reservar/padel', { waitUntil: 'load' }); await esp(1200);
    if (modo !== 'cancha') { await p.evaluate(() => [...document.querySelectorAll('.selector-modo button')].find((e) => /cumplea/i.test(e.textContent)).click()); await esp(900); }
    ok(!(await barra(p)), 'sin horas no hay barra');
    if (modo !== 'cancha') {
      const ev = await p.evaluate(() => [...document.querySelectorAll('button')].filter((e) => /^(Agregar al|Quitar del) evento$/.test(e.textContent.trim()) && e.offsetParent).map((e) => `${e.textContent.trim()} ${Math.round(e.getBoundingClientRect().height)}`));
      ok(ev.length && ev.every((t) => Number(t.split(' ').at(-1)) >= 44), 'botón del evento de 44 px', ev);
      if (!(await horas(p)).length) { await p.evaluate(() => [...document.querySelectorAll('button')].find((e) => e.textContent.trim() === 'Agregar al evento' && e.offsetParent)?.click()); await esp(700); }
    }
    // Un día futuro, para tener horas seguidas libres
    await p.evaluate(() => document.querySelectorAll('.selector-dia button:not([disabled])')[2].click()); await esp(500);
    const dias = await p.evaluate(() => [...document.querySelectorAll('.selector-dia__opcion')].map((e) => { const l = e.querySelector('.selector-dia__libres'); return { t: l?.textContent, px: l && parseFloat(getComputedStyle(l).fontSize), corta: l && l.scrollWidth > l.clientWidth + 1 || e.scrollWidth > e.clientWidth + 1, aria: e.getAttribute('aria-label') }; }));
    ok(dias.every((d) => !d.corta && (!d.t || d.px >= 10)), 'días legibles y sin recortar', dias.map((d) => `${d.t} ${d.px}px`).join(' | ')); console.log('      aria:', dias[2].aria);
    const todas = await p.$$eval('#reserva-horario button', (l) => l.map((e) => !e.disabled)); let i0 = todas.findIndex((v, i) => v && todas[i + 1] && todas[i + 2]);
    const hs = await p.$$('#reserva-horario button');
    if (i0 < 0) { ok(false, 'no hay tres horas seguidas'); i0 = todas.indexOf(true); }
    for (let n = 1; n <= 3; n++) { if (n === 3 && modo !== 'cancha') await toca(p, hs[i0]); await toca(p, hs[i0 + n - 1]); const x = await barra(p); const tr = await totalResumen(p); ok(x && x.total === tr && x.boton === 'Continuar', `${n} h: total igual al resumen`, x ? `${x.total} (${x.horas}) resumen ${tr}; ${x.motivo}` : 'sin barra'); if (n === 1 && x) { ok(x.abajo === 0 && x.altoBoton >= 44 && x.chatAbajo <= x.arriba, 'pegada abajo, botón de 44 px y chat encima', { abajo: x.abajo, boton: x.altoBoton, chatHasta: x.chatAbajo, barraDesde: x.arriba, alto: x.alto }); ok(await p.evaluate(() => !document.activeElement.closest('.barra-confirmar')), 'no roba el foco'); } }
    ok(await sinDesborde(p), 'la página no se ensancha'); await p.screenshot({ path: `${cap}/barra-${modo === 'cancha' ? 'cancha' : 'cumple'}-${w}.png` });
    const seguir = async () => { if (!(await barra(p))) { await p.evaluate(() => { document.activeElement.blur(); document.getElementById('reserva-horario').scrollIntoView({ block: 'center' }); }); await esp(500); } await (await p.$('.barra-confirmar button')).tap(); await esp(900); return p.evaluate(() => { const a = document.activeElement, r = a.getBoundingClientRect(), s = document.querySelector('.barra-confirmar')?.getBoundingClientRect(); return { id: a.id, libre: r.top > 0 && r.bottom < (s ? s.top : innerHeight) }; }); };
    if (modo !== 'cancha') { const inv = await p.$eval('#reserva-invitados', (e) => e.value); if (!inv) { const f = await seguir(); ok(f.id === 'reserva-invitados' && f.libre, '«Continuar» lleva a invitados', f); await escribe(p, 'reserva-invitados', '15'); } else console.log('      invitados ya trae', inv); }
    let f = await seguir(); ok(f.id === 'reserva-nombre' && f.libre, '«Continuar» lleva al nombre', f);
    await escribe(p, 'reserva-nombre', 'Ana Prueba'); await escribe(p, 'reserva-telefono', '12');
    f = await seguir(); ok(f.id === 'reserva-telefono' && f.libre, '«Continuar» lleva al teléfono inválido', f);
    ok((await reservas(p)) === 0, 'todavía no guardó nada');
    await p.evaluate(() => document.getElementById('reserva-telefono').select()); await escribe(p, 'reserva-telefono', '3001234567');
    await p.evaluate(() => document.querySelector('.voucher-reserva').scrollIntoView({ block: 'center' })); await esp(500); ok(!(await barra(p)), 'se oculta con el resumen a la vista'); ok(await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--alto-barra-inferior') === ''), 'y quita su alto');
    await p.evaluate(() => { const b = document.body; scrollTo(0, 1e6); }); await esp(500);
    const pie = await p.evaluate(() => { const s = document.querySelector('.barra-confirmar')?.getBoundingClientRect(); const f = document.querySelector('footer'); const u = f && [...f.querySelectorAll('*')].filter((e) => e.offsetParent && !e.children.length).map((e) => e.getBoundingClientRect().bottom); return { barra: s?.top ?? null, pie: u && Math.round(Math.max(...u)) }; }); ok(pie.barra === null || pie.pie === null || pie.pie <= pie.barra, 'no tapa el pie', pie);
    await p.evaluate(() => document.getElementById('reserva-horario').scrollIntoView({ block: 'center' })); await esp(500);
    const x = await barra(p); ok(x?.boton === 'Confirmar' && x.motivo === null, 'con todo listo dice «Confirmar»', x && `${x.boton} ${x.total}`);
    if (x) { await p.screenshot({ path: `${cap}/listo-${modo === 'cancha' ? 'cancha' : 'cumple'}-${w}.png` }); await p.evaluate(() => { const e = document.querySelector('.barra-confirmar button'); e.click(); e.click(); }); await esp(1200); ok((await reservas(p)) === 1, 'dos toques, una sola reserva', await reservas(p)); ok(!(await barra(p)), 'desaparece al confirmar'); ok(await p.evaluate(() => /SPF-/.test(document.body.innerText)), 'muestra el comprobante'); await p.screenshot({ path: `${cap}/hecha-${modo === 'cancha' ? 'cancha' : 'cumple'}-${w}.png` }); }
    ok(!err.length, 'sin errores de JavaScript', err.join('; ')); await ctx.close();
  }
}
console.log(mal ? `\n${mal} FALLAS` : '\nTodo en verde'); await b.close();
