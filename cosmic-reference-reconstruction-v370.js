/* Cosmic Reference Reconstruction v3.70 — native responsive SVG, no image overlay.
 * Keeps the real portrait, all existing theme controls, and the original
 * WebStudio plugins. Only mounts artwork when the Cosmic theme is selected.
 * Geometry is measured from the real photo each time the layout changes. */
(()=>{'use strict';
 const art=document.querySelector('main>.hero .hero-art');
 const core=art?.querySelector('.core');
 const root=document.body;
 if(!art||!core)return;
 const NS='http://www.w3.org/2000/svg';
 const svgEl=(name,attrs={})=>{
   const el=document.createElementNS(NS,name);
   for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));
   return el;
 };
 const stage=svgEl('svg',{class:'cosmic-reference-stage','aria-hidden':'true',focusable:'false',preserveAspectRatio:'none'});
 const defs=svgEl('defs');
 const track=svgEl('linearGradient',{id:'cosmic370Track',x1:'0%',y1:'0%',x2:'100%',y2:'100%'});
 for(const [o,color]of [['0%','#25e8ff'],['43%','#a5adff'],['67%','#6af8ff'],['100%','#b052ff']]){
   track.append(svgEl('stop',{offset:o,'stop-color':color}));
 }
 defs.append(track);stage.append(defs);
 const ring=(className,attrs={})=>{const el=svgEl('circle',{class:className,cx:0,cy:0,r:1,...attrs});stage.append(el);return el};
 const rings=[
  ring('cosmic370-outer-halo'),
  ring('cosmic370-outer-ring'),
  ring('cosmic370-outer-photon',{pathLength:100}),
  ring('cosmic370-inner-dashes',{pathLength:100}),
  ring('cosmic370-violet-rim'),
  ring('cosmic370-cyan-rim'),
  ring('cosmic370-inner-light',{pathLength:100}),
  ring('cosmic370-quiet-orbit',{pathLength:100})
 ];
 const nodes=[
  svgEl('circle',{class:'cosmic370-starlight cosmic370-star-a',r:2.7}),
  svgEl('circle',{class:'cosmic370-starlight cosmic370-star-b',r:3.2}),
  svgEl('circle',{class:'cosmic370-starlight cosmic370-star-c',r:2.2})
 ];
 nodes.forEach(n=>stage.append(n));
 const plaque=document.createElement('div');
 plaque.className='cosmic-reference-nameplate';
 plaque.setAttribute('aria-label','Sudip Das, Technology builder');
 const strong=document.createElement('strong');strong.textContent='Sudip Das';
 const subtitle=document.createElement('span');subtitle.textContent='Technology builder';
 plaque.append(strong,subtitle);
 stage.hidden=true;plaque.hidden=true;
 art.prepend(stage);art.append(plaque);
 let queued=0,observer;
 const schedule=()=>{if(!queued)queued=requestAnimationFrame(()=>{queued=0;layout()})};
 function layout(){
  const active=root.dataset.theme==='design-2';
  art.dataset.cosmicReference=active?'on':'off';
  stage.hidden=!active;plaque.hidden=!active;
  if(!active)return;
  const a=art.getBoundingClientRect(),c=core.getBoundingClientRect();
  if(!art.offsetWidth||!art.offsetHeight||!c.width||!c.height)return;
  const sx=a.width/art.offsetWidth,sy=a.height/art.offsetHeight;
  if(!sx||!sy)return;
  const cx=(c.left+c.width/2-a.left)/sx;
  const cy=(c.top+c.height/2-a.top)/sy;
  const photoRadius=Math.min(c.width/sx,c.height/sy)/2;
  const mobile=window.matchMedia('(max-width:760px)').matches;
  const R=Math.max(photoRadius+18,Math.min(photoRadius*1.47,art.clientWidth/2-(mobile?13:17),cy-16,art.clientHeight-cy-(mobile?165:74)));
  const labelTop=cy+R+19;
  stage.setAttribute('viewBox',`0 0 ${art.clientWidth} ${art.clientHeight}`);
  const rr=[R+6,R,R-22,photoRadius+29,photoRadius+12,photoRadius+7,photoRadius+19,R-44];
  rings.forEach((el,i)=>{el.setAttribute('cx',cx.toFixed(2));el.setAttribute('cy',cy.toFixed(2));el.setAttribute('r',Math.max(2,rr[i]).toFixed(2))});
  const starAngles=[-93,13,135];
  nodes.forEach((node,i)=>{const t=starAngles[i]*Math.PI/180;node.setAttribute('cx',(cx+R*Math.cos(t)).toFixed(2));node.setAttribute('cy',(cy+R*Math.sin(t)).toFixed(2))});
  plaque.style.left=cx.toFixed(2)+'px';
  plaque.style.top=labelTop.toFixed(2)+'px';
  const specs={a:{angle:-55,side:'right'},b:{angle:-150,side:'left'},c:{angle:148,side:'left'},d:{angle:40,side:'right'}};
  for(const chip of art.querySelectorAll('.ws-orbit-chip')){
    const spec=specs[chip.dataset.pos];if(!spec)continue;
    const t=spec.angle*Math.PI/180;
    const x=cx+R*Math.cos(t),y=cy+R*Math.sin(t);
    const px=x.toFixed(2)+'px',py=y.toFixed(2)+'px';
    if(chip.style.getPropertyValue('--cosmic370-x')!==px)chip.style.setProperty('--cosmic370-x',px);
    if(chip.style.getPropertyValue('--cosmic370-y')!==py)chip.style.setProperty('--cosmic370-y',py);
    if(chip.dataset.cosmic370Side!==spec.side)chip.dataset.cosmic370Side=spec.side;
  }
  art.dataset.cosmic370Ready='true';
 }
 const theme=document.getElementById('theme-select');
 theme?.addEventListener('change',()=>{layout();schedule()});
 window.addEventListener('resize',schedule,{passive:true});
 window.addEventListener('orientationchange',schedule,{passive:true});
 window.addEventListener('ws-atmosphere-change',schedule);
 if('ResizeObserver'in window){
  const ro=new ResizeObserver(schedule);ro.observe(art);ro.observe(core);
 }
 observer=new MutationObserver(schedule);
 observer.observe(art,{childList:true,subtree:false});
 new MutationObserver(()=>{layout();schedule()}).observe(root,{attributes:true,attributeFilter:['data-theme']});
 document.fonts?.ready?.then(schedule).catch(()=>{});
 schedule();requestAnimationFrame(schedule);
})();