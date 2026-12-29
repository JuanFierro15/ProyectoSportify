const {chromium}=require('playwright-core');(async()=>{const b=await chromium.launch({channel:'msedge'});
await Promise.all([[320,568],[390,844],[768,1024],[844,390],[1024,600],[1280,720],[1440,900],[1920,1080]].map(async([w,h])=>{const p=await b.newPage({viewport:{width:w,height:h},reducedMotion:'reduce'});
await p.route('**google**',r=>r.abort());await p.goto('http://localhost:4173/');await p.waitForTimeout(800);
const r=await p.evaluate(()=>{const f=(s,l)=>{const e=document.querySelector(s);if(!e)return s;const g=document.createRange();g.selectNodeContents(e);const x=e.getBoundingClientRect();return Math.round(l?x.right:x.left)};return {ancho:document.documentElement.scrollWidth,serv:f('.resumen-servicios h2'),ev:f('.evento-cta__titulo'),evDer:f('.evento-cta__lista',1),ubi:f('.ubicacion__titulo'),pie:f('.footer__marca')}});
await p.screenshot({path:`../rev/b-${w}.png`});console.log(w,JSON.stringify(r))}));
const p=await b.newPage({viewport:{width:1440,height:900}});await p.goto('http://localhost:4173/');await p.evaluate(()=>window.scrollTo(0,2600));await p.waitForTimeout(500);await p.evaluate(()=>window.scrollTo(0,3700));await p.waitForTimeout(2000);await p.screenshot({path:'../rev/b-fin.png'});
await b.close()})()
