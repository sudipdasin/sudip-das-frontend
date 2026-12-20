/* Enchanted Forest v6.2 — owl anchored in shared woodland SVG coordinates. */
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
  // Broad central elder tree frames the existing portrait as a real hollow.
  // The compound path leaves an opening; the portrait element sits above it.
  const portraitTree=el('g',{class:'portrait-hollow-tree'});
  portraitTree.append(el('path',{d:'M205 710C250 565 265 425 315 285C350 180 390 90 465 28Q720 -28 975 28C1050 90 1090 180 1125 285C1175 425 1190 565 1235 710Z M300 590C255 500 270 300 340 190C425 72 565 82 720 82C875 82 1015 72 1100 190C1170 300 1185 500 1140 590C1030 655 410 655 300 590Z',class:'portrait-tree-bark','fill-rule':'evenodd'}));
  addPath(portraitTree,'M465 30Q500 120 480 235M975 30Q940 120 960 235M315 285Q395 365 425 505M1125 285Q1045 365 1015 505M260 570Q390 660 500 700M1180 570Q1050 660 940 700','portrait-tree-ridge');
  portraitTree.append(el('ellipse',{cx:720,cy:350,rx:405,ry:270,class:'portrait-hollow-shadow'}));
  portraitTree.append(el('ellipse',{cx:720,cy:350,rx:386,ry:252,class:'portrait-hollow-inner'}));
  addPath(portraitTree,'M315 285Q410 72 720 68Q1030 72 1125 285','portrait-hollow-rim');
  s.append(portraitTree);
  // Interlocking canopy, fine twigs, individual leaves and hanging vines.
  for(let i=0;i<42;i++){const x=i*37,y=25+(i%5)*19;addPath(s,`M${x} ${y}q${(i%2?1:-1)*55} 35 ${(i%2?1:-1)*105} 22`,'canopy-twig');s.append(el('ellipse',{cx:x+(i%2?58:-58),cy:y+25,rx:17,ry:7,transform:`rotate(${i%2?35:-35} ${x} ${y})`,class:'canopy-leaf'}))}
  for(let i=0;i<12;i++){const x=45+i*118;addPath(s,`M${x} 0C${x-45} 75 ${x+35} 100 ${x-10} 180`,'hanging-vine')}
  // A large old-tree hollow: only the owl's face and blinking eyes emerge from the darkness.
  s.append(el('path',{d:'M900 310C898 274 916 246 940 236C965 224 997 233 1014 256C1032 282 1027 324 1008 350C990 374 954 381 927 359C909 344 898 328 900 310Z',class:'owl-hollow-shadow'}));
  s.append(el('path',{d:'M910 310C909 280 924 258 944 250C964 242 989 250 1003 269C1017 290 1013 321 998 341C982 361 955 365 934 349C918 337 908 325 910 310Z',class:'owl-hollow'}));
  addPath(s,'M906 275Q925 232 960 230Q1000 229 1018 274','hollow-bark-rim');
  addPath(s,'M908 340Q935 382 970 375Q1002 369 1018 337','hollow-bark-rim');
  const owlClip=el('clipPath',{id:'forest-owl-aperture'});owlClip.append(el('ellipse',{cx:960,cy:305,rx:58,ry:69}));defs.append(owlClip);
  const owl=el('g',{class:'forest-owl-creature',transform:'translate(960 306) scale(.9)','clip-path':'url(#forest-owl-aperture)'});
  // Organic owl silhouette: shoulders and body disappear behind the hollow rim.
  addPath(owl,'M-48 65Q-57 34 -43 8Q-39 -12 -31 -39L-17 -28Q0 -42 17 -28L31 -39Q39 -12 43 8Q57 34 48 65Q30 83 0 84Q-30 83 -48 65Z','owl-body');
  addPath(owl,'M-31 -22Q-43 -45 -35 -58Q-18 -51 -13 -31M31 -22Q43 -45 35 -58Q18 -51 13 -31','owl-ear-tufts');
  addPath(owl,'M-46 31Q-57 19 -52 2M46 31Q57 19 52 2','owl-cheek-feathers');
  addPath(owl,'M-34 54Q-51 25 -34 -9Q-21 -31 0 -31Q21 -31 34 -9Q51 25 34 54Q18 68 0 68Q-18 68 -34 54Z','owl-face');
  addPath(owl,'M-43 49Q-58 28 -45 1M-35 61Q-48 42 -36 20M43 49Q58 28 45 1M35 61Q48 42 36 20','owl-feather-contour');
  for(let j=0;j<5;j++){const x=-27+j*13.5;addPath(owl,'M'+x+' 58q7 12 14 0','owl-chest-feather')}
  addPath(owl,'M-38 13Q-31 -4 -17 -7Q-8 -9 -3 -2Q-13 2 -19 15Q-28 20 -38 13Z','owl-eye-mask');
  addPath(owl,'M38 13Q31 -4 17 -7Q8 -9 3 -2Q13 2 19 15Q28 20 38 13Z','owl-eye-mask');
  for(const side of [-1,1]){owl.append(el('ellipse',{cx:side*15,cy:3,rx:8.2,ry:9.2,class:'owl-eye'}),el('ellipse',{cx:side*15,cy:3,rx:2.8,ry:6.5,class:'owl-pupil'}),el('ellipse',{cx:side*15,cy:3,rx:8.5,ry:1,class:'owl-blink'}))}
  addPath(owl,'M-5 13L0 23L5 13Z','owl-beak');
  addPath(owl,'M-44 65Q-25 79 0 77Q25 79 44 65','owl-lower-plumage');
  addPath(owl,'M-23 78l-4 10 9 -5 5 5 4 -10M23 78l4 10 -9 -5 -5 5 -4 -10','owl-talons');
  // The owl is appended to the same SVG after the woodland layers are built.
  // This guarantees exact coordinate alignment with the hollow at every viewport size.
  // Mossy ground plane, roots, fern fans, mushrooms and foreground foliage.
  addPath(s,'M0 560Q180 500 340 555T700 548T1080 540T1440 555V700H0Z','forest-floor');
  for(let side=0;side<2;side++)for(let j=0;j<7;j++){const x=side?1390-j*20:35+j*20,y=620-j*8;addPath(s,`M${x} 700Q${x+(side?-55:55)} ${y-80} ${x+(side?-100:100)} ${y-120}`,'fern-stem');for(let k=1;k<6;k++)s.append(el('ellipse',{cx:x+(side?-k*17:k*17),cy:y-k*14,rx:20,ry:7,transform:`rotate(${side?-28:28} ${x} ${y})`,class:'fern-frond'}))}
  for(let i=0;i<18;i++){const x=35+i*79,y=575+(i%4)*19;s.append(el('ellipse',{cx:x,cy:y,rx:12,ry:5,transform:`rotate(${i*19} ${x} ${y})`,class:'ground-leaf'}))}
  // Dense grass blades and layered shrubs add a natural foreground edge.
  for(let i=0;i<105;i++){const x=(i*43)%1440,y=625+(i%5)*13,h=18+(i*17%43),lean=(i%2?1:-1)*(5+i%11);addPath(s,`M${x} ${y+48}Q${x+lean} ${y+20} ${x+lean*1.7} ${y-h}`,'grass-blade')}
  [[55,620,1.1],[285,650,.8],[470,625,.72],[930,640,.9],[1120,630,.8],[1380,615,1.1]].forEach(([x,y,k])=>{const bush=el('g',{class:'forest-shrub',transform:`translate(${x} ${y}) scale(${k})`});for(let n=0;n<11;n++){const a=n*Math.PI*2/11;const cx=Math.cos(a)*24,cy=Math.sin(a)*13;bush.append(el('ellipse',{cx,cy,rx:24,ry:14,transform:`rotate(${n*29} ${cx} ${cy})`,class:'shrub-leaf'}))}s.append(bush)});
  // Fly agaric clusters: ivory stems, vivid red caps and natural white flecks.
  [[100,610,1],[1320,605,.82],[1250,635,.62],[190,640,.72],[1390,650,.48]].forEach(([x,y,k])=>{
   s.append(el('path',{d:`M${x-9*k} ${y-2*k}Q${x-10*k} ${y+17*k} ${x-5*k} ${y+23*k}L${x+7*k} ${y+23*k}Q${x+12*k} ${y+14*k} ${x+9*k} ${y-2*k}Z`,class:'mushroom-stem'}));
   s.append(el('path',{d:`M${x-25*k} ${y}Q${x-22*k} ${y-27*k} ${x} ${y-28*k}Q${x+22*k} ${y-27*k} ${x+25*k} ${y}Q${x+13*k} ${y+8*k} ${x} ${y+7*k}Q${x-13*k} ${y+8*k} ${x-25*k} ${y}Z`,class:'mushroom-cap'}));
   [[-12,-14],[2,-20],[13,-11],[-3,-5],[18,-2]].forEach(([dx,dy])=>s.append(el('circle',{cx:x+dx*k,cy:y+dy*k,r:2.8*k,class:'mushroom-spot'})));
  });
  // Soft drifting mist bands are animated independently from the tree silhouettes.
  for(let i=0;i<8;i++)s.append(el('ellipse',{cx:170+i*165,cy:475+(i%4)*28,rx:310+(i%3)*35,ry:24+(i%3)*9,fill:'url(#ef-mist)',filter:'url(#ef-soft-glow)',class:'forest-mist mist-'+i}));
  // Small distant black birds glide in loose flocks across the open sky.
  const birdLayout=[[-70,150,.92],[-360,245,.82],[-650,105,.76]];
  birdLayout.forEach(([x,y,k],i)=>{
   const bird=el('g',{class:'forest-bird bird-'+i,transform:`translate(${x} ${y}) scale(${k})`,'data-flight-index':i});
   addPath(bird,'M0 1Q-18 -18 -43 -10Q-27 -5 -10 8Z','bird-wing bird-wing-left');
   addPath(bird,'M0 1Q18 -18 43 -10Q27 -5 10 8Z','bird-wing bird-wing-right');
   addPath(bird,'M-10 4Q0 13 10 4Q0 8 -10 4Z','bird-body');
   s.append(bird);
  });
  // Ambient pollen and firefly points are placed across the entire hero.
  for(let i=0;i<38;i++){const x=35+(i*97%1370),y=170+(i*71%430);s.append(el('circle',{cx:x,cy:y,r:i%4===0?2.5:1.4,class:'forest-pollen',style:'--delay:'+(-i*.29)+'s'}))}
  // Render the owl inside the exact same SVG coordinate system as its hollow.
  // This prevents independent viewport scaling from separating the creature from the tree.
  const hollowRim=s.querySelector('.hollow-bark-rim');
  s.insertBefore(owl,hollowRim||null);
  // Foreground bark overlaps the clipped lower plumage so the owl is recessed in the trunk.
  addPath(s,'M908 338Q940 373 975 367Q1005 362 1018 335','hollow-front-lip');
  hero.prepend(s);
 }
 let motionFrame=0,fireflyNodes=[],birdNodes=[],lastTime=0,labelObserver=null;
 const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const random=(min,max)=>min+Math.random()*(max-min);
 function stopMotion(){if(motionFrame)cancelAnimationFrame(motionFrame);motionFrame=0;lastTime=0}
 function chooseWaypoint(node,now){
  node.fromX=node.x;node.fromY=node.y;node.toX=random(4,96);node.toY=random(12,88);
  node.start=now;node.duration=random(15000,23000);
 }
 function animateMotion(now){
  if(!hero.isConnected||body.dataset.theme!=='enchanted-forest'||hero.dataset.forestMotion==='off'||reduced()){stopMotion();return}
  const dt=lastTime?Math.min(48,now-lastTime):16;lastTime=now;
  fireflyNodes.forEach(n=>{
   const p=Math.min(1,(now-n.start)/n.duration),e=p*p*(3-2*p);
   n.x=n.fromX+(n.toX-n.fromX)*e;n.y=n.fromY+(n.toY-n.fromY)*e;
   n.node.style.left=n.x+'%';n.node.style.top=n.y+'%';
   if(p>=1)chooseWaypoint(n,now);
  });
  birdNodes.forEach((b,i)=>{
   b.progress=(b.progress+dt/b.duration)%1;
   const x=-90+b.progress*1620;
   const y=b.baseY+Math.sin(b.progress*Math.PI*2+b.phase)*8+Math.sin(b.progress*Math.PI*5+b.phase)*2;
   b.node.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${b.scale})`);
  });
  motionFrame=requestAnimationFrame(animateMotion);
 }
 function startMotion(){
  stopMotion();
  if(reduced()||hero.dataset.forestMotion==='off')return;
  const now=performance.now();
  fireflyNodes.forEach(n=>chooseWaypoint(n,now));
  if(fireflyNodes.length||birdNodes.length)motionFrame=requestAnimationFrame(animateMotion);
 }
 function sync(event){
  const active=body.dataset.theme==='enchanted-forest'&&picker.value==='enchanted-forest';
  stopMotion();fireflyNodes=[];birdNodes=[];
  const existingScene=hero.querySelector('.forest-scene-v4');
  hero.querySelectorAll('.forest-firefly').forEach(n=>n.remove());
  if(!active){
   hero.querySelectorAll('.forest-scene').forEach(n=>n.remove());
   art.querySelectorAll('.forest-leaf').forEach(n=>n.remove());
   labelObserver?.disconnect();labelObserver=null;delete hero.dataset.forestMotion;return;
  }
  // Keep the scene DOM stable across Atmosphere mode changes; rebuilding it caused visible owl/bird jumps.
  if(!existingScene)scene();
  art.querySelectorAll('.forest-leaf').forEach(n=>n.remove());
  // Keep the signature/dossier label truthful when this visitor-selected theme is active.
  const relabel=()=>{const root=hero.querySelector('.ws29-hero-dossier')||hero;const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;while((node=walker.nextNode())){const original=node.nodeValue;const next=original
   .replace(/Neon Studio/gi,'Enchanted Forest')
   .replace(/Digital atelier\s*\/\s*01/gi,'Enchanted Forest')
   .replace(/Creative direction\s*[·•|—-]\s*Enchanted Forest\s*Digital atelier/gi,'');
   // MutationObserver watches characterData; only write when the text really changed.
   // Reassigning an identical string still queues another observer delivery and can freeze the page.
   if(next!==original)node.nodeValue=next;
  }};
  relabel();
  if(labelObserver)labelObserver.disconnect();
  labelObserver=new MutationObserver(relabel);labelObserver.observe(hero,{childList:true,subtree:true,characterData:true});
  items.forEach(([a,b],i)=>{const n=document.createElement('span');n.className='forest-leaf';n.dataset.leaf=String(i+1);n.setAttribute('aria-hidden','true');const x=document.createElement('small'),y=document.createElement('strong');x.textContent=a;y.textContent=b;n.append(x,y);art.append(n)});
  const atmosphere=window.__wsAtmosphere328?.getStatus?.()||{};
  const mode=event?.detail?.mode||atmosphere.mode||body.dataset.atmosphereMode||'auto';
  const tier=event?.detail?.effective||atmosphere.effective||body.dataset.atmosphereTier||'balanced';
  const cinematic=mode==='cinematic',count=cinematic?10:tier==='eco'?4:7;
  for(let i=0;i<count;i++){
   const n=document.createElement('i');n.className='forest-firefly';n.setAttribute('aria-hidden','true');
   const x=random(5,95),y=random(12,88);n.style.left=x+'%';n.style.top=y+'%';
   n.style.animationDelay=(-Math.random()*5)+'s';hero.append(n);
   fireflyNodes.push({node:n,x,y,fromX:x,fromY:y,toX:x,toY:y,start:0,duration:0});
  }
  hero.dataset.forestMotion=mode==='off'?'off':cinematic?'cinematic':'auto';
  const svg=hero.querySelector('.forest-scene-v4');
  if(svg)svg.querySelectorAll('.forest-bird').forEach((node,i)=>{
   const scales=[.62,.54,.48],ys=[145,255,95],durations=[30000,34000,32000];
   birdNodes.push({node,scale:scales[i]||.8,baseY:ys[i]||180,duration:durations[i]||21000,progress:i*.29,phase:i*2.1});
  });
  startMotion();
 }
 picker.addEventListener('change',sync);window.addEventListener('ws-atmosphere-change',event=>requestAnimationFrame(()=>sync(event)));new MutationObserver(sync).observe(body,{attributes:true,attributeFilter:['data-theme','data-atmosphere-mode','data-atmosphere-tier']});sync();window.addEventListener('pageshow',sync);
})();