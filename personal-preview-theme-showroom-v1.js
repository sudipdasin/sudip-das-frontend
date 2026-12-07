/* Preview-only, zero-write navigator for original first-party complete themes.
 * A clicked card changes one sandboxed iframe; D1 homepage stage is untouched.
 */
(()=>{'use strict';
 if(document.body?.dataset.wsGallery!=='true'||
    location.hostname!=='sudip-das-frontend.pages.dev')return;
 const ids=['cosmic-aurora','noir-atelier','prism-tide','kinetic-pop',
  'emerald-sanctuary','holo-future','aether-canvas','enchanted-forest',
  'chrono-bloom','velvet-singularity'];
 const approved=new Set(ids);
 const buttons=[...document.querySelectorAll('button[data-theme-choice]')];
 const frame=document.getElementById('ws-showroom-frame');
 const link=document.getElementById('ws-gallery-full-link');
 const device=document.getElementById('ws-gallery-device');
 const wrap=document.querySelector('.ws-gallery-frame-wrap');
 const status=document.getElementById('ws-gallery-status');
 if(buttons.length!==10||!frame||!link||!device||!wrap||!status||
    buttons.some(b=>!approved.has(b.dataset.themeChoice))||
    new Set(buttons.map(b=>b.dataset.themeChoice)).size!==10)return;
 const staged=buttons.find(b=>b.querySelector('.ws-gallery-staged'))?.dataset.themeChoice;
 const name=id=>buttons.find(b=>b.dataset.themeChoice===id)
  ?.querySelector('.ws-gallery-copy strong')?.textContent||id;
 const path=id=>'/webstudio/complete-themes/'+id+'/';
 function choose(id){
  if(!approved.has(id))return;
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.themeChoice===id)));
  const destination=path(id);
  if(frame.getAttribute('src')!==destination)frame.setAttribute('src',destination);
  frame.title=name(id)+' — complete standalone WebStudio theme';
  link.setAttribute('href',destination);
  status.textContent='Viewing '+name(id)+'.'+(staged?
   ' Homepage stage: '+name(staged)+'.':' No verified homepage stage.');
  try{const url=new URL(location.href);url.searchParams.set('theme',id);
   history.replaceState(null,'',url.pathname+url.search)}catch{}
 }
 buttons.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.themeChoice)));
 device.addEventListener('change',()=>{
  if(!['desktop','tablet','mobile'].includes(device.value))return;
  wrap.dataset.viewport=device.value;
 });
 choose(approved.has(document.body.dataset.wsGalleryInitial)?
  document.body.dataset.wsGalleryInitial:ids[0]);
})();
