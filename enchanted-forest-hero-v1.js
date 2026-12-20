/* Enchanted Forest v2 — hand-drawn woodland frame and restrained fireflies. */
(()=>{'use strict';
 const body=document.body,picker=document.getElementById('theme-select');
 const art=document.querySelector('main>.hero .hero-art');
 if(!body||!picker||!art)return;
 const items=[['SYSTEMS','Built to connect'],['CRM & SQL','Structured data'],['AUTOMATION','Less repeat work'],['LINUX','Open-source tools'],['GLOBAL SUPPORT','People first'],['CREATIVE BUILDS','Ideas into tools']];
 const ns='http://www.w3.org/2000/svg';
 const svgNode=(tag,attrs)=>{const el=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));return el};
 const buildScene=()=>{
  const svg=svgNode('svg',{class:'forest-scene',viewBox:'0 0 640 700',preserveAspectRatio:'xMidYMid meet','aria-hidden':'true'});
  const defs=svgNode('defs',{});
  const grad=svgNode('linearGradient',{id:'forest-ground',x1:'0',y1:'0',x2:'0',y2:'1'});
  grad.append(svgNode('stop',{offset:'0','stop-color':'#244d32','stop-opacity':'.0'}),svgNode('stop',{offset:'1','stop-color':'#07170f','stop-opacity':'.92'}));
  defs.append(grad);svg.append(defs);
  const canopy=[
   'M0 0H640V95C595 67 585 112 552 91C515 69 494 116 459 91C424 63 402 112 368 89C332 63 300 105 269 82C235 56 203 103 171 78C134 48 109 91 77 67C47 43 23 69 0 54Z',
   'M0 0C40 18 30 60 71 65C104 69 112 103 92 129C67 155 31 139 0 164Z',
   'M640 0C603 19 611 59 572 67C542 74 529 109 550 135C574 159 611 141 640 166Z'
  ];
  canopy.forEach(d=>svg.append(svgNode('path',{d,class:'canopy'})));
  const trunks=[
   'M-12 0C27 95 5 157 33 235C50 286 39 356 4 440',
   'M-5 132C58 137 83 177 115 224M23 194C-2 220 -4 258 -2 286',
   'M652 -8C605 90 632 164 600 236C581 286 597 358 638 442',
   'M617 152C565 158 548 193 520 231M608 218C637 242 641 275 642 300'
  ];
  trunks.forEach((d,i)=>svg.append(svgNode('path',{d,class:'trunk'})));
  const highlights=['M-5 10C30 111 13 169 40 237','M644 4C609 99 625 169 591 239'];
  highlights.forEach(d=>svg.append(svgNode('path',{d,class:'trunk-highlight'})));
  const vines=[
   'M53 8C93 65 49 93 91 129C113 149 117 169 104 190',
   'M586 8C544 57 586 91 548 128C525 151 521 171 537 192',
   'M86 80C111 66 126 70 142 91M550 75C524 59 506 66 492 87'
  ];
  vines.forEach(d=>svg.append(svgNode('path',{d,class:'vine'})));
  const ground=svgNode('path',{d:'M0 535C104 498 173 551 265 526C366 497 448 548 640 510V700H0Z',class:'ground'});
  svg.append(ground);
  const glows=[[98,270],[545,294],[145,438],[493,454],[315,170],[390,360],[245,565],[565,540]];
  glows.forEach(([cx,cy],i)=>svg.append(svgNode('circle',{cx,cy,r:i%3===0?2.6:1.8,class:'glow'})));
  art.prepend(svg);
 };
 const sync=()=>{
  const active=body.dataset.theme==='enchanted-forest'&&picker.value==='enchanted-forest';
  art.querySelectorAll('.forest-leaf,.forest-firefly,.forest-scene').forEach(n=>n.remove());
  if(!active)return;
  buildScene();
  items.forEach(([label,value],index)=>{
   const leaf=document.createElement('span');leaf.className='forest-leaf';leaf.dataset.leaf=String(index+1);leaf.setAttribute('aria-hidden','true');
   const small=document.createElement('small'),strong=document.createElement('strong');
   small.textContent=label;strong.textContent=value;leaf.append(small,strong);art.append(leaf);
  });
  [[12,29],[86,33],[20,63],[82,70],[48,17],[66,84],[34,85],[91,48]].forEach(([x,y],i)=>{
   const dot=document.createElement('i');dot.className='forest-firefly';dot.setAttribute('aria-hidden','true');
   dot.style.left=x+'%';dot.style.top=y+'%';dot.style.animationDelay=(-i*.61)+'s';art.append(dot);
  });
 };
 picker.addEventListener('change',sync);
 new MutationObserver(sync).observe(body,{attributes:true,attributeFilter:['data-theme']});
 sync();window.addEventListener('pageshow',sync);
})();