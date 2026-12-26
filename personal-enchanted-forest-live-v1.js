/* Enchanted Forest v2.1 — organic firefly flight and forest-only volumetric fog.
 * Uses the shared Atmosphere state; no sound, controls, network calls or sitewide effects.
 */
(()=>{'use strict';return; // Superseded by enchanted-forest-hero-v1.js; retained for release compatibility.

 const body=document.body,previewHost=location.hostname==='sudip-das-preview.pages.dev';
 const approvedLive=location.hostname==='sudipdas.is-a.dev'&&body?.dataset.wsLiveNativeApproved==='true'&&body?.dataset.wsCatalogRelease==='enchanted-forest';
 if(!body?.classList.contains('ws-parity')||(!previewHost&&!approvedLive))return;
 const picker=document.getElementById('theme-select');if(!picker)return;
 const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const saveData=()=>navigator.connection?.saveData===true;
 const art=()=>document.querySelector('main>.hero .hero-art')||document.querySelector('.hero-art');
 const state=()=>window.__wsAtmosphere328?.getStatus?.()||{};
 const allowed=()=>{const s=state();return s.mode!=='off'&&s.effective!=='off'&&body.dataset.atmosphereMode!=='off'&&body.dataset.atmosphereTier!=='off'};
 const tier=()=>state().effective||body.dataset.atmosphereTier||'balanced';
 const selected=()=>body.dataset.theme==='enchanted-forest'&&picker.value==='enchanted-forest';
 let canvas=null,ctx=null,fog=null,raf=0,last=0,active=false,particles=[];
 const rand=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
 function remove(){
  if(raf)cancelAnimationFrame(raf);raf=0;canvas?.remove();fog?.remove();
  canvas=null;ctx=null;fog=null;particles=[];active=false;last=0;
  body.dataset.wsForestFireflies='inactive';body.dataset.wsForestFog='inactive';
 }
 function ensureFog(host){
  if(fog?.isConnected)return;
  fog=document.createElement('div');fog.className='ws-enchanted-fog';fog.setAttribute('aria-hidden','true');
  for(const name of ['low','mid','beam']){const layer=document.createElement('span');layer.className='ws-enchanted-fog-'+name;fog.append(layer)}
  host.prepend(fog);body.dataset.wsForestFog='active';
 }
 function chooseDirection(p,now){
  p.seed+=1;
  const angle=rand(p.seed+11)*Math.PI*2,speed=6+rand(p.seed+29)*13;
  p.tx=Math.cos(angle)*speed;p.ty=Math.sin(angle)*speed*.72;
  p.turnAt=now+1450+rand(p.seed+47)*3650;
 }
 function resize(){
  const host=art();if(!host||!canvas||!ctx)return;
  const r=host.getBoundingClientRect(),dpr=Math.min(1.5,window.devicePixelRatio||1);
  canvas.width=Math.max(1,Math.floor(r.width*dpr));canvas.height=Math.max(1,Math.floor(r.height*dpr));
  canvas.style.width=r.width+'px';canvas.style.height=r.height+'px';ctx.setTransform(dpr,0,0,dpr,0,0);
  const now=performance.now();
  particles=Array.from({length:tier()==='cinematic'?42:tier()==='eco'?12:26},(_,i)=>{
   const seed=i+Math.floor(now/1000)*17,x=rand(seed+2)*r.width,y=rand(seed+71)*r.height;
   const p={x,y,vx:0,vy:0,tx:0,ty:0,r:1.05+rand(seed+31)*1.55,phase:rand(seed+90)*6.28,seed:seed+101,turnAt:now};
   chooseDirection(p,now);return p;
  });
 }
 function draw(now){
  if(!active||document.hidden||!ctx||!canvas?.isConnected)return;
  if(now-last<40){raf=requestAnimationFrame(draw);return}
  const dt=Math.min(50,Math.max(0,now-(last||now)));last=now;
  const host=art(),w=host?.clientWidth||0,h=host?.clientHeight||0;ctx.clearRect(0,0,w,h);
  for(const p of particles){
   if(now>=p.turnAt)chooseDirection(p,now);
   // Gently steer away from the edges instead of wrapping/restarting on a loop.
   if(p.x<22)p.tx=Math.abs(p.tx)+5;if(p.x>w-22)p.tx=-Math.abs(p.tx)-5;
   if(p.y<22)p.ty=Math.abs(p.ty)+3;if(p.y>h-22)p.ty=-Math.abs(p.ty)-3;
   const ease=1-Math.exp(-dt/1050);p.vx+=(p.tx-p.vx)*ease;p.vy+=(p.ty-p.vy)*ease;
   p.x+=p.vx*dt/1000;p.y+=p.vy*dt/1000;
   p.x=Math.max(5,Math.min(w-5,p.x));p.y=Math.max(5,Math.min(h-5,p.y));
   const pulse=.52+.36*Math.sin(now/1370+p.phase)+.12*Math.sin(now/530+p.phase*.7),radius=p.r*5.4;
   const glow=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,radius);
   glow.addColorStop(0,'rgba(247,255,203,'+(pulse*.92)+')');
   glow.addColorStop(.2,'rgba(189,255,133,'+(pulse*.7)+')');
   glow.addColorStop(.58,'rgba(255,206,135,'+(pulse*.15)+')');glow.addColorStop(1,'rgba(189,255,133,0)');
   ctx.fillStyle=glow;ctx.beginPath();ctx.arc(p.x,p.y,radius,0,Math.PI*2);ctx.fill();
  }
  raf=requestAnimationFrame(draw);
 }
 function start(){
  const host=art();if(!host||!selected()||!allowed()||reduce?.matches||saveData()){remove();return}
  if(!canvas){canvas=document.createElement('canvas');canvas.id='ws-enchanted-fireflies';canvas.setAttribute('aria-hidden','true');host.prepend(canvas)}
  ensureFog(host);
  ctx=canvas.getContext('2d',{alpha:true});if(!ctx){remove();return}
  active=true;resize();body.dataset.wsForestFireflies='active';last=0;
  if(raf)cancelAnimationFrame(raf);raf=requestAnimationFrame(draw);
 }
 function scheduleEdition(){
  requestAnimationFrame(()=>{
   const detail=document.querySelector('main>.hero.hd-hero .hd-edition-detail');
   if(detail&&selected())detail.textContent='ENCHANTED FOREST · CINEMATIC WOODLAND';
  });
 }
 function sync(){if(selected()){scheduleEdition();if(allowed()&&!reduce?.matches&&!saveData())start();else remove()}else remove()}
 picker.addEventListener('change',()=>queueMicrotask(sync));window.addEventListener('ws-atmosphere-change',sync);
 const observer=window.MutationObserver?new MutationObserver(sync):null;
 observer?.observe(body,{attributes:true,attributeFilter:['data-theme','data-atmosphere-mode','data-atmosphere-tier','data-ws-live-native-approved','data-ws-catalog-release']});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0}else sync()});
 window.addEventListener('resize',()=>{if(active){resize();if(raf)cancelAnimationFrame(raf);last=0;raf=requestAnimationFrame(draw)}},{passive:true});
 reduce?.addEventListener?.('change',sync);window.addEventListener('pagehide',()=>{observer?.disconnect();remove()},{once:true});
 sync();window.EnchantedForestLive=Object.freeze({version:'2.1.0',fireflies:()=>active,fog:()=>Boolean(fog?.isConnected),refresh:sync});
})();

/* Remove the obsolete Creative Direction block only while Enchanted Forest
   is the active theme. Exact-heading match avoids hiding unrelated sections. */
(()=>{
 const body=document.body;
 if(!body)return;
 const clean=()=>{
  if(body.dataset.theme!=='enchanted-forest')return;
  document.querySelectorAll('main h1,main h2,main h3,main h4').forEach(heading=>{
   if((heading.textContent||'').replace(/\s+/g,' ').trim().toLowerCase()!=='creative direction')return;
   const section=heading.closest('section');
   if(section)section.remove();
   else heading.closest('.section,.content-block,.creative-direction')?.remove();
  });
 };
 clean();
 const observer=new MutationObserver(clean);
 observer.observe(document.querySelector('main')||body,{childList:true,subtree:true});
 new MutationObserver(clean).observe(body,{attributes:true,attributeFilter:['data-theme']});
})();
