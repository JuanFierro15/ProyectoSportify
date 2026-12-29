// auditoría: contraste, desborde, tamaño táctil y errores. uso: node aud.js <url> [parte/total]
const {chromium}=require('playwright-core');const [,,U,P='0/1']=process.argv;const [pi,pt]=P.split('/').map(Number);
const auditar=()=>{const R=[];const can=document.createElement('canvas');can.width=can.height=1;const cx=can.getContext('2d',{willReadFrequently:true});
 const rgba=c=>{cx.clearRect(0,0,1,1);cx.fillStyle='#000';cx.fillStyle=c;cx.fillRect(0,0,1,1);const d=cx.getImageData(0,0,1,1).data;return[d[0],d[1],d[2],d[3]/255]};
 const mez=(a,b)=>[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3])).concat(1);
 const lum=c=>{const f=c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};
 const fondo=e=>{const pila=[];for(let n=e;n;n=n.parentElement){const s=getComputedStyle(n);if(s.backgroundImage!=='none')return null;const c=rgba(s.backgroundColor);if(c[3]>0)pila.push(c);if(c[3]>=1)break;if(n.matches('.depth-carousel__card,.tarjeta-cancha,.visor-cancha,dialog::backdrop'))return null}
  let b=[255,255,255,1];for(const c of pila.reverse())b=mez(c,b);return b};
 const w=document.documentElement.clientWidth;if(document.documentElement.scrollWidth>w)R.push('DESBORDE '+document.documentElement.scrollWidth+'>'+w);
 const modal=document.querySelector('dialog[open]');const raiz=modal||document.body;
 const it=document.createTreeWalker(raiz,NodeFilter.SHOW_TEXT);const vis=new Set();
 while(it.nextNode()){const e=it.currentNode.parentElement;if(!it.currentNode.data.trim()||vis.has(e))continue;vis.add(e);if(!e.checkVisibility({opacityProperty:true,visibilityProperty:true})||e.closest('.show-for-sr,.skip-link,script,style,[inert]'))continue;
  const s=getComputedStyle(e),r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;let op=1;for(let n=e;n;n=n.parentElement)op*=+getComputedStyle(n).opacity;const b=fondo(e);
  const nom=(e.className&&e.className.baseVal===undefined&&e.className||e.tagName)+' «'+it.currentNode.data.trim().slice(0,26)+'»';
  if(b){const c=rgba(s.color);c[3]*=op;const t=mez(c,b);const a=lum(t),d=lum(b);const k=(Math.max(a,d)+.05)/(Math.min(a,d)+.05);const px=parseFloat(s.fontSize);const min=px>=24||(px>=18.66&&+s.fontWeight>=700)?3:4.5;if(k<min)R.push(`CONTRASTE ${k.toFixed(2)}${e.closest(':disabled')?' (desact.)':''} ${nom}`)}
  if(parseFloat(s.fontSize)<13)R.push('LETRA '+s.fontSize+' '+nom);
  if(e.scrollWidth>e.clientWidth+1&&s.overflowX!=='visible'&&s.overflowX!=='auto'&&s.overflowX!=='scroll'&&e.clientWidth)R.push('CORTADO '+nom);
  if(r.right>w+1||r.left<-1){let q=e,dentro=false;while(q=q.parentElement){const o=getComputedStyle(q).overflowX;if(o!=='visible'){dentro=true;break}}if(!dentro)R.push('FUERA '+nom)}}
 for(const e of raiz.querySelectorAll('button,a[role=tab],input:not([type=checkbox]),select')){if(!e.checkVisibility({opacityProperty:true,visibilityProperty:true})||e.closest('.show-for-sr,[inert]'))continue;const r=e.getBoundingClientRect();if(r.width&&(r.height<43.5||r.width<40)){const a=getComputedStyle(e,'::after');if(!(a.position==='absolute'&&a.content!=='none'))R.push(`CHICO ${Math.round(r.width)}x${Math.round(r.height)} ${e.className||e.tagName}`)}}
 return[...new Set(R)]};
