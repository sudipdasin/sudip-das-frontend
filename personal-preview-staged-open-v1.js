/* PREVIEW-ONLY explicit deep link. Installed world/theme effects and original
 * user controls run normally through their existing change handlers. A query
 * never publishes a release, changes saved data, or exposes unapproved themes.
 */
(()=>{'use strict';
 const body=document.body;
 if(location.hostname!=='sudip-das-frontend.pages.dev'||
  !body||body.dataset.wsPreviewOnly!=='true'||
  window.PORTFOLIO_PREVIEW_MODE!==true)return;
 const requested=body.dataset.wsPreviewOpenTheme;
 if(!requested||!(/^[a-z][a-z0-9-]{1,49}$/).test(requested)||
  requested!==body.dataset.wsPreviewAvailableTheme)return;
 let applied=false;
 function open(){
  if(applied)return;
  const select=document.getElementById('theme-select');
  if(!select||![...select.options].some(x=>x.value===requested))return;
  // Run only once, after all original deferred presentation engines have
  // attached listeners. Never edit localStorage or a default theme.
  applied=true;
  if(select.value!==requested){
   select.value=requested;
   select.dispatchEvent(new Event('change',{bubbles:true}));
  }
  body.dataset.wsPreviewOpenedTheme=requested;
 }
 if(document.readyState==='loading')
  document.addEventListener('DOMContentLoaded',open,{once:true});
 else open();
})();
