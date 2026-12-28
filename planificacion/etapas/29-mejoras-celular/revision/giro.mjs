import puppeteer from 'puppeteer-core';
const [url, dir] = process.argv.slice(2); const esp = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
const med = (p) => p.evaluate(() => { const s = document.querySelector('.deporte-hero').getBoundingClientRect(), t = document.querySelector('.deporte-hero__eyebrow').getBoundingClientRect(), c = document.querySelector('.deporte-hero__cta').getBoundingClientRect(), v = document.querySelector('.deporte-hero video'); return `menú ${Math.round(document.querySelector('.site-header').getBoundingClientRect().height)} | hero ${Math.round(s.width)}x${Math.round(s.height)} | texto ${Math.round(t.top)} | botón ${Math.round(c.height)} hasta ${Math.round(c.bottom)} | ${v.currentSrc.split('/').pop()}`; });
const V = (width, height) => ({ width, height, isMobile: true, hasTouch: true, isLandscape: width > height });
await Promise.all([[320, 640], [390, 844], [844, 390], [667, 375]].map(async ([w, h]) => { const p = await b.newPage(); await p.setViewport(V(w, h)); await p.goto(url, { waitUntil: 'load' }); await esp(1500); console.log(`carga ${w}x${h}: ${await med(p)}`); if (dir) await p.screenshot({ path: `${dir}/carga-${w}.png` }); await p.close(); }));
const p = await b.newPage(); await p.setViewport(V(390, 844)); await p.goto(url, { waitUntil: 'load' }); await esp(1500);
for (const [w, h] of [[844, 390], [390, 844], [844, 390]]) { await p.setViewport(V(w, h)); for (const t of [500, 1500]) { await esp(t); console.log(`giro a ${w}x${h} +${t}: ${await med(p)}`); } }
await b.close();
