/* Read-only WebStudio-to-personal preview sync. Never runs on production host. */
(()=>{'use strict';
 if(window.PORTFOLIO_PREVIEW_MODE!==true||location.hostname!=='preview-personalweb.sudip-das-frontend.pages.dev')return;
 const API='https://webstudio-personal-preview-state.sudipdasin.workers.dev/v1/selected';
 const THEMES=Object.freeze({"cosmic-aurora":"Cosmic Aurora","noir-atelier":"Noir Atelier","prism-tide":"Prism Tide","kinetic-pop":"Kinetic Pop","emerald-sanctuary":"Emerald Sanctuary","holo-future":"Holo Future","aether-canvas":"Aether Canvas","enchanted-forest":"Enchanted Forest","chrono-bloom":"Chrono Bloom","velvet-singularity":"Velvet Singularity"});
 const body=document.body;let id=null,revision=null,busy=false,panel,activeRelease=null;
 const BACKGROUNDS=Object.freeze({"cosmic-aurora":["nebula-sanctuary","orbital-dawn","starlight-voyage"],"noir-atelier":["gilded-gallery","midnight-atelier","monograph-hall"],"prism-tide":["opal-tides","glass-bloom","morning-caustics"],"kinetic-pop":["electric-play","signal-geometry","neon-rhythm"],"emerald-sanctuary":["botanical-arcade","sunroom-estate","verdant-terrace"],"holo-future":["quantum-grid","neon-portal","data-constellation"],"aether-canvas":["paper-atlas","soft-assemblage","atelier-notebook"],"enchanted-forest":["moonriver","firefly-glade","moonlit-hills","lotus-lagoon","violet-dreamwood","azure-whispers"],"chrono-bloom":["hourglass-orchard","meridian-bloomfield","eclipse-conservatory"],"velvet-singularity":["obsidian-pulse","mercury-drapery","gravity-silk-stage"]});
 const SHADERS=Object.freeze(["orbit-rings","paper-light","terminal-rain","aurora-curtain","neon-lanes","cosmic-dust","obsidian-glass"]);
 const PLUGINS=Object.freeze(["theme","hero","atmosphere","quick-menu","portfolio"]);
 const ELEMENTS=Object.freeze(["image","background","button","smart-button","smart-panel","header","footer","navigation","typography","icon","card","form","badge","divider","link"]);
 const EFFECTS=['none','glow','gradient'],MOTIONS=['system','on','off'];
 function validRelease(b,theme){
  if(!b||b.schema!=='webstudio-personal-bundle/1'||b.themeId!==theme||
   !Object.hasOwn(BACKGROUNDS,theme)||typeof b.backgroundId!=='string'||
   !(b.backgroundId==='scene'||BACKGROUNDS[theme].includes(b.backgroundId))||
   !EFFECTS.includes(b.effect)||!MOTIONS.includes(b.motion)||
   !(b.shaderId==='none'||SHADERS.includes(b.shaderId))||
   !Array.isArray(b.plugins)||b.plugins.length>PLUGINS.length||
   b.plugins.some(x=>!PLUGINS.includes(x))||new Set(b.plugins).size!==b.plugins.length||
   !Array.isArray(b.elements)||JSON.stringify(b.elements)!==JSON.stringify(ELEMENTS))
   throw Error('Release content was not verified');
  return b;
 }

 function banner(){
  if(panel)return panel;
  panel=document.createElement('aside');panel.id='ws-staged-theme-status';
  panel.setAttribute('role','status');panel.setAttribute('aria-live','polite');
  const label=document.createElement('span');label.id='ws-staged-theme-label';
  const design=document.createElement('a');design.id='ws-staged-theme-design';
  design.target='_blank';design.rel='noopener noreferrer';design.textContent='Full original design';
  const check=document.createElement('button');check.type='button';check.textContent='Refresh theme';
  check.addEventListener('click',()=>void refresh());
  const inventory=document.createElement('details');inventory.id='ws-stage-release-inventory';
  const summary=document.createElement('summary');summary.textContent='Release components';
  const list=document.createElement('p');list.id='ws-stage-release-list';
  inventory.append(summary,list);
  panel.append(label,design,check,inventory);body.insertBefore(panel,body.firstChild);return panel;
 }
 function message(s,show=false){
  const bar=banner();bar.querySelector('#ws-staged-theme-label').textContent=s;
  bar.querySelector('#ws-staged-theme-design').hidden=!show;
 }
 /* Publishing to the preview catalog must NEVER restyle the default portfolio.
  * Theme-specific world/effect/shader settings apply only after a visitor
  * actually selects this same server-verified theme and staging revision.
  */
 function applyActive(){
  const active=!!activeRelease&&id!==null&&revision!==null&&
   body.dataset.theme===id&&body.dataset.wsPreviewAvailableTheme===id&&
   body.dataset.wsReleaseRevision===String(revision);
  if(active){
   body.dataset.wsPreviewSelected=id;
   document.documentElement.dataset.wsPreviewSelected=id;
   if(activeRelease.backgroundId==='scene')body.style.removeProperty('--stage-art');
   else body.style.setProperty('--stage-art',
    'url("/webstudio/v4-backgrounds/'+id+'/'+activeRelease.backgroundId+'.svg")');
   body.dataset.wsEffect=activeRelease.effect;
   body.dataset.wsMotion=activeRelease.motion;
   body.dataset.wsReleasePlugins=activeRelease.plugins.join(',');
   window.WebStudioShaderStage?.apply(activeRelease.shaderId,activeRelease.motion);
  }else{
   delete body.dataset.wsPreviewSelected;
   delete document.documentElement.dataset.wsPreviewSelected;
   body.style.removeProperty('--stage-art');
   delete body.dataset.wsEffect;delete body.dataset.wsMotion;
   delete body.dataset.wsReleasePlugins;
   window.WebStudioShaderStage?.apply('none','off');
  }
 }
 function select(theme,rev,release){
  const b=validRelease(release,theme);

  if(!Object.hasOwn(THEMES,theme)||!Number.isSafeInteger(rev)||rev<=0)throw Error('untrusted theme state');
  if(id===theme&&revision===rev)return;
   body.removeAttribute('data-ws-theme-pack');body.removeAttribute('data-ws-theme-preview');
  document.getElementById('ws-glass-canopy-preview-banner')?.remove();
  banner().querySelector('#ws-staged-theme-design').href=
   'https://webstudio-v2.webstudio-admin.pages.dev/admin/theme-library/themes/'+encodeURIComponent(theme)+'/index.html';
  const label=b.backgroundId==='scene'?'Original scene':b.backgroundId.replaceAll('-',' ');
  message('STAGED v1.2 · revision '+rev+' · '+THEMES[theme]+' · '+label+' · '+b.effect+' · '+b.plugins.length+' customer plugins · Production unchanged',true);
  banner().querySelector('#ws-stage-release-list').textContent=
   'Theme: '+THEMES[theme]+' · World: '+label+' · Effect: '+b.effect+
   ' · Shader: '+b.shaderId+' · Motion: '+b.motion+
   ' · Plugins: '+b.plugins.join(', ')+' · Components: '+b.elements.join(', ');
  activeRelease=b;
  id=theme;revision=rev;applyActive();
 }
 async function refresh(){
  if(busy)return;busy=true;
  try{
   const response=await fetch(API,{method:'GET',mode:'cors',credentials:'omit',
     redirect:'error',cache:'no-store',signal:AbortSignal.timeout(12000)});
   if(!response.ok||!(response.headers.get('content-type')||'').includes('application/json'))throw Error('bridge unavailable');
   const state=await response.json();
   if(state?.schema!=='webstudio-personal-preview-selection/1'||state.previewOnly!==true||
      state.productionChanged!==false||typeof state.selected!=='boolean')throw Error('unexpected bridge response');
   if(state.selected){
    const fallback={schema:'webstudio-personal-bundle/1',themeId:state.themeId,backgroundId:'scene',
     effect:'none',shaderId:'none',motion:'system',plugins:[...PLUGINS],elements:[...ELEMENTS]};
    select(state.themeId,state.revision,state.release||fallback);
   }
   else{id=null;revision=null;activeRelease=null;applyActive();
    message('PERSONAL PREVIEW · No WebStudio theme selected');}
  }catch{if(id===null)message('PERSONAL PREVIEW · Theme sync unavailable · Existing design retained')}
  finally{busy=false}
 }
 document.getElementById('theme-select')?.addEventListener('change',applyActive);
 void refresh();
 window.addEventListener('focus',()=>void refresh());
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refresh()});
 window.setInterval(()=>{if(!document.hidden)void refresh()},30000);
 window.WebStudioPersonalPreviewSync=Object.freeze({refresh,getStatus:()=>({themeId:id,revision,release:activeRelease})});
})();