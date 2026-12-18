/* WebStudio LIVE allowlist: add Enchanted Forest without changing the approved default.
 * Static first-party allowlist only. Never writes D1 or changes theme selection.
 * Existing D1-injected release attributes always take precedence.
 */
(()=>{'use strict';
 const body=document.body;
 if(!body||!body.classList.contains('ws-parity')||location.hostname!=='sudipdas.is-a.dev'||
    window.PORTFOLIO_PREVIEW_MODE===true||body.dataset.approvedTheme!=='neon-studio')return;
 const keys=['wsLiveNativeApproved','wsCatalogRelease','wsLiveWorld','wsLiveEffect','wsLiveShader','wsLiveMotion'];
 if(keys.some(key=>body.dataset[key]!==undefined))return;
 body.dataset.wsLiveNativeApproved='true';body.dataset.wsCatalogRelease='enchanted-forest';
 body.dataset.wsLiveWorld='firefly-glade';body.dataset.wsLiveEffect='glow';
 body.dataset.wsLiveShader='none';body.dataset.wsLiveMotion='system';
 // Load the existing first-party live renderers only for this explicitly
 // approved live theme. D1-rendered releases already inject these themselves.
 const addAsset=(tag,key,url)=>{
  if(document.querySelector?.('[data-ws-live-asset="'+key+'"]'))return;
  const node=document.createElement(tag);node.dataset.wsLiveAsset=key;
  if(tag==='link'){node.rel='stylesheet';node.href=url}
  else{node.src=url;node.async=false}
  document.head.append(node);
 };
 if(document.head?.append&&document.createElement){
  addAsset('link','live-effects-css','/personal-native-live-effects-v1.css?v=1.0.1');
  addAsset('script','live-world','/personal-native-live-world-v1.js?v=1.0.0');
  addAsset('script','live-effects','/personal-native-live-effects-v1.js?v=1.0.0');
 }
 window.WebStudioLiveThemeApproval=Object.freeze({schema:'webstudio-live-theme-approval/1',
  theme:'enchanted-forest',world:'firefly-glade',effect:'glow',shader:'none',motion:'system',
  defaultTheme:'neon-studio',d1Unchanged:true});
})();