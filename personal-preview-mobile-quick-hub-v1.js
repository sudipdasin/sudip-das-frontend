/* Mobile Quick Hub dock: prevent the floating control from covering portfolio copy.
   The same original Quick Hub is opened from the existing mobile navigation menu. */
(()=>{'use strict';
 const boot=()=>{
  const nav=document.getElementById('navlinks');
  const trigger=document.getElementById('ws-visitor-quick-open');
  const float=trigger?.closest('.pv-smart-float');
  if(!nav||!trigger||!float||nav.querySelector('.pv-mobile-tools-launch'))return;
  const button=document.createElement('button');
  button.type='button';button.className='pv-mobile-tools-launch';
  button.textContent='Explore smarter tools';
  button.addEventListener('click',()=>{
   nav.classList.remove('open');
   document.querySelector('.menu')?.setAttribute('aria-expanded','false');
   trigger.click();
  });
  nav.append(button);
  const media=window.matchMedia('(max-width:600px)');
  const sync=()=>{const mobile=media.matches;float.classList.toggle('pv-mobile-tools-docked',mobile);button.hidden=!mobile;};
  sync();
  if(media.addEventListener)media.addEventListener('change',sync);
  else media.addListener(sync);
 };
 if(document.readyState==='complete')boot();
 else window.addEventListener('load',boot,{once:true});
})();