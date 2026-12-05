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
   // Show the active preview in the actual theme chooser, not only as an overlay.
   const chooser=document.getElementById('theme-select');
   if(chooser){
     let opt=Array.from(chooser.options).find(o=>o.value==='glass-canopy');
     if(!opt){opt=document.createElement('option');opt.value='glass-canopy';opt.textContent='Glass Canopy · Preview';chooser.add(opt);}
     chooser.value='glass-canopy';
     chooser.addEventListener('change',()=>{
       if(chooser.value==='glass-canopy'){
         b.dataset.wsThemePack='glass-canopy';
         if(!ribbon.isConnected)b.append(ribbon);
       }else{
         b.removeAttribute('data-ws-theme-pack');
         b.removeAttribute('data-ws-theme-preview');
         ribbon.remove();
         const clean=new URL(window.location.href);
         clean.searchParams.delete('ws_theme');
         window.history.replaceState(window.history.state,'',clean.pathname+clean.search+clean.hash);
       }
     });
   }

 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render,{once:true});
 else render();
}catch{}
})();
