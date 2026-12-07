/* PREVIEW-only, local read-only runtime diagnostics: source panel presence,
 * staged artwork/shader states and configured plugin inventory. Does not
 * track visitors, call external APIs, edit portfolio content or claim QA pass.
 */
(()=>{'use strict';
 if(location.hostname!=='sudip-das-frontend.pages.dev'||
  window.PORTFOLIO_PREVIEW_MODE!==true||
  document.body?.dataset.wsPreviewOnly!=='true')return;
 const body=document.body;
 const stage=body.dataset.wsPreviewAvailableTheme;
 if(!stage||stage!==body.dataset.wsPreviewAvailableTheme)return;
 const fields=['navlinks','language-select','theme-select','projects','experience','private-details'];
 function init(){
  const out=document.getElementById('ws-preview-health-report');
  const select=document.getElementById('theme-select');
  if(!out||!select)return;
  const update=()=>{
   const present=fields.filter(id=>Boolean(document.getElementById(id)));
   const selected=body.dataset.theme===stage&&select.value===stage;
   const world=selected?(body.dataset.wsPreviewWorldStatus||'pending'):'inactive';
   const shader=selected?(body.dataset.wsPreviewShaderStatus||'pending'):'inactive';
   const shaderBackend=selected?(body.dataset.wsPreviewShaderBackend||'not-verified'):'inactive';
   const declared=body.dataset.wsPreviewPlugins?.split(',').filter(Boolean).length||0;
   const elements=body.dataset.wsPreviewElements?.split(',').filter(Boolean).length||0;
   const missing=fields.filter(id=>!present.includes(id));
   out.textContent='Original panels: '+present.length+'/'+fields.length+
    (missing.length?' (missing '+missing.join(', ')+')':' (DOM present)')+
    ' · Staged theme: '+(selected?'selected':'not selected')+
    ' · Original world: '+world+
    ' · Shader: '+shader+' ('+shaderBackend+')'+
    ' · Declared modules: '+declared+' · Element kinds: '+elements+
    '. Browser appearance and interactions are not certified by these indicators.';
   out.dataset.state=missing.length?'error':selected&&
    (world==='unavailable'||shader==='unavailable')?'warning':'informational';
  };
  update();
  const watch=typeof MutationObserver==='function'?
   new MutationObserver(update):null;
  watch?.observe(body,{attributes:true,attributeFilter:[
   'data-theme','data-ws-preview-active','data-ws-preview-world-status',
   'data-ws-preview-shader-status','data-ws-preview-shader-backend'
  ]});
  select.addEventListener('change',()=>queueMicrotask(update));
  window.addEventListener('pagehide',()=>watch?.disconnect(),{once:true});
 }
 if(document.readyState==='loading')
  document.addEventListener('DOMContentLoaded',init,{once:true});
 else init();
})();
