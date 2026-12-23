/* Living Woodland v2 — section ecology, navigation awareness and restrained micro-interactions. */
(()=>{'use strict';
const body=document.body;
if(!body)return;
const theme=()=>body.dataset.theme==='living-woodland';
const ids=['about','projects','experience','capabilities','contact'];
const labels=['WOODLAND CLEARING','THE FOREST TRAIL','THE ANCIENT TREE','THE LIVING CANOPY','A WELCOMING SANCTUARY'];
const sceneArt=[
 '<svg class="living-section-art clearing-art" viewBox="0 0 520 300" focusable="false"><path d="M-20 260Q95 150 205 235T540 190M-10 282Q100 195 210 260T530 220" class="lw-art-root"/><path d="M30 270Q85 200 100 125M100 180Q55 145 40 115M100 180Q140 145 158 120M430 270Q390 190 410 110M410 175Q365 145 350 112M410 175Q450 150 470 118" class="lw-art-branch"/><g class="lw-art-leaves"><ellipse cx="40" cy="112" rx="17" ry="7" transform="rotate(28 40 112)"/><ellipse cx="158" cy="117" rx="18" ry="7" transform="rotate(-25 158 117)"/><ellipse cx="350" cy="108" rx="18" ry="7" transform="rotate(25 350 108)"/><ellipse cx="470" cy="114" rx="18" ry="7" transform="rotate(-28 470 114)"/></g></svg>',
 '<svg class="living-section-art trail-art" viewBox="0 0 520 300" focusable="false"><path d="M-20 270Q95 225 175 250T340 245T540 270" class="lw-art-root"/><path d="M10 220Q115 150 225 210T520 180" class="lw-art-path"/><path d="M45 265Q70 205 115 170M475 260Q445 200 405 155" class="lw-art-branch"/><g class="lw-art-leaves"><ellipse cx="115" cy="166" rx="18" ry="7" transform="rotate(-25 115 166)"/><ellipse cx="405" cy="151" rx="18" ry="7" transform="rotate(25 405 151)"/></g></svg>',
 '<svg class="living-section-art tree-art" viewBox="0 0 520 300" focusable="false"><path d="M245 320Q270 230 250 150Q230 75 260 -20M285 320Q265 230 290 150Q310 70 275 -20" class="lw-art-trunk"/><path d="M260 95Q180 60 105 5M280 105Q360 65 430 0M258 165Q180 145 115 100M285 170Q365 135 430 95" class="lw-art-branch"/><g class="lw-art-leaves"><ellipse cx="105" cy="8" rx="24" ry="9" transform="rotate(25 105 8)"/><ellipse cx="430" cy="4" rx="24" ry="9" transform="rotate(-25 430 4)"/><ellipse cx="115" cy="100" rx="21" ry="8"/><ellipse cx="430" cy="95" rx="21" ry="8"/></g></svg>',
 '<svg class="living-section-art canopy-art" viewBox="0 0 520 300" focusable="false"><path d="M-20 45Q100 5 205 55T420 45T540 55M-20 80Q100 35 205 90T420 78T540 88" class="lw-art-branch"/><path d="M80 30Q60 100 95 155M235 42Q210 105 250 160M390 38Q360 105 395 155" class="lw-art-vine"/><g class="lw-art-leaves"><ellipse cx="95" cy="155" rx="21" ry="8" transform="rotate(35 95 155)"/><ellipse cx="250" cy="160" rx="21" ry="8" transform="rotate(-35 250 160)"/><ellipse cx="395" cy="155" rx="21" ry="8" transform="rotate(35 395 155)"/></g></svg>',
 '<svg class="living-section-art sanctuary-art" viewBox="0 0 520 300" focusable="false"><path d="M0 270Q95 210 190 260T390 250T540 270" class="lw-art-root"/><path d="M80 250Q100 160 175 125Q235 95 260 35Q290 110 350 125Q420 155 440 250" class="lw-art-branch"/><path d="M175 125Q125 90 95 70M350 125Q395 85 430 65" class="lw-art-vine"/><g class="lw-art-leaves"><ellipse cx="95" cy="70" rx="22" ry="8" transform="rotate(25 95 70)"/><ellipse cx="430" cy="65" rx="22" ry="8" transform="rotate(-25 430 65)"/></g></svg>'
];
let observer=null,firefly=null,raf=0,lastX=0,lastY=0;
function sectionWorlds(){
 ids.forEach((id,i)=>{const section=document.getElementById(id);if(!section||section.querySelector('.living-section-mark'))return;
 const mark=document.createElement('div');mark.className='living-section-mark';mark.setAttribute('aria-hidden','true');mark.dataset.world=String(i+1);mark.innerHTML=sceneArt[i];section.prepend(mark);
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