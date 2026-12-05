/* First-party Glass Canopy pilot — preview-only, explicit query opt-in.
 * Does not write storage, cookies, GitHub, Cloudflare, data or site settings.
 */
(()=>{'use strict';
 try{
  const params=new URLSearchParams(window.location.search);
  if(params.get('ws_theme')!=='glass-canopy')return;
  const body=document.body;
  if(!body||!body.classList.contains('ws-parity'))return;
  body.dataset.wsThemePack='glass-canopy';
  body.dataset.wsThemePreview='true';
  document.documentElement.dataset.wsThemePreview='glass-canopy';
 }catch{}
})();
