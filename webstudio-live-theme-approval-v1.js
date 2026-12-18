/* WebStudio LIVE allowlist: add one visitor-selectable theme without changing the approved default.
 * Static first-party allowlist only. It never writes D1 or changes theme selection.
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
 window.WebStudioLiveThemeApproval=Object.freeze({schema:'webstudio-live-theme-approval/1',
  theme:'enchanted-forest',world:'firefly-glade',effect:'glow',shader:'none',motion:'system',defaultTheme:'neon-studio'});
})();