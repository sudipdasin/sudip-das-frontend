/* Append the repair as the final preview cascade layer and re-assert it
   after every theme change. Legacy engines may refresh theme CSS on selection. */
(()=>{'use strict';
 const append=()=>{
  const old=document.querySelector('link[data-preview-visual-repair="true"]');
  if(old)old.remove();
  const link=document.createElement('link');
  link.rel='stylesheet';link.href='/personal-preview-visual-repair-v1.css?v=1.0.2';
  link.dataset.previewVisualRepair='true';document.head.append(link);
 };
 const queue=()=>requestAnimationFrame(()=>requestAnimationFrame(append));
 if(document.readyState==='complete')append();
 else window.addEventListener('load',append,{once:true});
 const observer=new MutationObserver(records=>{
  if(records.some(r=>r.attributeName==='data-theme'))queue();
 });
 const observe=()=>{if(document.body)observer.observe(document.body,{attributes:true,attributeFilter:['data-theme']});};
 if(document.body)observe();else document.addEventListener('DOMContentLoaded',observe,{once:true});
})();