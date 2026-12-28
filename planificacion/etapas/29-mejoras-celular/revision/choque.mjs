// Reserva hecha desde el chat y descartada porque otra pestaña ocupó la hora. /api/chat simulado.
import puppeteer from 'puppeteer-core';
const [url, cap, solo] = process.argv.slice(2); const esp = (ms) => new Promise((r) => setTimeout(r, ms));
let mal = 0; const ok = (c, t, d = '') => { if (!c) mal++; console.log(`${c ? 'ok   ' : 'FALLA'} ${t}${d !== '' ? ' -> ' + JSON.stringify(d) : ''}`); };
const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
const KEY = 'sportify_reservas_v2';
for (const abiertoElComprobante of [solo === 'abierto']) {
  console.log(`== comprobante ${abiertoElComprobante ? 'abierto' : 'cerrado'}`);
  const ctx = await b.createBrowserContext(); const a = await ctx.newPage(); let llamadas = 0;
  await a.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await a.setRequestInterception(true);
  a.on('request', (r) => { if (!r.url().includes('/api/chat')) return r.continue(); llamadas++; const c = JSON.parse(r.postData()).contexto; r.respond({ status: 200, contentType: 'application/json', body: JSON.stringify({ respuesta: '¿Confirmas esta reserva?', sugerencias: [], accion: { tipo: 'CONFIRMAR_RESERVA', canchaId: 'padel-1', fecha: globalThis.fecha, horas: [globalThis.hora], nombre: 'Ana Prueba', telefono: '3001234567' } }) }); });
  await a.evaluateOnNewDocument((k) => { const s = Storage.prototype.setItem; Storage.prototype.setItem = function (c, v) { if (c === k && !sessionStorage.getItem('libre')) throw new DOMException('lleno', 'QuotaExceededError'); return s.call(this, c, v); }; }, KEY); await a.goto(url, { waitUntil: 'load' }); await esp(1200);
  // Hora libre de pasado mañana, leída de la página de reserva en otra pestaña
  const o = await ctx.newPage(); await o.goto(url + 'reservar/padel', { waitUntil: 'load' }); await esp(1200);
  await o.evaluate(() => document.querySelectorAll('.selector-dia button:not([disabled])')[2].click()); await esp(400);
  globalThis.hora = await o.$eval('#reserva-horario button:not([disabled])', (e) => e.textContent.trim().match(/\d{1,2}:\d{2}/)[0].padStart(5, '0'));
  const d = new Date(); d.setDate(d.getDate() + 2); globalThis.fecha = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  await a.bringToFront(); await a.evaluate(() => document.querySelector('.chatbot button').click()); await esp(800);
  await a.type('#chatbot-input', 'Quiero reservar'); await a.keyboard.press('Enter'); await esp(900);
  const btn = async (re) => { const h = await a.evaluateHandle((s) => [...document.querySelectorAll('.chatbot button')].find((e) => new RegExp(s, 'i').test(e.textContent)), re); if (!h.asElement()) throw new Error('sin botón ' + re + ': ' + (await a.$eval('.chatbot', (e) => e.innerText))); await h.evaluate((e) => e.click()); await esp(900); };
  await btn('^\\s*(sí, )?(confirmar|reservar)');
  const enChat = () => a.$eval('.chatbot', (e) => e.innerText); const g = [{ codigo: (await a.evaluate(() => sessionStorage.getItem('sportify_chat_v1'))).match(/SPF-\w+/)?.[0] }]; ok(Boolean(g[0].codigo), 'el chat hizo la reserva', `${g[0].codigo} ${globalThis.fecha} ${globalThis.hora}`);
  const conVer = /Ver comprobante/.test(await enChat()); if (abiertoElComprobante ? conVer : false) await btn('Ver comprobante');
  if (!abiertoElComprobante && !conVer) await btn('volver|cerrar comprobante').catch(() => {});
  await a.screenshot({ path: `${cap}/choque-antes-${abiertoElComprobante ? 'ab' : 'ce'}.png` });
  // La otra pestaña escribe la misma hora a nombre de otra persona: evento storage real en la primera
  await o.bringToFront(); await o.evaluate(() => document.querySelector('#reserva-horario button:not([disabled])').click()); await o.focus('#reserva-nombre'); await o.keyboard.type('Otra Persona'); await o.focus('#reserva-telefono'); await o.keyboard.type('3109999999'); await o.evaluate(() => document.querySelector('.voucher-reserva .button.success').click()); await esp(900); ok(await o.evaluate((k) => JSON.parse(localStorage.getItem(k)).reservas.some((r) => r.canchaId === 'padel-1' && r.nombre === 'Otra Persona'), KEY), 'la otra pestaña reservó la misma hora'); await a.bringToFront(); await esp(900);
  let t = await enChat(); await a.screenshot({ path: `${cap}/choque-despues-${abiertoElComprobante ? 'ab' : 'ce'}.png` });
  if (abiertoElComprobante) { ok(/Tu reserva no pudo completarse/.test(t), 'el comprobante abierto cambia a «no pudo completarse»'); const foco = await a.evaluate(() => Boolean(document.activeElement.closest('.chatbot'))); ok(foco, 'el foco sigue en el chat'); await btn('Volver al chat'); t = await enChat(); }
  ok(!/Ver comprobante/.test(t), 'ya no ofrece «Ver comprobante»'); ok(!/¡?(Listo|Reserva confirmada)[^\n]*reserv[ée]/i.test(t), 'no queda como confirmada'); console.log('      chat:', JSON.stringify(t.split('\n').filter(Boolean).slice(-9).join(' | ')));
  await a.reload({ waitUntil: 'load' }); await esp(1200); if (!(await a.$('#chatbot-panel'))) { await a.evaluate(() => document.querySelector('.chatbot button').click()); await esp(700); }
  t = await enChat(); ok(!/Ver comprobante/.test(t) && t.includes(g[0].codigo), 'al recargar sigue marcada', llamadas + ' llamada simulada');
  await ctx.close();
}
console.log(mal ? `\n${mal} FALLAS` : '\nTodo en verde'); await b.close();
