/* Enchanted Forest hero: one broad tree, oval portrait hollow, still owl and branch plaques. */
(()=>{'use strict';
 const body=document.body,picker=document.getElementById('theme-select');
 const art=document.querySelector('main>.hero .hero-art');
 const eyebrow=document.querySelector('main>.hero .eyebrow');
 if(!body||!picker||!art||!eyebrow)return;
 const items=[
  ['SYSTEMS','Built to connect'],
  ['CRM & SQL','Structured data'],
  ['AUTOMATION','Less repeat work'],
  ['LINUX','Open-source tools'],
  ['GLOBAL SUPPORT','People first'],
  ['CREATIVE BUILDS','Ideas into tools']
 ];
 const owl='<svg class="forest-owl" viewBox="0 0 100 112" aria-hidden="true" focusable="false"><path d="M16 43 9 10l27 17Q50 18 64 27L91 10 84 47Q96 75 78 96 50 116 22 96 4 75 16 43Z" fill="#b98c55" stroke="#493725" stroke-width="5" stroke-linejoin="round"/><path d="M23 47Q50 27 77 47L70 80Q50 98 30 80Z" fill="#e4c994"/><g class="owl-eyes"><circle cx="36" cy="55" r="13" fill="#f4e7c8"/><circle cx="65" cy="55" r="13" fill="#f4e7c8"/><circle cx="38" cy="56" r="5" fill="#30261d"/><circle cx="63" cy="56" r="5" fill="#30261d"/><path d="m46 68 6 8 7-8" fill="#d99a42" stroke="#76502c" stroke-width="2"/></g><path d="M25 91q25 13 50 0" stroke="#493725" stroke-width="4" stroke-linecap="round" fill="none"/></svg>';
 const tree=document.createElement('img');tree.className='forest-tree';tree.src='enchanted-forest-tree-v1.svg';tree.alt='';tree.setAttribute('aria-hidden','true');tree.decoding='async';
 const sync=()=>{
  const active=body.dataset.theme==='enchanted-forest'&&picker.value==='enchanted-forest';
  art.querySelectorAll('.forest-leaf,.forest-owl,.forest-tree').forEach(node=>node.remove());
  eyebrow.classList.toggle('forest-tagline',active);
  eyebrow.textContent=active?'Technology · Systems · Open source':'Creative technologist · Systems builder · Open source';
  if(!active)return;
  art.prepend(tree.cloneNode(true));
  const owlNode=document.createElement('span');owlNode.innerHTML=owl;
  art.append(owlNode.firstElementChild);
  items.forEach(([label,value],index)=>{
   const plaque=document.createElement('span');plaque.className='forest-leaf';
   plaque.dataset.leaf=String(index+1);
   const small=document.createElement('small'),strong=document.createElement('strong');
   small.textContent=label;strong.textContent=value;plaque.append(small,strong);art.append(plaque);
  });
 };
 picker.addEventListener('change',sync);
 sync();window.addEventListener('pageshow',sync);
 window.EnchantedForestHero=Object.freeze({version:'2.0.0',refresh:sync});
})();