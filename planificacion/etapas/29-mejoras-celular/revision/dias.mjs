// Tamaño de «completo» y «bloqueado»: un día lleno con datos reales, y el torneo por fases.
import puppeteer from 'puppeteer-core';
const [url, cap] = process.argv.slice(2); const esp = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
for (const w of [360, 390]) {
  const ctx = await b.createBrowserContext(); const p = await ctx.newPage(); await p.setViewport({ width: w, height: 800, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.goto(url + 'reservar/padel', { waitUntil: 'load' }); await esp(1000);
  // Llena un día y recarga: así sale de los datos y no del DOM.
  const forma = await p.evaluate(() => { const x = JSON.parse(localStorage.getItem('sportify_reservas_v2')); const c = x.ocupados['padel-1']; const f = Object.keys(c)[3]; const h = []; for (let i = 6; i < 24; i++) h.push(String(i).padStart(2, '0') + ':00'); c[f] = h; localStorage.setItem('sportify_reservas_v2', JSON.stringify(x)); return f; });
  await p.reload({ waitUntil: 'load' }); await esp(1000);
  const lee = () => p.evaluate(() => [...document.querySelectorAll('.selector-dia__opcion')].map((e) => { const l = e.querySelector('.selector-dia__libres'); const rl = document.createRange(); rl.selectNodeContents(l); const a = rl.getBoundingClientRect(), c = e.getBoundingClientRect(); return `${l.textContent}|${parseFloat(getComputedStyle(l).fontSize)}px|aire ${(a.left - c.left).toFixed(1)}/${(c.right - a.right).toFixed(1)}|${e.disabled ? 'inactivo' : 'activo'}|${e.getAttribute('aria-label')}`; }));
  console.log(w, 'lleno', forma, '\n  ' + (await lee()).join('\n  '));
  await p.evaluate(() => document.querySelector('.selector-dia').scrollIntoView({ block: 'center' })); await esp(300); await p.screenshot({ path: `${cap}/dias-${w}.png` });
  // «bloqueado» usa la misma celda y clase; solo se mide el ancho del texto.
  console.log('  bloqueado (medido en la celda):', await p.evaluate(() => { const e = document.querySelectorAll('.selector-dia__opcion')[4]; e.classList.add('selector-dia__opcion--bloqueado'); const l = e.querySelector('.selector-dia__libres'); l.classList.remove('selector-dia__libres--cuenta'); l.textContent = 'bloqueado'; const r = document.createRange(); r.selectNodeContents(l); const a = r.getBoundingClientRect(), c = e.getBoundingClientRect(); return `${getComputedStyle(l).fontSize} aire ${(a.left - c.left).toFixed(1)}/${(c.right - a.right).toFixed(1)}`; }));
  await ctx.close();
}
await b.close();
