/* Active LIVE release only: make owner-published native theme the new default
 * after original controls and the first-party theme registry are initialized.
 * Original site is not changed until separate owner LIVE publication succeeds.
 * Visitors can still switch to all seven original themes in this session. */
(()=>{'use strict';
 const body=document.body;
 if(location.hostname!=='sudipdas.is-a.dev'||
   window.PORTFOLIO_PREVIEW_MODE===true||
   body?.dataset.wsLiveNativeApproved!=='true')return;
 const id=body.dataset.wsCatalogRelease;
 if(!/^[a-z][a-z0-9-]{1,49}$/.test(id||''))return;
 let done=false;
 function selectApproved(){
  if(done)return;
  const select=document.getElementById('theme-select');
  if(!select||![...select.options].some(x=>x.value===id))return;
  if(body.dataset.theme!==body.dataset.approvedTheme){
   // Do not clobber a visitor action made before deferred initialization.
   done=true;return;
  }
  done=true;
  if(select.value!==id){
   select.value=id;
   select.dispatchEvent(new Event('change',{bubbles:true}));
  }
  body.dataset.wsLiveOpenedTheme=id;
 }
 if(document.readyState==='loading')
  document.addEventListener('DOMContentLoaded',selectApproved,{once:true});
 else queueMicrotask(selectApproved);
})();
