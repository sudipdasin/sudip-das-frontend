/* Glass Canopy v0.2 — visible preview identification, no remote writes. */
(()=>{'use strict';
try {
 const url=new URL(window.location.href);
 if(url.searchParams.get('ws_theme')!=='glass-canopy')return;
 const render=()=>{
   const b=document.body;
   if(!b||!b.classList.contains('ws-parity'))return;
   b.setAttribute('data-ws-theme-pack','glass-canopy');
   b.setAttribute('data-ws-theme-preview','true');
   const old=document.getElementById('ws-glass-canopy-preview-banner');
   if(old)return;
   const ribbon=document.createElement('aside');
   ribbon.id='ws-glass-canopy-preview-banner';
   ribbon.setAttribute('aria-label','Active theme preview: Glass Canopy');
   const label=document.createElement('span');
   label.textContent='GLASS CANOPY · PREVIEW';
   const exit=document.createElement('a');
   const back=new URL(url.href);back.searchParams.delete('ws_theme');
   exit.href=back.pathname+back.search+back.hash;
   exit.textContent='Exit preview';
   ribbon.append(label,exit);
   b.append(ribbon);
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render,{once:true});
 else render();
}catch{}
})();
