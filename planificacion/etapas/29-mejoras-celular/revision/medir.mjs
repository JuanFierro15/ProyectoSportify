// Fluidez del scroll con el dedo: cuadros por segundo, atraso del video y tiempo de cada seek.
import puppeteer from 'puppeteer-core';
const [url, cpu = '1', red = 'no', video = 'si'] = process.argv.slice(2);
const esp = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
const c = await p.createCDPSession();
if (red !== 'no') await p.emulateNetworkConditions({ download: (Number(red) * 1e6) / 8, upload: 1e6 / 8, latency: 60 });
if (video === 'no') { await p.setRequestInterception(true); p.on('request', (r) => (/\.mp4/.test(r.url()) ? r.abort() : r.continue())); }
await p.goto(url, { waitUntil: 'domcontentloaded' });
if (video === 'si') await p.waitForFunction(() => [...document.querySelectorAll('.deporte-hero video')].every((v) => v.duration > 0), { timeout: 40000 });
await esp(1500);
await c.send('Emulation.setCPUThrottlingRate', { rate: Number(cpu) });
await p.evaluate(() => {
  const v = document.querySelector('.deporte-hero video'); window.m = { f: [], seeks: [], atraso: [], largas: 0 };
  let s0 = 0; v.addEventListener('seeking', () => { s0 = performance.now(); }); v.addEventListener('seeked', () => m.seeks.push(performance.now() - s0));
  new PerformanceObserver((l) => { m.largas += l.getEntries().reduce((a, e) => a + e.duration, 0); }).observe({ type: 'longtask' });
  let u = 0; const f = (t) => { if (u) m.f.push(t - u); u = t; if (v.duration) m.atraso.push(Math.abs(Math.min(scrollY / (v.duration * 150), 1) * v.duration - v.currentTime)); requestAnimationFrame(f); }; requestAnimationFrame(f);
});
const m0 = await p.metrics();
const ev = (type, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: y === undefined ? [] : [{ x: 60, y }] });
const t0 = Date.now();
for (let k = 0; k < 3; k++) for (const dir of [-1, 1]) { const y0 = dir < 0 ? 700 : 200; await ev('touchStart', y0); for (let i = 1; i <= 45; i++) { await ev('touchMove', y0 + dir * i * 11); await esp(10); } await ev('touchEnd'); await esp(250); }
const seg = (Date.now() - t0) / 1000; const m1 = await p.metrics();
const r = await p.evaluate(() => m); const q = (a, x) => { const s = [...a].sort((i, j) => i - j); return s.length ? s[Math.floor((s.length - 1) * x)] : NaN; };
console.log(`cpu ${cpu}x red ${red} video ${video} | cuadros/s ${(r.f.length / (r.f.reduce((a, x) => a + x, 0) / 1000)).toFixed(0)} | cuadro p95 ${q(r.f, 0.95).toFixed(0)} ms, peor ${Math.max(...r.f).toFixed(0)} | seek mediana ${q(r.seeks, 0.5).toFixed(0)} ms, p95 ${q(r.seeks, 0.95).toFixed(0)} (${(r.seeks.length / seg).toFixed(0)}/s) | atraso video mediana ${q(r.atraso, 0.5).toFixed(2)} s, p95 ${q(r.atraso, 0.95).toFixed(2)} | script ${((m1.ScriptDuration - m0.ScriptDuration) / seg * 100).toFixed(0)}% layout ${(((m1.LayoutDuration - m0.LayoutDuration) + (m1.RecalcStyleDuration - m0.RecalcStyleDuration)) / seg * 100).toFixed(0)}% largas ${r.largas.toFixed(0)} ms`);
await b.close();
