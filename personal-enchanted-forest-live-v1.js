/* Enchanted Forest live ambience — lightweight, opt-in, first-party only. */
(()=>{'use strict';
 const body=document.body;
 if(!body?.classList.contains('ws-parity')||location.hostname!=='sudipdas.is-a.dev'||window.PORTFOLIO_PREVIEW_MODE===true)return;
 const picker=document.getElementById('theme-select');
 if(picker&&[...picker.options].some(option=>option.value==='enchanted-forest')){
  picker.value='enchanted-forest';picker.dispatchEvent(new Event('change',{bubbles:true}));
 }
 if(body.dataset.theme!=='enchanted-forest')return;
 const hero=document.querySelector('main>.hero')||document.querySelector('.hero');
 const art=hero?.querySelector('.hero-art');
 if(!hero||!art)return;
 if(!document.getElementById('ws-native-preview-world')){
  const scene=document.createElement('div');scene.id='ws-native-preview-world';
  scene.setAttribute('aria-hidden','true');
  scene.style.backgroundImage='url("/webstudio/native-preview-worlds/enchanted-forest/firefly-glade.svg")';
  hero.insertBefore(scene,hero.firstChild);
 }
 const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const saveData=!!navigator.connection?.saveData;
 const canvas=document.createElement('canvas');canvas.id='ws-enchanted-fireflies';
 canvas.setAttribute('aria-hidden','true');art.prepend(canvas);
 const controls=document.createElement('div');controls.className='ws-forest-controls';
 const motion=document.createElement('button');motion.type='button';motion.textContent='Fireflies on';
 motion.setAttribute('aria-pressed',String(!reduce?.matches&&!saveData));
 const sound=document.createElement('button');sound.type='button';sound.textContent='Forest sound off';
 sound.setAttribute('aria-pressed','false');
 controls.append(motion,sound);art.append(controls);
 let ctx=canvas.getContext('2d',{alpha:true}),raf=0,last=0,active=!reduce?.matches&&!saveData;
 let particles=[],audio=null,gain=null,soundTimer=0,soundOn=false,disposed=false;
 const rand=(n)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
 function resize(){
  const rect=art.getBoundingClientRect(),dpr=Math.min(1.5,devicePixelRatio||1);
  canvas.width=Math.max(1,Math.floor(rect.width*dpr));canvas.height=Math.max(1,Math.floor(rect.height*dpr));
  canvas.style.width=rect.width+'px';canvas.style.height=rect.height+'px';
  ctx?.setTransform(dpr,0,0,dpr,0,0);
  particles=Array.from({length:42},(_,i)=>({x:rand(i+2)*rect.width,y:rand(i+71)*rect.height,
   r:1.1+rand(i+31)*1.7,phase:rand(i+90)*6.28,speed:.12+rand(i+8)*.35,drift:(rand(i+51)-.5)*.25}));
 }
 function draw(now){
  if(disposed||!active||document.hidden||!ctx)return;
  if(now-last<55){raf=requestAnimationFrame(draw);return}last=now;
  const w=art.clientWidth,h=art.clientHeight;ctx.clearRect(0,0,w,h);
  for(let i=0;i<particles.length;i++){
   const p=particles[i];p.y-=p.speed;p.x+=Math.sin(now/1700+p.phase)*.12+p.drift;
   if(p.y< -12){p.y=h+10;p.x=rand(i+Math.floor(now/5000))*w}
   if(p.x<0)p.x=w;if(p.x>w)p.x=0;
   const pulse=.25+.75*Math.pow((1+Math.sin(now/820+p.phase))/2,2),radius=p.r*5.2;
   const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,radius);
   g.addColorStop(0,'rgba(247,255,203,'+(pulse*.92)+')');
   g.addColorStop(.18,'rgba(189,255,133,'+(pulse*.7)+')');
   g.addColorStop(.55,'rgba(255,206,135,'+(pulse*.16)+')');
   g.addColorStop(1,'rgba(189,255,133,0)');
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,radius,0,Math.PI*2);ctx.fill();
  }
  raf=requestAnimationFrame(draw);
 }
 function setMotion(value){
  active=!!value&&!reduce?.matches&&!saveData;
  motion.setAttribute('aria-pressed',String(active));motion.textContent=active?'Fireflies on':'Fireflies off';
  cancelAnimationFrame(raf);if(active&&!document.hidden){resize();raf=requestAnimationFrame(draw)}else if(ctx)ctx.clearRect(0,0,canvas.width,canvas.height);
 }
 motion.addEventListener('click',()=>setMotion(!active));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(raf);else if(active)raf=requestAnimationFrame(draw)});
 window.addEventListener('resize',()=>{if(active){resize();cancelAnimationFrame(raf);raf=requestAnimationFrame(draw)}},{passive:true});
 reduce?.addEventListener?.('change',e=>{if(e.matches)setMotion(false)});
 function chirp(){
  if(!audio||!gain||audio.state!=='running'||!soundOn)return;
  const start=audio.currentTime+.05;
  for(let i=0;i<3;i++){
   const osc=audio.createOscillator(),vol=audio.createGain(),at=start+i*.17;
   osc.type='sine';osc.frequency.setValueAtTime(1750+i*210,at);
   osc.frequency.exponentialRampToValueAtTime(2550+i*180,at+.08);
   vol.gain.setValueAtTime(.0001,at);vol.gain.exponentialRampToValueAtTime(.012,at+.035);
   vol.gain.exponentialRampToValueAtTime(.0001,at+.19);
   osc.connect(vol);vol.connect(gain);osc.start(at);osc.stop(at+.21);
   osc.onended=()=>{osc.disconnect();vol.disconnect()};
  }
 }
 async function toggleSound(){
  if(soundOn){soundOn=false;clearInterval(soundTimer);gain?.gain.setTargetAtTime(.0001,audio.currentTime,.08);
   sound.setAttribute('aria-pressed','false');sound.textContent='Forest sound off';return}
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
  try{audio=audio||new Audio();if(audio.state==='suspended')await audio.resume();
   gain=gain||audio.createGain();gain.gain.value=.32;gain.connect(audio.destination);
   soundOn=true;sound.setAttribute('aria-pressed','true');sound.textContent='Forest sound on';
   chirp();soundTimer=setInterval(chirp,8500+Math.random()*2500);
  }catch{soundOn=false;sound.textContent='Sound unavailable';sound.setAttribute('aria-pressed','false')}
 }
 sound.addEventListener('click',toggleSound);
 window.addEventListener('pagehide',()=>{disposed=true;cancelAnimationFrame(raf);clearInterval(soundTimer);
  if(audio&&audio.state!=='closed')audio.close().catch(()=>{})},{once:true});
 resize();setMotion(active);
 window.EnchantedForestLive=Object.freeze({version:'1.0.0',fireflies:()=>active,sound:()=>soundOn});
})();