(async()=>{const b=await chromium.launch({channel:'msedge'});const T=[];
 const add=(n,w,url,f)=>T.push([n+'@'+w,w,url,f]);
 const dia=async(p,i=1)=>{await p.locator('.selector-dia button').nth(i).click()};
 const horas=async(p,ix)=>{const h=p.locator('.formulario-reserva__hora:not(:disabled):not(.formulario-reserva__hora--ocupado)');for(const i of ix)await h.nth(i).click()};
 const datos=async p=>{await p.getByLabel(/^Nombre/).fill('Ana Gómez');await p.getByLabel(/^Teléfono/).fill('3001234567')};
 const reserva=async p=>{await dia(p);await horas(p,[2,3]);await datos(p)};
 const conf=async p=>{await reserva(p);await p.locator('.voucher-reserva .button.success').click();await p.waitForSelector('.confirmacion-reserva__codigo')};
 const agrega=async p=>{await p.locator('.tarjeta-cancha__boton').first().click()};
 const mis=async p=>{await conf(p);const c=await p.locator('.confirmacion-reserva__codigo').innerText();const m=p.getByRole('button',{name:/mis reservas/i}).first();if(!await m.isVisible())await p.locator('.site-header button').first().click();await m.click();await p.locator('#mis-reservas-codigo').fill(c);await p.locator('.mis-reservas__btn-buscar').click();await p.waitForTimeout(500)};
 const errores=async p=>{const n=p.getByLabel(/^Nombre/);await n.fill('1');await n.blur();const t=p.getByLabel(/^Teléfono/);await t.fill('12');await t.blur()};
 const W=[320,375,768,1023,1024,1280,1440,1920];
 for(const w of W)for(const d of ['padel','futbol','voley-playa']){add('vacia-'+d,w,'/reservar/'+d,async()=>{});if([320,768,1024,1440].includes(w)){add('reserva-'+d,w,'/reservar/'+d,reserva);add('errores-'+d,w,'/reservar/'+d,errores);add('confirma-'+d,w,'/reservar/'+d,conf);}}
 for(const w of W){add('torneo',w,'/reservar/voley-playa?modo=torneo',agrega);add('cumple',w,'/reservar/futbol?modo=cumpleanos',async p=>{await agrega(p);await dia(p);await horas(p,[2])})}
 for(const w of [320,390,1024,1440]){add('mis',w,'/reservar/padel',mis);add('chat',w,'/reservar/voley-playa',async p=>{await p.locator('.chatbot__boton').click();await p.waitForTimeout(500)});add('chat-inicio',w,'/',async p=>{await p.waitForTimeout(500);await p.locator('.chatbot__boton').click();await p.waitForTimeout(500)});
  add('visor',w,'/reservar/futbol',async p=>{await p.getByRole('button',{name:/en grande/i}).first().click();await p.waitForTimeout(500)})}
 const mios=T.filter((_,i)=>i%pt===pi);const G={};let n=0;
 await Promise.all([0,1,2].map(async()=>{while(mios.length){const [nom,w,url,f]=mios.shift();const c=await b.newContext({viewport:{width:w,height:w<700?740:900},reducedMotion:'reduce'});const p=await c.newPage();p.setDefaultTimeout(5000);const e=[];p.on('pageerror',x=>e.push('ERROR '+x.message));p.on('console',m=>m.type()==='error'&&!/favicon|api\/chat/.test(m.text())&&e.push('CONSOLA '+m.text().slice(0,140)));
  try{await p.goto(U+url);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(350);await f(p);await p.waitForTimeout(350)}catch(x){e.push('PASO '+String(x).slice(0,160))}
  for(const r of [...e,...await p.evaluate(auditar)])(G[r]??=[]).push(nom);n++;await c.close()}}));
 console.log('revisadas',n);for(const[r,l]of Object.entries(G).sort())console.log(r,'—',l.length>5?l.slice(0,4).join(' ')+` (+${l.length-4})`:l.join(' '));await b.close()})()
