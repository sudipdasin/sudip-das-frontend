/* Enchanted Forest v3 — layered woodland, one detailed owl, moonlight and fireflies.
   All scene nodes are created only while this theme is active. */
(()=>{'use strict';
 const body=document.body,picker=document.getElementById('theme-select'),hero=document.querySelector('main>.hero'),art=document.querySelector('main>.hero .hero-art');
 if(!body||!picker||!hero||!art)return;
 const items=[['SYSTEMS','Built to connect'],['CRM & SQL','Structured data'],['AUTOMATION','Less repeat work'],['LINUX','Open-source tools'],['GLOBAL SUPPORT','People first'],['CREATIVE BUILDS','Ideas into tools']];
 const ns='http://www.w3.org/2000/svg';
 const el=(tag,attrs={})=>{const n=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,String(v)));return n};
 const path=(parent,d,attrs={})=>parent.append(el('path',{d,...attrs}));
 const buildScene=()=>{
  const svg=el('svg',{class:'forest-scene',viewBox:'0 0 640 700',preserveAspectRatio:'xMidYMid meet','aria-hidden':'true'});
  const defs=el('defs');
  const ground=el('linearGradient',{id:'forest-ground-v3',x1:'0',y1:'0',x2:'0',y2:'1'});ground.append(el('stop',{offset:'0','stop-color':'#315d3c','stop-opacity':'.08'}),el('stop',{offset:'1','stop-color':'#06140d','stop-opacity':'.98'}));
  const moonGlow=el('radialGradient',{id:'forest-moon-glow-v3'});moonGlow.append(el('stop',{offset:'0','stop-color':'#f2ffd2','stop-opacity':'.42'}),el('stop',{offset:'1','stop-color':'#c9e8a0','stop-opacity':'0'}));
  const eyeGlow=el('filter',{id:'forest-owl-eye-v3',x:'-250%',y:'-250%',width:'600%',height:'600%'});eyeGlow.append(el('feGaussianBlur',{stdDeviation:'4',result:'blur'}));const merge=el('feMerge');merge.append(el('feMergeNode',{in:'blur'}),el('feMergeNode',{in:'SourceGraphic'}));eyeGlow.append(merge);
  defs.append(ground,moonGlow,eyeGlow);svg.append(defs);
  // Soft moon halo and crescent in the upper-right canopy opening.
  svg.append(el('circle',{cx:536,cy:112,r:88,fill:'url(#forest-moon-glow-v3)',class:'moon-halo'}));
  svg.append(el('circle',{cx:536,cy:112,r:31,fill:'#e9f3c8',class:'forest-moon'}));
  svg.append(el('circle',{cx:548,cy:101,r:27,fill:'#183b29',class:'moon-crescent-cut'}));
  [[493,73,1.8],[578,147,1.5],[475,132,1.2],[562,57,1.4],[601,91,1.1],[451,91,1]].forEach(([x,y,r])=>svg.append(el('circle',{cx:x,cy:y,r,class:'forest-star'})));
  // Deep layered canopy and trunks frame the portrait without obscuring it.
  const canopy=['M0 0H640V88C604 58 585 109 552 84C520 57 495 111 461 85C425 55 401 105 367 81C331 54 300 101 269 77C233 48 203 99 170 73C133 42 107 87 76 62C45 38 22 64 0 49Z','M0 0C39 22 29 61 68 69C104 77 111 112 88 142C61 171 27 151 0 176Z','M640 0C602 22 612 62 572 70C536 78 529 113 552 143C579 171 613 151 640 176Z'];
  canopy.forEach((d,i)=>path(svg,d,{class:'canopy canopy-'+i}));
  const trunks=['M-18 -4C24 91 4 164 34 239C51 291 39 365 3 455','M-7 130C55 136 83 179 116 227M24 194C-1 224 -5 258 -2 294','M657 -8C604 91 633 166 600 239C580 292 598 363 640 455','M617 150C565 159 548 194 520 233M608 218C637 246 641 280 644 309'];
  trunks.forEach(d=>path(svg,d,{class:'trunk'}));
  const branches=['M18 285C75 251 104 211 133 164C151 137 176 124 204 118','M37 332C91 309 121 280 149 246C173 216 198 205 225 207','M622 285C565 251 536 211 507 164C489 137 464 124 436 118','M603 332C549 309 519 280 491 246C467 216 442 205 415 207','M70 421Q128 385 166 326M570 421Q512 385 474 326'];
  branches.forEach(d=>path(svg,d,{class:'branch'}));
  branches.slice(0,4).forEach(d=>path(svg,d,{class:'branch-highlight'}));
  ['M-5 10C30 111 13 169 40 237','M644 4C609 99 625 169 591 239'].forEach(d=>path(svg,d,{class:'trunk-highlight'}));
  ['M53 8C93 65 49 93 91 129C113 149 117 169 104 190','M586 8C544 57 586 91 548 128C525 151 521 171 537 192','M86 80C111 66 126 70 142 91M550 75C524 59 506 66 492 87'].forEach(d=>path(svg,d,{class:'vine'}));
  // Fine twig clusters and leaf silhouettes add depth to the forest edges.
  for(let side=0;side<2;side++)for(let i=0;i<13;i++){
   const x=side?640-i*5: i*5, y=82+(i%4)*23, dir=side?-1:1;
   path(svg,`M${x} ${y}q${dir*22} -${18+i%3*5} ${dir*36} -${12+i%3*7}`,{class:'fine-twig'});
   svg.append(el('ellipse',{cx:x+dir*(24+i%3*5),cy:y-15-i%3*4,rx:12,ry:5,transform:`rotate(${side?-28:28} ${x+dir*24} ${y-15})`,class:'canopy-leaf'}));
  }
  // Low ferns, moss and mushrooms in the foreground.
  for(let side=0;side<2;side++){
   const x=side?570:70,flip=side?-1:1;
   for(let j=0;j<5;j++){const y=545+j*12;path(svg,`M${x} 650Q${x+flip*(22+j*3)} ${y+30} ${x+flip*(45+j*5)} ${y-15}`,{class:'fern-stem'});for(let k=1;k<5;k++)svg.append(el('ellipse',{cx:x+flip*(k*10+j*2),cy:y+20-k*8,rx:10,ry:4,transform:`rotate(${flip*-28} ${x+flip*k*10} ${y+20-k*8})`,class:'fern-leaf'}));}
  }
  path(svg,'M0 535C104 498 173 551 265 526C366 497 448 548 640 510V700H0Z',{class:'ground'});
  [[96,575],[120,588],[520,575],[545,590]].forEach(([x,y])=>{svg.append(el('path',{d:`M${x-13} ${y}q13 -22 26 0Z`,class:'mushroom-cap'}),el('path',{d:`M${x-7} ${y}l2 15h10l2 -15Z`,class:'mushroom-stem'}));});
  // One small, textured owl perched on a branch: feather layers, ear tufts and luminous eyes.
  const owl=el('g',{class:'forest-owl',transform:'translate(154 175) scale(.78)'});
  path(owl,'M-42 18Q-54 -8 -39 -42L-17 -25Q0 -37 17 -25L39 -42Q54 -8 42 18Q39 53 0 58Q-39 53 -42 18Z',{class:'owl-body'});
  path(owl,'M-31 22Q-25 -4 -10 -5Q0 4 -5 34Q-19 43 -31 22ZM31 22Q25 -4 10 -5Q0 4 5 34Q19 43 31 22Z',{class:'owl-face'});
  path(owl,'M-24 29Q-18 12 -7 20Q-4 37 -19 42ZM24 29Q18 12 7 20Q4 37 19 42Z',{class:'owl-bib'});
  for(let i=0;i<5;i++){path(owl,`M${-30+i*4} ${-5+i*3}q-7 10 -2 17`,{class:'owl-feather'});path(owl,`M${30-i*4} ${-5+i*3}q7 10 2 17`,{class:'owl-feather'});}
  [-17,17].forEach(x=>{owl.append(el('circle',{cx:x,cy:8,r:11,class:'owl-eye-ring'}),el('circle',{cx:x,cy:8,r:7.2,class:'owl-eye',filter:'url(#forest-owl-eye-v3)'}),el('ellipse',{cx:x,cy:8,rx:2,ry:5.5,class:'owl-pupil'}),el('circle',{cx:x-2.2,cy:5,r:1.5,fill:'#fff9d8'}));});
  path(owl,'M-6 23L0 34L6 23Z',{class:'owl-beak'});
  path(owl,'M-27 47Q-15 38 -5 47M27 47Q15 38 5 47',{class:'owl-feather-lines'});
  path(owl,'M-35 57Q0 49 35 57',{class:'owl-wing-line'});
  path(owl,'M-13 58L-16 68M0 58V69M13 58L16 68',{class:'owl-claws'});
  path(owl,'M-65 69Q0 58 65 69',{class:'owl-perch'});
  owl.append(el('circle',{cx:-28,cy:-14,r:1.8,class:'owl-speck'}),el('circle',{cx:26,cy:-17,r:1.4,class:'owl-speck'}),el('circle',{cx:0,cy:43,r:1.5,class:'owl-speck'}));
  svg.append(owl);
  [[98,270],[545,294],[145,438],[493,454],[315,170],[390,360],[245,565],[565,540],[205,310],[450,250]].forEach(([cx,cy],i)=>svg.append(el('circle',{cx,cy,r:i%3===0?2.6:1.8,class:'ambient-glow'})));
  hero.prepend(svg);
 };
 const sync=()=>{
  const active=body.dataset.theme==='enchanted-forest'&&picker.value==='enchanted-forest';
  hero.querySelectorAll('.forest-scene,.forest-firefly,.forest-owl-overlay').forEach(n=>n.remove());art.querySelectorAll('.forest-leaf').forEach(n=>n.remove());
  if(!active)return;
  buildScene();
  items.forEach(([label,value],index)=>{const leaf=document.createElement('span');leaf.className='forest-leaf';leaf.dataset.leaf=String(index+1);leaf.setAttribute('aria-hidden','true');const small=document.createElement('small'),strong=document.createElement('strong');small.textContent=label;strong.textContent=value;leaf.append(small,strong);art.append(leaf);});
  [[12,29],[86,33],[20,63],[82,70],[48,17],[66,84],[34,85],[91,48],[57,26],[8,75],[73,12],[42,58]].forEach(([x,y],i)=>{const dot=document.createElement('i');dot.className='forest-firefly';dot.setAttribute('aria-hidden','true');dot.style.left=x+'%';dot.style.top=y+'%';dot.style.animationDelay=(-i*.61)+'s';dot.style.setProperty('--drift',((i%2?1:-1)*(.6+(i%4)*.25))+'rem');hero.append(dot);});
 };
 picker.addEventListener('change',sync);new MutationObserver(sync).observe(body,{attributes:true,attributeFilter:['data-theme']});sync();window.addEventListener('pageshow',sync);
})();