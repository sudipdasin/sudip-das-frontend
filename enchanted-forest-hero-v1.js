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
  const filter=svgNode('filter',{id:'owl-glow',x:'-100%',y:'-100%',width:'300%',height:'300%'});filter.append(svgNode('feGaussianBlur',{stdDeviation:'3',result:'blur'}));const merge=svgNode('feMerge',{});merge.append(svgNode('feMergeNode',{in:'blur'}),svgNode('feMergeNode',{in:'SourceGraphic'}));filter.append(merge);defs.append(grad,filter);svg.append(defs);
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
  const branches=[
   'M22 282C75 250 103 211 132 164C149 137 176 124 202 119',
   'M38 329C91 309 121 280 148 246C172 216 197 205 224 207',
   'M618 282C565 250 537 211 508 164C491 137 464 124 438 119',
   'M602 329C549 309 519 280 492 246C468 216 443 205 416 207',
   'M75 410C118 385 144 359 166 326M565 410C522 385 496 359 474 326'
  ];
  branches.forEach(d=>svg.append(svgNode('path',{d,class:'branch'})));
  const branchHighlights=[
   'M24 279C78 247 105 208 134 162','M40 326C93 306 123 277 150 243',
   'M616 279C562 247 535 208 506 162','M600 326C547 306 517 277 490 243'
  ];
  branchHighlights.forEach(d=>svg.append(svgNode('path',{d,class:'branch-highlight'})));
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
  /* A single storybook owl, perched in the upper bough — drawn as native vector shapes. */
  const owl=svgNode('g',{class:'forest-owl',transform:'translate(320 132)'});
  owl.append(svgNode('path',{d:'M-38 22Q-50 -4 -36 -30L-17 -17Q0 -29 17 -17L36 -30Q50 -4 38 22Q27 44 0 45Q-27 44 -38 22Z',fill:'#314b32',stroke:'#c6dc9a','stroke-width':'2.2'}));
  owl.append(svgNode('path',{d:'M-34 7Q-24 -20 -10 -7Q-2 4 -12 19Q-25 26 -34 7ZM34 7Q24 -20 10 -7Q2 4 12 19Q25 26 34 7Z',fill:'#9eaf79',stroke:'#e5edbd','stroke-width':'2'}));
  owl.append(svgNode('path',{d:'M-26 1Q-19 -12 -10 -3Q-4 5 -13 14Q-23 17 -26 1ZM26 1Q19 -12 10 -3Q4 5 13 14Q23 17 26 1Z',fill:'#f0e9bd'}));
  owl.append(svgNode('circle',{cx:-17,cy:2,r:5.8,fill:'#ffd66e',filter:'url(#owl-glow)'}),svgNode('circle',{cx:17,cy:2,r:5.8,fill:'#ffd66e',filter:'url(#owl-glow)'}));
  owl.append(svgNode('ellipse',{cx:-17,cy:2,rx:1.8,ry:4.8,fill:'#17251a'}),svgNode('ellipse',{cx:17,cy:2,rx:1.8,ry:4.8,fill:'#17251a'}));
  owl.append(svgNode('path',{d:'M-5 13L0 22L5 13Z',fill:'#e6b45e',stroke:'#fff0b0','stroke-width':'1'}));
  owl.append(svgNode('path',{d:'M-30 27Q-18 17 -8 27M-25 34Q-14 26 -5 34M30 27Q18 17 8 27M25 34Q14 26 5 34',fill:'none',stroke:'#d9e6ae','stroke-width':'1.5','stroke-linecap':'round'}));
  owl.append(svgNode('path',{d:'M-18 43L-23 51M-8 44L-10 52M18 43L23 51M8 44L10 52',fill:'none',stroke:'#d6ad61','stroke-width':'2.4','stroke-linecap':'round'}));
  svg.append(owl);

  art.prepend(svg);
 };
 const sync=()=>{
  const active=body.dataset.theme==='enchanted-forest'&&picker.value==='enchanted-forest';
  art.querySelectorAll('.forest-leaf,.forest-firefly,.forest-scene,.forest-owl-overlay').forEach(n=>n.remove());
  if(!active)return;
  buildScene();
  const owl=svgNode('svg',{class:'forest-owl-overlay',viewBox:'0 0 100 100','aria-hidden':'true'});
  owl.style.cssText='position:absolute;z-index:7;top:2%;left:calc(50% - 42px);width:84px;height:92px;overflow:visible;pointer-events:none;filter:drop-shadow(0 5px 8px #020a08aa);';
  const og=svgNode('g',{});
  og.append(svgNode('path',{d:'M18 43Q9 20 24 9L39 24Q50 17 61 24L76 9Q91 20 82 43Q91 75 50 88Q9 75 18 43Z',fill:'#354f35',stroke:'#d2e5aa','stroke-width':'2.4'}));
  og.append(svgNode('path',{d:'M22 43Q25 25 39 34Q47 44 37 57Q25 61 22 43ZM78 43Q75 25 61 34Q53 44 63 57Q75 61 78 43Z',fill:'#a9b982',stroke:'#f0edc5','stroke-width':'2'}));
  og.append(svgNode('circle',{cx:35,cy:43,r:8,fill:'#f5edc8'}),svgNode('circle',{cx:65,cy:43,r:8,fill:'#f5edc8'}));
  og.append(svgNode('circle',{cx:35,cy:43,r:5.2,fill:'#ffd66d',filter:'drop-shadow(0 0 6px #ffd66d)'}),svgNode('circle',{cx:65,cy:43,r:5.2,fill:'#ffd66d',filter:'drop-shadow(0 0 6px #ffd66d)'}));
  og.append(svgNode('ellipse',{cx:35,cy:43,rx:1.8,ry:4.2,fill:'#172319'}),svgNode('ellipse',{cx:65,cy:43,rx:1.8,ry:4.2,fill:'#172319'}));
  og.append(svgNode('path',{d:'M45 54L50 63L55 54Z',fill:'#e7b35d',stroke:'#fff0b2','stroke-width':'1'}));
  og.append(svgNode('path',{d:'M24 63Q34 55 43 65M27 70Q36 64 44 72M76 63Q66 55 57 65M73 70Q64 64 56 72',fill:'none',stroke:'#e4edc0','stroke-width':'1.6','stroke-linecap':'round'}));
  og.append(svgNode('path',{d:'M8 88Q50 82 92 88',fill:'none',stroke:'#9b7846','stroke-width':'4','stroke-linecap':'round'}));
  og.append(svgNode('path',{d:'M37 87L34 94M50 86L50 94M63 87L66 94',fill:'none',stroke:'#d6ad61','stroke-width':'2','stroke-linecap':'round'}));
  owl.append(og);art.append(owl);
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