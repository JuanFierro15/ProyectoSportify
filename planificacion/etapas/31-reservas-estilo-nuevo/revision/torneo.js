// torneo completo de principio a fin. uso: node tor.js <url>
const {chromium}=require('playwright-core');const U=process.argv[2];(async()=>{const b=await chromium.launch({channel:'msedge'});
const horas=async(p,ctx)=>{for(let f=0;f<4;f++){const c=p.locator('.calendario-torneo__fase:not([hidden])').first();if(!await c.count())break;const nombre=(await c.innerText()).split('\n')[0];await c.locator('.selector-dia button:not(:disabled)').nth(Math.min(f+1,5)).click();await p.waitForTimeout(150);
  const minimo=+((await c.innerText()).match(/M[ií]nimo: (\d+) hora/i)||[,2])[1];const hs=c.locator('.calendario-torneo__cancha-horas button:not(:disabled):not([class*=ocupado])');for(let i=0;i<minimo;i++){await hs.nth(i).click();await p.waitForTimeout(80)}
  console.log(ctx,nombre,'horas',minimo);const s=p.locator('.calendario-torneo__siguiente-fase:visible');if(!await s.count())break;await s.first().click();await p.waitForTimeout(250)}};
const caso=async(n,w,h,dep)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:w<1024});const p=await c.newPage();p.setDefaultTimeout(6000);const e=[];p.on('pageerror',x=>e.push(x.message));p.on('console',m=>m.type()==='error'&&e.push(m.text().slice(0,140)));
 const ancho=async t=>{const s=await p.evaluate(()=>document.documentElement.scrollWidth);if(s>w)console.log(n,t,'DESBORDE',s)};
 try{await p.goto(U+'/reservar/'+dep+'?modo=torneo');await p.waitForTimeout(500);await p.locator('.tarjeta-cancha__boton').first().click();await p.waitForTimeout(400);
 const movil=await p.locator('.asistente-torneo').count();const sig=async t=>{await ancho(t);await p.screenshot({path:`./capturas/t-${n}-${t}.png`});await p.locator('.asistente-torneo__boton-siguiente').click();await p.waitForTimeout(400)};
 if(movil){await sig('canchas');await p.getByRole('button',{name:/^4 equipos/}).click().catch(()=>p.getByText(/^4 equipos/).first().click());await sig('formato');await horas(p,n);await sig('fechas');await sig('llaves');await p.getByLabel(/^Nombre/).fill('Ana Gómez');await p.getByLabel(/^Teléfono/).fill('3001234567');await sig('datos');await ancho('resumen')}
 else{await p.getByText(/^4 equipos/).first().click();await horas(p,n);await p.getByLabel(/^Nombre/).fill('Ana Gómez');await p.getByLabel(/^Teléfono/).fill('3001234567')}
 await p.waitForTimeout(200);await p.screenshot({path:`./capturas/t-${n}-resumen.png`,fullPage:!!movil});
 const cb=p.locator('.voucher-reserva .button.success');if(await cb.isDisabled())console.log(n,'bloqueado:',await p.locator('.voucher-reserva__bloqueo').innerText());await cb.click();await p.waitForTimeout(500);
 const d=p.locator('dialog[open] button').filter({hasText:/igual/i});if(await d.count()){await p.screenshot({path:`./capturas/t-${n}-aviso.png`});await d.click()}
 await p.waitForSelector('.confirmacion-reserva__codigo');await ancho('confirmada');await p.waitForTimeout(400);await p.screenshot({path:`./capturas/t-${n}-confirmada.png`,fullPage:true});console.log(n,'OK',await p.locator('.confirmacion-reserva__codigo').innerText())}catch(x){console.log(n,'FALLO',String(x).slice(0,300));await p.screenshot({path:`./capturas/t-${n}-fallo.png`})}
 if(e.length)console.log(n,e);await c.close()};
await Promise.all([caso('m',390,844,'futbol'),caso('x',320,640,'voley-playa'),caso('d',1440,900,'padel')]);await b.close()})()
