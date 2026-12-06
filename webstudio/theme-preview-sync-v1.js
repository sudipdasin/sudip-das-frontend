/* Read-only WebStudio-to-personal preview sync. Never runs on production host. */
(()=>{'use strict';
 if(window.PORTFOLIO_PREVIEW_MODE!==true||location.hostname!=='preview-personalweb.sudip-das-frontend.pages.dev')return;
 const API='https://webstudio-personal-preview-state.sudipdasin.workers.dev/v1/selected';
 const THEMES=Object.freeze({"cosmic-aurora":"Cosmic Aurora","noir-atelier":"Noir Atelier","prism-tide":"Prism Tide","kinetic-pop":"Kinetic Pop","emerald-sanctuary":"Emerald Sanctuary","holo-future":"Holo Future","aether-canvas":"Aether Canvas","enchanted-forest":"Enchanted Forest","chrono-bloom":"Chrono Bloom","velvet-singularity":"Velvet Singularity"});
 const body=document.body;let id=null,revision=null,busy=false,panel;
 function banner(){
  if(panel)return panel;
  panel=document.createElement('aside');panel.id='ws-staged-theme-status';
  panel.setAttribute('role','status');panel.setAttribute('aria-live','polite');
  const label=document.createElement('span');label.id='ws-staged-theme-label';
  const design=document.createElement('a');design.id='ws-staged-theme-design';
  design.target='_blank';design.rel='noopener noreferrer';design.textContent='Full original design';
  const check=document.createElement('button');check.type='button';check.textContent='Refresh theme';
  check.addEventListener('click',()=>void refresh());
  panel.append(label,design,check);body.insertBefore(panel,body.firstChild);return panel;
 }
 function message(s,show=false){
  const bar=banner();bar.querySelector('#ws-staged-theme-label').textContent=s;
  bar.querySelector('#ws-staged-theme-design').hidden=!show;
 }
 function select(theme,rev){
  if(!Object.hasOwn(THEMES,theme)||!Number.isSafeInteger(rev)||rev<=0)throw Error('untrusted theme state');
  if(id===theme&&revision===rev)return;
  body.dataset.wsPreviewSelected=theme;document.documentElement.dataset.wsPreviewSelected=theme;
  body.removeAttribute('data-ws-theme-pack');body.removeAttribute('data-ws-theme-preview');
  document.getElementById('ws-glass-canopy-preview-banner')?.remove();
  banner().querySelector('#ws-staged-theme-design').href=
   'https://webstudio-v2.webstudio-admin.pages.dev/admin/theme-library/themes/'+encodeURIComponent(theme)+'/index.html';
  message('PERSONAL PREVIEW · '+THEMES[theme]+' · Production unchanged',true);
  id=theme;revision=rev;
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
   if(state.selected)select(state.themeId,state.revision);
   else{delete body.dataset.wsPreviewSelected;delete document.documentElement.dataset.wsPreviewSelected;
    id=null;revision=null;message('PERSONAL PREVIEW · No WebStudio theme selected');}
  }catch{if(id===null)message('PERSONAL PREVIEW · Theme sync unavailable · Existing design retained')}
  finally{busy=false}
 }
 void refresh();
 window.addEventListener('focus',()=>void refresh());
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refresh()});
 window.setInterval(()=>{if(!document.hidden)void refresh()},30000);
 window.WebStudioPersonalPreviewSync=Object.freeze({refresh,getStatus:()=>({themeId:id,revision})});
})();