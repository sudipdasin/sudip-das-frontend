/* Living Woodland v2 — section ecology, navigation awareness and restrained micro-interactions. */
(()=>{'use strict';
const body=document.body;
if(!body)return;
const theme=()=>body.dataset.theme==='living-woodland';
const ids=['about','projects','experience','capabilities','contact'];
const labels=['WOODLAND CLEARING','THE FOREST TRAIL','THE ANCIENT TREE','THE LIVING CANOPY','A WELCOMING SANCTUARY'];
let observer=null,firefly=null,raf=0,lastX=0,lastY=0;
function sectionWorlds(){
 ids.forEach((id,i)=>{const section=document.getElementById(id);if(!section||section.querySelector('.living-section-mark'))return;
 const mark=document.createElement('div');mark.className='living-section-mark';mark.setAttribute('aria-hidden','true');mark.dataset.world=String(i+1);section.prepend(mark);
 const head=section.querySelector('.section-head,.contact-card');if(head&&!head.querySelector('.living-world-label')){const tag=document.createElement('p');tag.className='living-world-label mono';tag.textContent=labels[i];tag.setAttribute('aria-hidden','true');head.insertBefore(tag,head.firstChild)}
 });
}
function currentNav(){
 const links=[...document.querySelectorAll('.navlinks a[href^="#"],.living-leaf-nav[href^="#"]')];
 let active='top',best=Infinity;
 ids.concat('top').forEach(id=>{const el=document.getElementById(id);if(!el)return;const d=Math.abs(el.getBoundingClientRect().top-120);if(el.getBoundingClientRect().top<=innerHeight*.55&&d<best){best=d;active=id}});
 links.forEach(a=>{const on=a.getAttribute('href')==='#'+active;if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
function attachFirefly(){
 if(firefly||matchMedia('(prefers-reduced-motion: reduce)').matches||innerWidth<700)return;
 firefly=document.createElement('i');firefly.className='living-forest-firefly';firefly.setAttribute('aria-hidden','true');document.body.append(firefly);
 document.addEventListener('pointermove',e=>{if(!theme())return;lastX=e.clientX;lastY=e.clientY;if(raf)return;raf=requestAnimationFrame(()=>{firefly.style.transform='translate3d('+(lastX+12)+'px,'+(lastY+10)+'px,0)';firefly.classList.add('is-visible');raf=0})},{passive:true});
 document.addEventListener('pointerleave',()=>firefly&&firefly.classList.remove('is-visible'));
}
function setActive(){if(!theme())return;currentNav()}
function sync(){if(theme()){sectionWorlds();attachFirefly();setActive()}else{if(firefly)firefly.classList.remove('is-visible')}}
function init(){
 sync();
 if('IntersectionObserver'in window){observer=new IntersectionObserver(entries=>{if(!theme())return;entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')});currentNav()},{threshold:.12});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el))}
 document.addEventListener('click',e=>{if(!theme())return;const a=e.target.closest('a[href^="#"]');if(a){const target=document.querySelector(a.getAttribute('href'));if(target){target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});}}});
 window.addEventListener('scroll',()=>{if(theme())currentNav()},{passive:true});
 window.addEventListener('resize',()=>{if(theme())currentNav()},{passive:true});
 const selector=document.getElementById('theme-select');if(selector)selector.addEventListener('change',()=>requestAnimationFrame(sync));
 new MutationObserver(sync).observe(body,{attributes:true,attributeFilter:['data-theme']});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();