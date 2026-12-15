/* Append the preview repair after all native/plugin styles have loaded.
   This is the final cascade layer; it never runs on the LIVE hostname. */
(()=>{'use strict';
 const append=()=>{
  if(document.querySelector('link[data-preview-visual-repair="true"]'))return;
  const link=document.createElement('link');
  link.rel='stylesheet';link.href='/personal-preview-visual-repair-v1.css?v=1.0.1';
  link.dataset.previewVisualRepair='true';document.head.append(link);
 };
 if(document.readyState==='complete')append();
 else window.addEventListener('load',append,{once:true});
})();