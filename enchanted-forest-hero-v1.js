/* Botanical hero labels for Enchanted Forest. No external assets or data writes. */
(()=>{'use strict';
 const body=document.body,picker=document.getElementById('theme-select');
 const art=document.querySelector('main>.hero .hero-art');
 if(!body||!picker||!art)return;
 const items=[
  ['SYSTEMS','Built to connect'],
  ['CRM & SQL','Structured data'],
  ['AUTOMATION','Less repeat work'],
  ['LINUX','Open-source tools'],
  ['GLOBAL SUPPORT','People first'],
  ['CREATIVE BUILDS','Ideas into tools']
 ];
 const sync=()=>{
  const active=body.dataset.theme==='enchanted-forest'&&picker.value==='enchanted-forest';
  art.querySelectorAll('.forest-leaf').forEach(node=>node.remove());
  if(!active)return;
  items.forEach(([label,value],index)=>{
   const leaf=document.createElement('span');leaf.className='forest-leaf';
   leaf.dataset.leaf=String(index+1);leaf.setAttribute('aria-hidden','true');
   const small=document.createElement('small'),strong=document.createElement('strong');
   small.textContent=label;strong.textContent=value;leaf.append(small,strong);art.append(leaf);
  });
 };
 picker.addEventListener('change',sync);
 sync();
 window.addEventListener('pageshow',sync);
})();