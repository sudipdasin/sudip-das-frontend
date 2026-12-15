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
 const stagedTheme=body.dataset.wsPreviewAvailableTheme;
 const stagedWorld=body.dataset.wsPreviewWorld;
 const approvedThemes=(body.dataset.wsPreviewAvailableThemes||'').split(',')
  .filter(id=>Object.prototype.hasOwnProperty.call(THEMES,id));
 const picker=document.getElementById('theme-select');
 if(!picker||!Object.prototype.hasOwnProperty.call(THEMES,stagedTheme)||
    stagedWorld!=='scene'&&!THEMES[stagedTheme].includes(stagedWorld)||
    !approvedThemes.includes(stagedTheme)||
    (approvedThemes.length!==1&&approvedThemes.length!==10))return;
 let layer=null,serial=0;
 const activeTheme=()=>body.dataset.theme;
 const active=()=>approvedThemes.includes(activeTheme())&&picker.value===activeTheme();
 function reset(){
  serial++;
  layer?.remove();layer=null;
  body.dataset.wsPreviewWorldStatus='inactive';
 }
 function sync(){
  reset();
  if(!active())return;
  const theme=activeTheme();
  const world=theme===stagedTheme?stagedWorld:'scene';
  const actualWorld=world==='scene'?THEMES[theme][0]:world;
  if(!THEMES[theme].includes(actualWorld)){
   body.dataset.wsPreviewWorldStatus='unavailable';return;
  }
  const token=serial;
  // The currently staged theme uses its owner-selected scene. Other themes
  // use their first exact source scene from the approved original package.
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
  schema:'webstudio-native-world-preview/1',themes:approvedThemes,stagedTheme,source:'first-party-extracted-svg',
  active:()=>active()&&body.dataset.wsPreviewWorldStatus==='applied'
 });
 sync();
})();
