/* Enchanted Forest cinematic scene v4 — layered depth, clear focal separation, ambient motion. */
(()=>{'use strict';
 const body=document.body,picker=document.getElementById('theme-select'),hero=document.querySelector('main>.hero'),art=document.querySelector('main>.hero .hero-art');
 if(!body||!picker||!hero||!art)return;
 const items=[['SYSTEMS','Built to connect'],['CRM & SQL','Structured data'],['AUTOMATION','Less repeat work'],['LINUX','Open-source tools'],['GLOBAL SUPPORT','People first'],['CREATIVE BUILDS','Ideas into tools']];
 const ns='http://www.w3.org/2000/svg',el=(t,a={})=>{const n=document.createElementNS(ns,t);Object.entries(a).forEach(([k,v])=>n.setAttribute(k,String(v)));return n};
 const addPath=(p,d,c)=>p.append(el('path',{d,class:c}));
 function scene(){
  const s=el('svg',{class:'forest-scene forest-scene-v4',viewBox:'0 0 1440 700',preserveAspectRatio:'none','aria-hidden':'true'});
  const defs=el('defs');
  const grad=(id,type,attrs,stops)=>{const g=el(type,{id,...attrs});stops.forEach(([o,c,a])=>g.append(el('stop',{offset:o,'stop-color':c,'stop-opacity':a})));defs.append(g)};
  grad('ef-sky','linearGradient',{x1:0,y1:0,x2:0,y2:1},[['0%','#07150f','.08'],['55%','#102b1b','.12'],['100%','#06120c','.96']]);
  grad('ef-moon','radialGradient',{},[['0%','#fffbdc','.58'],['28%','#e5f4bd','.23'],['100%','#d5efa0','0']]);
  grad('ef-mist','linearGradient',{x1:0,y1:0,x2:1,y2:0},[['0%','#a9d98b','0'],['50%','#b8e9a2','.18'],['100%','#a9d98b','0']]);
  const blur=el('filter',{id:'ef-soft-glow',x:'-100%',y:'-100%',width:'300%',height:'300%'});blur.append(el('feGaussianBlur',{stdDeviation:12}));defs.append(blur);
  s.append(defs,el('rect',{width:1440,height:700,fill:'url(#ef-sky)'}));
  // Distant layered woodland silhouettes establish atmospheric depth.
  addPath(s,'M0 365Q110 205 205 348Q300 168 405 350Q520 210 620 350Q740 165 850 350Q960 210 1060 350Q1170 155 1280 345Q1360 235 1440 350V700H0Z','forest-ridge far-ridge');
  addPath(s,'M0 445Q110 320 220 430Q335 270 470 438Q590 305 710 430Q850 260 980 430Q1120 300 1240 432Q1360 310 1440 420V700H0Z','forest-ridge mid-ridge');
  // Moon gets its own uncluttered opening in the upper-right sky.
  s.append(el('circle',{cx:1115,cy:145,r:116,fill:'url(#ef-moon)',class:'moon-aura'}));
  s.append(el('circle',{cx:1115,cy:145,r:54,fill:'#e8f2ca',class:'forest-moon'}));
  s.append(el('circle',{cx:1138,cy:124,r:48,fill:'#0c2418',class:'moon-shadow'}));
  for(let i=0;i<24;i++){const x=760+(i*83%620),y=35+(i*47%245);s.append(el('circle',{cx:x,cy:y,r:i%5===0?2:1.15,class:'forest-star',style:'--delay:'+(-i*.37)+'s'}))}
  // Giant foreground trees with bark ridges, branching crowns and distinct leaf clusters.
  const trees=[
   {x:25,flip:1,scale:1.22},{x:205,flip:1,scale:.72},{x:1375,flip:-1,scale:1.3},{x:1210,flip:-1,scale:.78}
  ];
  trees.forEach((t,i)=>{
   const g=el('g',{class:'forest-tree tree-'+i,transform:`translate(${t.x} 0) scale(${t.flip*t.scale} ${t.scale})`});
   addPath(g,'M-42 730C-18 560 -58 400 -12 240C4 170 15 92 4 -30L104 -30C78 130 90 218 67 320C40 460 85 592 82 730Z','tree-trunk');
   for(let k=0;k<8;k++)addPath(g,`M${-24+k*15} 690Q${-48+k*13} 430 ${-5+k*12} 180Q${18+k*8} 60 ${12+k*11} -10`,'bark-ridge');
   [[55,145,1],[90,210,0],[4,255,1],[98,300,0],[42,85,0],[120,95,1]].forEach(([x,y,j])=>{
    addPath(g,`M55 260Q${x+(j?75:-70)} ${y-45} ${x+(j?130:-125)} ${y-90}`,'tree-branch');
    for(let n=0;n<9;n++){const lx=x+(n%3)*19-18,ly=y+Math.floor(n/3)*16-18;g.append(el('ellipse',{cx:lx,cy:ly,rx:25-(n%3)*3,ry:12,transform:`rotate(${(n%2?28:-24)} ${lx} ${ly})`,class:'detailed-leaf'}))}
   });
   s.append(g);
  });
  // Interlocking canopy, fine twigs, individual leaves and hanging vines.
  for(let i=0;i<42;i++){const x=i*37,y=25+(i%5)*19;addPath(s,`M${x} ${y}q${(i%2?1:-1)*55} 35 ${(i%2?1:-1)*105} 22`,'canopy-twig');s.append(el('ellipse',{cx:x+(i%2?58:-58),cy:y+25,rx:17,ry:7,transform:`rotate(${i%2?35:-35} ${x} ${y})`,class:'canopy-leaf'}))}
  for(let i=0;i<12;i++){const x=45+i*118;addPath(s,`M${x} 0C${x-45} 75 ${x+35} 100 ${x-10} 180`,'hanging-vine')}
  // Owl sits on a separate left-side bough, far from the moon; detailed silhouette and feather pattern.
  const owl=el('g',{class:'forest-owl',transform:'translate(315 292) scale(1.12)'});
  addPath(owl,'M-50 35Q-65 -8 -45 -65L-17 -43Q0 -55 17 -43L45 -65Q65 -8 50 35Q44 83 0 91Q-44 83 -50 35Z','owl-body');
  addPath(owl,'M-39 28Q-34 -18 -5 -25Q0 -22 0 12Q-15 49 -39 28ZM39 28Q34 -18 5 -25Q0 -22 0 12Q15 49 39 28Z','owl-face');
  for(let side of [-1,1]){owl.append(el('circle',{cx:side*19,cy:5,r:14,class:'owl-eye-ring'}),el('circle',{cx:side*19,cy:5,r:9,class:'owl-eye'}),el('ellipse',{cx:side*19,cy:5,rx:2.6,ry:7,class:'owl-pupil'}));for(let j=0;j<7;j++)addPath(owl,`M${side*(12+j*4)} 35q${side*7} 12 ${side*2} 23`,'owl-feather')}
  addPath(owl,'M-8 23L0 38L8 23Z','owl-beak');addPath(owl,'M-36 65Q0 51 36 65','owl-wing');
  addPath(owl,'M-13 88L-17 101M0 89V102M13 88L17 101','owl-claws');
  owl.append(el('circle',{cx:-23,cy:-2,r:2,class:'owl-glint'}),el('circle',{cx:15,cy:1,r:2,class:'owl-glint'}));
  addPath(s,'M190 402Q315 375 455 402','owl-bough');s.append(owl);
  // Mossy ground plane, roots, fern fans, mushrooms and foreground foliage.
  addPath(s,'M0 560Q180 500 340 555T700 548T1080 540T1440 555V700H0Z','forest-floor');
  for(let side=0;side<2;side++)for(let j=0;j<7;j++){const x=side?1390-j*20:35+j*20,y=620-j*8;addPath(s,`M${x} 700Q${x+(side?-55:55)} ${y-80} ${x+(side?-100:100)} ${y-120}`,'fern-stem');for(let k=1;k<6;k++)s.append(el('ellipse',{cx:x+(side?-k*17:k*17),cy:y-k*14,rx:20,ry:7,transform:`rotate(${side?-28:28} ${x} ${y})`,class:'fern-frond'}))}
  for(let i=0;i<18;i++){const x=35+i*79,y=575+(i%4)*19;s.append(el('ellipse',{cx:x,cy:y,rx:12,ry:5,transform:`rotate(${i*19} ${x} ${y})`,class:'ground-leaf'}))}
  [[100,610],[1320,605],[1250,635],[190,640]].forEach(([x,y])=>s.append(el('path',{d:`M${x-17} ${y}q17 -30 34 0Z`,class:'mushroom-cap'}),el('path',{d:`M${x-8} ${y}l2 18h12l2 -18Z`,class:'mushroom-stem'})));
  // Soft drifting mist bands are animated independently from the tree silhouettes.
  for(let i=0;i<3;i++)s.append(el('ellipse',{cx:420+i*330,cy:505+i*22,rx:260,ry:30,fill:'url(#ef-mist)',filter:'url(#ef-soft-glow)',class:'forest-mist mist-'+i}));
  // Ambient pollen and firefly points are placed across the entire hero.
  for(let i=0;i<38;i++){const x=35+(i*97%1370),y=170+(i*71%430);s.append(el('circle',{cx:x,cy:y,r:i%4===0?2.5:1.4,class:'forest-pollen',style:'--delay:'+(-i*.29)+'s'}))}
  hero.prepend(s);
 }
 function sync(){const active=body.dataset.theme==='enchanted-forest'&&picker.value==='enchanted-forest';hero.querySelectorAll('.forest-scene,.forest-firefly,.forest-owl-overlay').forEach(n=>n.remove());art.querySelectorAll('.forest-leaf').forEach(n=>n.remove());if(!active)return;scene();
  items.forEach(([a,b],i)=>{const n=document.createElement('span');n.className='forest-leaf';n.dataset.leaf=String(i+1);n.setAttribute('aria-hidden','true');const x=document.createElement('small'),y=document.createElement('strong');x.textContent=a;y.textContent=b;n.append(x,y);art.append(n)});
  for(let i=0;i<24;i++){const n=document.createElement('i');n.className='forest-firefly';n.setAttribute('aria-hidden','true');n.style.left=(4+(i*37%92))+'%';n.style.top=(18+(i*53%70))+'%';n.style.animationDelay=(-i*.43)+'s';n.style.setProperty('--drift',((i%2?1:-1)*(8+i%5*4))+'px');hero.append(n)}
 }
 picker.addEventListener('change',sync);new MutationObserver(sync).observe(body,{attributes:true,attributeFilter:['data-theme']});sync();window.addEventListener('pageshow',sync);
})();