/* Preview-only original WebStudio artwork layer for the ONE owner-staged theme.
 * Each SVG is copied byte-for-byte from a reviewed first-party standalone
 * package. We keep all native portfolio sections/panels/handlers in place.
 * No external network, user input URLs, D1 writes, audio or auto-publish.
 */
(()=>{'use strict';
 const body=document.body;
 if(!body?.classList.contains('ws-parity')||
    body.dataset.wsPreviewOnly!=='true'||
    location.hostname!=='sudip-das-frontend.pages.dev'||
    window.PORTFOLIO_PREVIEW_MODE!==true)return;
 const THEMES=Object.freeze({"cosmic-aurora":["nebula-sanctuary","orbital-dawn","starlight-voyage"],"noir-atelier":["gilded-gallery","midnight-atelier","monograph-hall"],"prism-tide":["opal-tides","glass-bloom","morning-caustics"],"kinetic-pop":["electric-play","signal-geometry","neon-rhythm"],"emerald-sanctuary":["botanical-arcade","sunroom-estate","verdant-terrace"],"holo-future":["quantum-grid","neon-portal","data-constellation"],"aether-canvas":["paper-atlas","soft-assemblage","atelier-notebook"],"enchanted-forest":["moonriver","firefly-glade","moonlit-hills","lotus-lagoon","violet-dreamwood","azure-whispers"],"chrono-bloom":["hourglass-orchard","meridian-bloomfield","eclipse-conservatory"],"velvet-singularity":["obsidian-pulse","mercury-drapery","gravity-silk-stage"]});
 const theme=body.dataset.wsPreviewAvailableTheme;
 const world=body.dataset.wsPreviewWorld;
 const picker=document.getElementById('theme-select');
 if(!picker||!Object.prototype.hasOwnProperty.call(THEMES,theme)||
    world!=='scene'&&!THEMES[theme].includes(world))return;
 let layer=null,serial=0;
 const active=()=>body.dataset.theme===theme&&picker.value===theme;
 function reset(){
  serial++;
  layer?.remove();layer=null;
  body.dataset.wsPreviewWorldStatus='inactive';
 }
 function sync(){
  reset();
  if(!active())return;
  const actualWorld=world==='scene'?THEMES[theme][0]:world;
  if(!THEMES[theme].includes(actualWorld)){
   body.dataset.wsPreviewWorldStatus='unavailable';return;
  }
  const token=serial;
  // "scene" resolves to the FIRST original theme world, never a blank stage.
  // Only a fixed first-party SVG extracted from the original package.
  const url='/webstudio/native-preview-worlds/'+theme+'/'+actualWorld+'.svg';
  body.dataset.wsPreviewWorldStatus='loading';
  const img=new Image();
  img.decoding='async';
  img.onload=()=>{
   if(token!==serial||!active())return;
   const hero=document.querySelector('main>.hero')||document.querySelector('.hero');
   if(!hero){body.dataset.wsPreviewWorldStatus='unavailable';return}
   const el=document.createElement('div');
   el.id='ws-native-preview-world';
   el.setAttribute('aria-hidden','true');
   el.style.backgroundImage='url("'+url+'")';
   hero.insertBefore(el,hero.firstChild);
   layer=el;
   body.dataset.wsPreviewWorldStatus='applied';
  };
  img.onerror=()=>{
   if(token===serial)body.dataset.wsPreviewWorldStatus='unavailable';
  };
  img.src=url;
 }
 picker.addEventListener('change',()=>queueMicrotask(sync));
 window.addEventListener('pagehide',reset,{once:true});
 window.WebStudioNativePreviewWorld=Object.freeze({
  schema:'webstudio-native-world-preview/1',theme,world,source:'first-party-extracted-svg',
  active:()=>active()&&body.dataset.wsPreviewWorldStatus==='applied'
 });
 sync();
})();
