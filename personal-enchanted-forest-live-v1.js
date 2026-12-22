/* Enchanted Forest v1.1 — automatic theme atmosphere, governed by the shared Atmosphere engine.
 * No standalone sound/effect buttons, no independent audio, no default-theme mutation.
 */
(()=>{'use strict';
 const body=document.body;
 const previewHost=location.hostname==='sudip-das-preview.pages.dev';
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
 let canvas=null,ctx=null,raf=0,last=0,active=false,particles=[];
 const rand=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
 function count(){const t=tier();return t==='cinematic'?42:t==='eco'?12:26}
 function remove(){if(raf)cancelAnimationFrame(raf);raf=0;canvas?.remove();canvas=null;ctx=null;particles=[];active=false;body.dataset.wsForestFireflies='inactive'}
 function resize(){
  const host=art();if(!host||!canvas||!ctx)return;
  const r=host.getBoundingClientRect(),dpr=Math.min(1.5,window.devicePixelRatio||1);
  canvas.width=Math.max(1,Math.floor(r.width*dpr));canvas.height=Math.max(1,Math.floor(r.height*dpr));
  canvas.style.width=r.width+'px';canvas.style.height=r.height+'px';ctx.setTransform(dpr,0,0,dpr,0,0);
  particles=Array.from({length:count()},(_,i)=>({x:rand(i+2)*r.width,y:rand(i+71)*r.height,
   r:1.1+rand(i+31)*1.7,phase:rand(i+90)*6.28,speed:(.10+rand(i+8)*.28)*(tier()==='eco'?.65:1),drift:(rand(i+51)-.5)*.22}));
 }
 function draw(now){
  if(!active||document.hidden||!ctx||!canvas?.isConnected)return;
  if(now-last<60){raf=requestAnimationFrame(draw);return}
  last=now;const host=art(),w=host?.clientWidth||0,h=host?.clientHeight||0;ctx.clearRect(0,0,w,h);
  for(let i=0;i<particles.length;i++){
   const p=particles[i];p.y-=p.speed;p.x+=Math.sin(now/1700+p.phase)*.12+p.drift;
   if(p.y< -12){p.y=h+10;p.x=rand(i+Math.floor(now/5000))*w}if(p.x<0)p.x=w;if(p.x>w)p.x=0;
   const pulse=.22+.78*Math.pow((1+Math.sin(now/820+p.phase))/2,2),radius=p.r*5.2;
   const glow=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,radius);
   glow.addColorStop(0,'rgba(247,255,203,'+(pulse*.92)+')');glow.addColorStop(.18,'rgba(189,255,133,'+(pulse*.7)+')');
   glow.addColorStop(.55,'rgba(255,206,135,'+(pulse*.16)+')');glow.addColorStop(1,'rgba(189,255,133,0)');
   ctx.fillStyle=glow;ctx.beginPath();ctx.arc(p.x,p.y,radius,0,Math.PI*2);ctx.fill();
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