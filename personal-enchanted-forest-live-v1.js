/* Enchanted Forest v1.1 — automatic theme atmosphere, governed by the shared Atmosphere engine.
 * No standalone sound/effect buttons, no independent audio, no default-theme mutation.
 */
(()=>{'use strict';
 const body=document.body;
 if(!body?.classList.contains('ws-parity')||location.hostname!=='sudipdas.is-a.dev'||
    window.PORTFOLIO_PREVIEW_MODE===true||body.dataset.wsLiveNativeApproved!=='true'||
    body.dataset.wsCatalogRelease!=='enchanted-forest')return;
 const picker=document.getElementById('theme-select');if(!picker)return;
 const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const saveData=()=>navigator.connection?.saveData===true;
 const art=()=>document.querySelector('main>.hero .hero-art')||document.querySelector('.hero-art');
 const state=()=>window.__wsAtmosphere328?.getStatus?.()||{};
 const allowed=()=>{const s=state();return s.mode!=='off'&&s.effective!=='off'&&body.dataset.atmosphereMode!=='off'&&body.dataset.atmosphereTier!=='off'};
 const tier=()=>state().effective||body.dataset.atmosphereTier||'balanced';
 const selected=()=>body.dataset.theme==='enchanted-forest'&&picker.value==='enchanted-forest';
 let canvas=null,ctx=null,raf=0,last=0,active=false,particles=[];
 const rand=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
 function count(){const s=state();return s.mode==='cinematic'?12:tier()==='eco'?8:18}
 function remove(){if(raf)cancelAnimationFrame(raf);raf=0;canvas?.remove();canvas=null;ctx=null;particles=[];active=false;body.dataset.wsForestFireflies='inactive'}
 function resize(){
  const host=art();if(!host||!canvas||!ctx)return;
  const r=host.getBoundingClientRect(),dpr=Math.min(1.5,window.devicePixelRatio||1);
  canvas.width=Math.max(1,Math.floor(r.width*dpr));canvas.height=Math.max(1,Math.floor(r.height*dpr));
  canvas.style.width=r.width+'px';canvas.style.height=r.height+'px';ctx.setTransform(dpr,0,0,dpr,0,0);
  particles=Array.from({length:count()},(_,i)=>({x:rand(i+2)*r.width,y:rand(i+71)*r.height,
   r:1.0+rand(i+31)*1.45,phase:rand(i+90)*6.28,speed:.035+rand(i+8)*.075,
   drift:(rand(i+51)-.5)*.055,sway:0.10+rand(i+41)*.18,lift:0.07+rand(i+61)*.13,
   pulseOffset:rand(i+111)*6.28,twinkle:0.45+rand(i+121)*.55}));
 }
 function draw(now){
  if(!active||document.hidden||!ctx||!canvas?.isConnected)return;
  if(now-last<60){raf=requestAnimationFrame(draw);return}
  last=now;const host=art(),w=host?.clientWidth||0,h=host?.clientHeight||0;ctx.clearRect(0,0,w,h);
  for(let i=0;i<particles.length;i++){
   const p=particles[i],t=now/1000;
   p.x+=p.drift+Math.sin(t*.42+p.phase)*p.sway;
   p.y+=Math.cos(t*.31+p.phase)*p.lift-p.speed;
   if(p.y< -14)p.y=h+12;if(p.y>h+14)p.y=-12;if(p.x< -14)p.x=w+12;if(p.x>w+14)p.x=-12;
   const wave=(1+Math.sin(t*.78+p.phase+p.pulseOffset))/2;
   const pulse=(.10+Math.pow(wave,2.6)*.90)*p.twinkle;
   const radius=p.r*(4.2+wave*2.4);
   const glow=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,radius);
   glow.addColorStop(0,'rgba(250,255,220,'+(pulse*.96)+')');
   glow.addColorStop(.16,'rgba(210,255,157,'+(pulse*.72)+')');
   glow.addColorStop(.48,'rgba(180,245,133,'+(pulse*.25)+')');
   glow.addColorStop(1,'rgba(180,245,133,0)');
   ctx.fillStyle=glow;ctx.beginPath();ctx.arc(p.x,p.y,radius,0,Math.PI*2);ctx.fill();
   ctx.globalAlpha=Math.min(1,pulse*1.1);ctx.fillStyle='#f7ffd7';ctx.beginPath();ctx.arc(p.x,p.y,Math.max(.55,p.r*.48),0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
  }
  raf=requestAnimationFrame(draw);
 }
 function start(){
  const host=art();if(!host||!selected()||!allowed()||reduce?.matches||saveData()){remove();return}
  if(!canvas){canvas=document.createElement('canvas');canvas.id='ws-enchanted-fireflies';canvas.setAttribute('aria-hidden','true');host.prepend(canvas)}
  ctx=canvas.getContext('2d',{alpha:true});if(!ctx){remove();return}
  active=true;resize();body.dataset.wsForestFireflies='active';if(raf)cancelAnimationFrame(raf);raf=requestAnimationFrame(draw);
 }
 function sync(){if(selected()&&allowed()&&!reduce?.matches&&!saveData())start();else remove()}
 picker.addEventListener('change',()=>queueMicrotask(sync));window.addEventListener('ws-atmosphere-change',sync);
 const observer=window.MutationObserver?new window.MutationObserver(sync):null;
 observer?.observe(body,{attributes:true,attributeFilter:['data-theme','data-atmosphere-mode','data-atmosphere-tier','data-ws-live-native-approved','data-ws-catalog-release']});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0}else sync()});
 window.addEventListener('resize',()=>{if(active){resize();if(raf)cancelAnimationFrame(raf);raf=requestAnimationFrame(draw)}},{passive:true});
 reduce?.addEventListener?.('change',sync);window.addEventListener('pagehide',()=>{observer?.disconnect();remove()},{once:true});
 sync();window.EnchantedForestLive=Object.freeze({version:'1.1.0',fireflies:()=>active,refresh:sync});
})();

/* Remove only the obsolete Creative Direction panel on the designated public preview.
 * Match its complete visible copy, then remove the smallest containing card.
 * Never run on the published personal website or other themes.
 */
(()=>{
 'use strict';
 const body=document.body;
 if(!body||location.hostname!=='sudip-das-preview.pages.dev')return;
 const normalize=el=>(el.textContent||'').replace(/\\s+/g,' ').trim().toLowerCase();
 const matches=el=>{
  const text=normalize(el);
  return text.includes('creative direction')&&
   text.includes('enchanted forest')&&
   text.includes('cinematic woodland layers')&&
   text.includes('luminous lime')&&
   text.includes('sweeping organic layout');
 };
 const removePanel=()=>{
  if(body.dataset.theme!=='enchanted-forest')return;
  const candidates=[...document.querySelectorAll('main *')].filter(matches);
  for(const candidate of candidates){
   // Descend to the smallest element that still contains the complete card copy.
   let target=candidate;
   while(target.children.length){
    const child=[...target.children].find(matches);
    if(!child)break;
    target=child;
   }
   if(target!==document.querySelector('main')&&target.parentElement)target.remove();
  }
 };
 removePanel();
 const observer=new MutationObserver(removePanel);
 observer.observe(document.querySelector('main')||body,{childList:true,subtree:true});
 new MutationObserver(removePanel).observe(body,{attributes:true,attributeFilter:['data-theme']});
 window.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
})();
