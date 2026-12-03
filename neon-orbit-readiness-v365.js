/* Neon Studio: reveal five satellites only after the original orbit renderer
   positions the left and right badges. Do not rewrite orbit geometry. */
(() => {
  'use strict';
  const root=document.body;
  const findArt=()=>document.querySelector('main>.hero.hd-hero>.hero-art');
  let raf=0,tries=0,startedAt=0;
  const cancel=()=>{if(raf){cancelAnimationFrame(raf);raf=0}};
  function run(){
    raf=0;
    const art=findArt();
    if(!art||root.dataset.theme!=='neon-studio')return;
    const r=art.getBoundingClientRect(),center=r.left+r.width/2;
    const chips=Object.fromEntries([...art.querySelectorAll('.ws-orbit-chip[data-pos]')].map(e=>[e.dataset.pos,e]));
    const glyph=id=>chips[id]?.querySelector('.ws-orbit-glyph')?.getBoundingClientRect();
    const centers=Object.fromEntries(['a','b','c','d','e'].map(id=>{
      const g=glyph(id);return[id,g?g.left+g.width/2:null];
    }));
    const usable=['a','b','c','d','e'].every(id=>Number.isFinite(centers[id]));
    const placed=usable&&centers.a>center+12&&centers.c>center+12&&centers.e>center+12&&centers.b<center-12&&centers.d<center-12;
    tries++;
    // The five glyph centers must occupy their intended orbital sides.
    // Do not wait for animation subpixel stability: that can oscillate.
    if(placed && performance.now()-startedAt>=550){art.dataset.neonOrbitReady='true';art.removeAttribute('data-neon-orbit-failed');return;}
    if(tries>=180){art.dataset.neonOrbitFailed='true';return;}
    raf=requestAnimationFrame(run);
  }
  function reset(){
    cancel();tries=0;startedAt=performance.now();
    const art=findArt();
    if(!art)return;
    art.removeAttribute('data-neon-orbit-failed');
    if(root.dataset.theme==='neon-studio'){
      art.removeAttribute('data-neon-orbit-ready');
      raf=requestAnimationFrame(run);
    } else art.removeAttribute('data-neon-orbit-ready');
  }
  new MutationObserver(reset).observe(root,{attributes:true,attributeFilter:['data-theme']});
  window.addEventListener('resize',reset,{passive:true});
  reset();
})();