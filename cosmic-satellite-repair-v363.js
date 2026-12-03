/* Cosmic-only, read-only visual layout repair; no network or editing actions. */
(()=>{'use strict';
const art=document.querySelector('main>.hero.hd-hero>.hero-art');
if(!art)return;
const core=art.querySelector('.core');
const caption=art.querySelector('.portrait-caption');
if(!core)return;
const angles={a:[-68,-85],b:[9,0],c:[145,190,205],d:[70,85,105,125,230,275,310,47,-50]};
let pending=false;
const set=(el,key,value)=>{if(el.style.getPropertyValue(key)!==value)el.style.setProperty(key,value)};
const intersects=(a,b,margin=7)=>!!b&&
 a.x<b.right+margin&&a.right>b.left-margin&&
 a.y<b.bottom+margin&&a.bottom>b.top-margin;
function update(){
 const chips=[...art.querySelectorAll('.ws-orbit-chip[data-pos]')];
 if(document.body.dataset.theme!=='design-2'){
  art.style.removeProperty('--cosmic-satellite-size');
  art.style.removeProperty('--cosmic-glyph-size');
  chips.forEach(c=>{c.style.removeProperty('--cosmic-badge-x');c.style.removeProperty('--cosmic-badge-y')});
  return;
 }
 const a=art.getBoundingClientRect(),c=core.getBoundingClientRect();
 if(!a.width||!c.width||!art.offsetWidth||!art.offsetHeight||chips.length!==4)return;
 const sx=Math.max(.2,a.width/art.offsetWidth),sy=Math.max(.2,a.height/art.offsetHeight);
 const scale=Math.sqrt(sx*sy);
 const size=Math.max(36,Math.min(48,window.innerWidth*.034));
 const localSize=(size/scale).toFixed(2)+'px';
 set(art,'--cosmic-satellite-size',localSize);
 set(art,'--cosmic-glyph-size',(18/scale).toFixed(2)+'px');
 const center={x:c.left+c.width/2,y:c.top+c.height/2};
 const radius=Math.max(c.width,c.height)/2+size/2+12;
 const used=[],cap=caption?.getBoundingClientRect();
 for(const chip of chips){
  const choices=angles[chip.dataset.pos]||[0];let chosen=null,penalty=Infinity;
  for(const degrees of choices){
   const theta=degrees*Math.PI/180;
   const x=Math.max(size/2+9,Math.min(window.innerWidth-size/2-9,center.x+radius*Math.cos(theta)));
   const y=center.y+radius*Math.sin(theta);
   const rect={x:x-size/2,y:y-size/2,right:x+size/2,bottom:y+size/2};
   const cost=(intersects(rect,cap)?100:0)+used.filter(b=>intersects(rect,b,3)).length*100;
   if(cost<penalty){penalty=cost;chosen={x,y,rect}}
   if(cost===0)break;
  }
  if(!chosen)continue;
  used.push(chosen.rect);
  set(chip,'--cosmic-badge-x',((chosen.x-a.left)/sx).toFixed(2)+'px');
  set(chip,'--cosmic-badge-y',((chosen.y-a.top)/sy).toFixed(2)+'px');
  if(!chip.title&&chip.getAttribute('aria-label'))chip.title=chip.getAttribute('aria-label');
 }
}
function schedule(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;update()})}
const resize=new ResizeObserver(schedule);resize.observe(art);resize.observe(core);if(caption)resize.observe(caption);
new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['data-theme']});
new MutationObserver(schedule).observe(art,{attributes:true,attributeFilter:['data-hero-profile','data-orbit-geometry'],childList:true});
window.addEventListener('resize',schedule,{passive:true});
schedule();setTimeout(schedule,250);setTimeout(schedule,1300);
})();