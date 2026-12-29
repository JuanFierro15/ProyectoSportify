// capturas de la muestra. uso: node pant.js <url> [filtro]
const {chromium}=require('playwright-core');const [,,U,F='']=process.argv;(async()=>{const b=await chromium.launch({channel:'msedge'});
const D=[1440,900],M=[390,844];
const go=async(n,[w,h],url,f,full=true)=>{if(!n.includes(F))return;const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:w<500?2:1});const p=await c.newPage();p.setDefaultTimeout(6000);const e=[];p.on('pageerror',x=>e.push(x.message));
 try{await p.goto(U+url);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(700);await f(p);}catch(x){console.log(n,String(x).slice(0,260))}
 if(full){await p.addStyleTag({content:'.site-header{position:absolute!important}.chatbot,.skip-link,.barra-confirmar{display:none!important}'});await p.evaluate(()=>{document.activeElement?.blur();scrollTo(0,0)});await p.waitForTimeout(400)}
 await p.screenshot({path:`./capturas/q-${n}.png`,fullPage:full});const sw=await p.evaluate(()=>document.documentElement.scrollWidth);if(sw>w||e.length)console.log(n,'ancho',sw,e);await c.close()};
const dia=async(p,i=1)=>{await p.locator('.selector-dia button').nth(i).click();await p.waitForTimeout(250)};
const horas=async(p,ix)=>{const h=p.locator('.formulario-reserva__hora:not(:disabled):not(.formulario-reserva__hora--ocupado)');for(const i of ix){await h.nth(i).click();await p.waitForTimeout(150)}};
const datos=async p=>{await p.getByLabel(/^Nombre/).fill('Ana Gómez');await p.getByLabel(/^Teléfono/).fill('3001234567')};
const reserva=async p=>{await dia(p);await horas(p,[2,3]);await datos(p)};
const confirma=async p=>{await reserva(p);await p.locator('.voucher-reserva .button.success').click();await p.waitForSelector('.confirmacion-reserva__codigo');await p.waitForTimeout(500)};
const mis=async p=>{await confirma(p);const c=await p.locator('.confirmacion-reserva__codigo').innerText();await p.getByRole('button',{name:/mis reservas/i}).first().click();await p.locator('#mis-reservas-codigo').fill(c);await p.locator('.mis-reservas__btn-buscar').click();await p.waitForTimeout(500)};
const agrega=async p=>{await p.locator('.tarjeta-cancha__boton').first().click();await p.waitForTimeout(400)};
const torneo=async p=>{await agrega(p);const c=p.locator('.calendario-torneo__fase:not([hidden])');if(await c.count()){await c.locator('.selector-dia button').nth(1).click();await p.waitForTimeout(250);for(const i of [1,2]){await c.locator('.calendario-torneo__cancha-horas button:not(:disabled):not([class*=ocupado])').nth(i).click();await p.waitForTimeout(150)}}};
const cumple=async p=>{await agrega(p);await dia(p);await horas(p,[2]);await horas(p,[4]);await p.getByLabel(/^Invitados/).fill('20');await datos(p)};
const chat=async p=>{await p.locator('.chatbot__boton').click();await p.waitForTimeout(600)};
const L=[()=>go('cancha-d',D,'/reservar/padel',reserva),()=>go('cancha-m',M,'/reservar/futbol',reserva),()=>go('voley-d',D,'/reservar/voley-playa',reserva),
()=>go('torneo-d',D,'/reservar/padel?modo=torneo',torneo),()=>go('torneo-m',M,'/reservar/padel?modo=torneo',async p=>{await agrega(p);await p.evaluate(()=>{const e=document.querySelector('.indicador-pasos');scrollTo(0,e.getBoundingClientRect().top+scrollY-76)});await p.waitForTimeout(700)},false),()=>go('llaves-m',M,'/reservar/padel?modo=torneo',async p=>{await agrega(p);for(let i=0;i<4;i++){await p.locator('.indicador-pasos__boton').filter({hasText:'Llaves'}).click();await p.waitForTimeout(400);if(await p.locator('.bracket-torneo').isVisible())break}await p.evaluate(()=>scrollTo(0,document.querySelector('.bracket-torneo').getBoundingClientRect().top+scrollY-260));await p.waitForTimeout(500)},false),()=>go('cumple-d',D,'/reservar/futbol?modo=cumpleanos',cumple),
()=>go('confirma-d',D,'/reservar/padel',confirma),()=>go('confirma-m',M,'/reservar/futbol',confirma),()=>go('mis-d',D,'/reservar/padel',mis,false),()=>go('mis-m',M,'/reservar/padel',mis,false),()=>go('chat-d',D,'/reservar/padel',chat,false),()=>go('chat-m',M,'/reservar/padel',chat,false),
()=>go('barra-m',M,'/reservar/futbol',async p=>{await dia(p);await horas(p,[2,3]);await p.locator('.formulario-reserva__franjas').scrollIntoViewIfNeeded();await p.waitForTimeout(500)},false)];
await Promise.all([0,1,2,3].map(async()=>{while(L.length)await L.shift()()}));await b.close()})()
