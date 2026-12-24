/* Enchanted Forest cinematic scene v5 — shared atmosphere state and readable wildlife. */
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
  // Moonlight shafts: broad, translucent rays break through the canopy and drift subtly.
  const rayGroup=el('g',{class:'moonlight-rays'});
  const rayDefs=el('linearGradient',{id:'ef-moon-ray',x1:'0',y1:'0',x2:'0',y2:'1'});
  rayDefs.append(el('stop',{offset:'0%','stop-color':'#f4ffd8','stop-opacity':'.30'}),el('stop',{offset:'48%','stop-color':'#dff6b6','stop-opacity':'.12'}),el('stop',{offset:'100%','stop-color':'#c8ef9b','stop-opacity':'0'}));
  defs.append(rayDefs);
  [
   'M1080 175L1110 175L790 555L690 555Z',
   'M1120 178L1144 180L1000 565L910 565Z',
   'M1150 184L1170 190L1260 550L1190 550Z',
   'M1060 185L1078 180L560 500L500 500Z'
  ].forEach((d,i)=>rayGroup.append(el('path',{d,fill:'url(#ef-moon-ray)',class:'moon-ray ray-'+i})));
  s.append(rayGroup);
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
  // Right-tree hollow: the existing profile portrait is fitted inside the opening.
  const rightHole='M1292 389C1291 360 1305 337 1324 329C1344 318 1374 327 1387 347C1402 370 1397 407 1382 429C1367 451 1334 457 1311 440C1295 427 1288 408 1292 389Z';
  const rightOpening='M1302 389C1301 365 1313 345 1330 338C1348 331 1370 338 1381 354C1392 372 1388 402 1375 420C1362 438 1338 444 1320 431C1307 421 1300 405 1302 389Z';
  s.append(el('path',{d:rightHole,class:'profile-hollow-shadow'}));
  const portraitClip=el('clipPath',{id:'ef-profile-hollow-clip'});portraitClip.append(el('path',{d:rightOpening}));defs.append(portraitClip);
  s.append(el('image',{href:'sudip-das-portrait.jpg',x:1298,y:330,width:94,height:116,preserveAspectRatio:'xMidYMid slice','clip-path':'url(#ef-profile-hollow-clip)',class:'forest-profile-in-hollow'}));
  s.append(el('path',{d:rightOpening,class:'profile-hollow-inner'}));
  addPath(s,'M1298 360Q1311 328 1342 326Q1378 324 1390 359','profile-hollow-rim');
  addPath(s,'M1300 421Q1322 452 1352 445Q1378 439 1388 412','profile-hollow-rim');
  // Small owl hollow belongs on the inner tree immediately beside the portrait tree (not the far-left edge tree).
  // This tree is the fourth foreground trunk at x=1210, mirrored and scaled to .78.
  const owlTree=el('g',{class:'owl-neighbor-tree-detail',transform:'translate(1210 0) scale(-.78 .78)'});
  const owlHole='M-27 365C-27 347 -14 333 4 330C23 327 39 340 42 358C45 377 31 394 12 398C-8 402 -25 386 -27 365Z';
  const owlOpening='M-19 365C-19 350 -8 340 5 338C19 336 31 346 34 359C37 374 26 387 11 390C-4 393 -17 381 -19 365Z';
  owlTree.append(el('path',{d:owlHole,class:'cute-owl-hollow-shadow'}));
  owlTree.append(el('path',{d:owlOpening,class:'cute-owl-hollow'}));
  const owlFaceClip=el('clipPath',{id:'ef-cute-owl-opening-clip',clipPathUnits:'userSpaceOnUse'});owlFaceClip.append(el('path',{d:'M-26 9C-26 -6 -15 -16 -2 -18C12 -20 24 -10 27 3C30 18 19 31 4 34C-11 37 -24 25 -26 9Z'}));defs.append(owlFaceClip);
  const cuteOwl=el('g',{class:'cute-owl-head',transform:'translate(7 356) scale(.72)','clip-path':'url(#ef-cute-owl-opening-clip)'});
  addPath(cuteOwl,'M-30 15Q-35 -4 -27 -25L-14 -17Q0 -27 14 -17L27 -25Q35 -4 30 15Q24 34 0 37Q-24 34 -30 15Z','cute-owl-face');
  for(const side of [-1,1]){
   cuteOwl.append(el('circle',{cx:side*12,cy:-3,r:9,class:'cute-owl-eye-glow'}),el('ellipse',{cx:side*12,cy:-3,rx:6.5,ry:7.5,class:'cute-owl-eye'}),el('ellipse',{cx:side*12,cy:-3,rx:2,ry:5.5,class:'cute-owl-pupil'}),el('ellipse',{cx:side*12,cy:-3,rx:7,ry:1,class:'cute-owl-blink'}));
  }
  addPath(cuteOwl,'M-5 8L0 15L5 8Z','cute-owl-beak');
  // Fine feather layering and facial markings keep the tiny owl readable at its reduced scale.
  addPath(cuteOwl,'M-25 -12Q-17 -24 -7 -20Q0 -25 7 -20Q18 -24 25 -12','cute-owl-brow');
  addPath(cuteOwl,'M-21 13Q-13 25 -3 27M21 13Q13 25 3 27','cute-owl-cheek-feather');
  addPath(cuteOwl,'M-12 19Q-8 24 -4 25M0 20Q3 25 6 25M12 19Q8 24 4 25','cute-owl-chest-feather');
  for(let k=0;k<5;k++){
   const x=-21+k*10,y=30+(k%2)*3;
   cuteOwl.append(el('ellipse',{cx:x,cy:y,rx:1.15,ry:2.1,transform:`rotate(${(k-2)*9} ${x} ${y})`,class:'cute-owl-feather-mark'}));
  }
  for(const side of [-1,1]){
   cuteOwl.append(el('path',{d:`M${side*19} -15q${side*5} -5 ${side*8} -10q${side*1} 9 ${side*-1} 14Z`,class:'cute-owl-ear-tuft'}));
   cuteOwl.append(el('circle',{cx:side*15,cy:10,r:1.2,class:'cute-owl-freckle'}));
  }

  owlTree.append(cuteOwl);
  addPath(owlTree,'M-30 351Q-20 326 7 324Q35 326 44 352','cute-owl-hollow-rim');
  s.append(owlTree);
  // A living bough grows out from the owl's tree and arches over both hanging-label columns.
  // It sits in the SVG woodland layer, behind the HTML label cards and their stems.
  const labelBough=el('g',{class:'forest-label-bough','aria-hidden':'true'});
  const boughPath='M1190 304C1155 270 1127 244 1088 238C1046 231 1015 255 976 248C940 242 918 219 887 208';
  labelBough.append(el('path',{d:boughPath,fill:'none',stroke:'#10291b','stroke-width':19,'stroke-linecap':'round','stroke-linejoin':'round',opacity:'.72'}));
  labelBough.append(el('path',{d:boughPath,fill:'none',stroke:'#315b36','stroke-width':13,'stroke-linecap':'round','stroke-linejoin':'round'}));
  labelBough.append(el('path',{d:boughPath,fill:'none',stroke:'#829b5b','stroke-width':2.1,'stroke-linecap':'round','stroke-dasharray':'24 42',opacity:'.8'}));
  [
   'M1144 266Q1118 226 1080 216','M1092 240Q1078 203 1050 188',
   'M1044 242Q1014 211 986 204','M994 249Q970 276 945 280',
   'M958 238Q937 203 911 194','M916 226Q894 247 871 246',
   'M1080 239Q1093 276 1121 291'
  ].forEach((d,i)=>{
   labelBough.append(el('path',{d,fill:'none',stroke:'#426b3e','stroke-width':i===6?5:4,'stroke-linecap':'round'}));
  });
  const boughLeaves=[
   [1112,220,-32],[1090,210,24],[1061,190,-28],[1038,198,22],
   [1000,207,-35],[984,218,25],[962,278,-24],[946,269,30],
   [914,193,-28],[895,202,26],[877,244,-20],[1120,290,34],
   [1150,277,-24],[1070,265,30],[1018,229,-18],[932,215,28]
  ];
  boughLeaves.forEach(([x,y,a],i)=>{
   labelBough.append(el('ellipse',{cx:x,cy:y,rx:i%3===0?17:13,ry:i%3===0?7:5.5,
    transform:`rotate(${a} ${x} ${y})`,fill:i%2?'#416d40':'#5f8549',
    stroke:'#a3bd72','stroke-width':'.8',opacity:i%4===0?'.96':'.82'}));
   if(i%3===0)labelBough.append(el('path',{d:`M${x-8} ${y+2}Q${x} ${y-1} ${x+9} ${y-3}`,
    fill:'none',stroke:'#c4d99a','stroke-width':'.8',opacity:'.72'}));
  });
  // Creepers align directly with the two label columns; the right creeper is shifted
  // to the actual centreline of column two so it physically meets all three hangers.
  const labelVines=el('g',{class:'forest-label-creepers','aria-hidden':'true'});
  const drawCreeper=(group,path,clasps,leaves,tendrils)=>{
   [10,5.2,1.15].forEach((width,i)=>group.append(el('path',{d:path,fill:'none',
    stroke:['#0a2117','#416f3d','#a4c978'][i],'stroke-width':width,
    'stroke-linecap':'round','stroke-linejoin':'round',
    opacity:i===0?'.82':i===2?'.78':'1',
    'stroke-dasharray':i===2?'9 17':null})));
   clasps.forEach(d=>{
    group.append(el('path',{d,fill:'none',stroke:'#315c34','stroke-width':4.2,'stroke-linecap':'round'}));
    group.append(el('path',{d,fill:'none',stroke:'#b5d58a','stroke-width':1,'stroke-linecap':'round',opacity:'.8'}));
   });
   leaves.forEach(([x,y,a],i)=>group.append(el('ellipse',{cx:x,cy:y,rx:i%3===0?10:8,ry:i%3===0?4.8:4,
    transform:`rotate(${a} ${x} ${y})`,fill:i%2?'#4d7d43':'#6f984f',
    stroke:'#b0cb7d','stroke-width':'.7',opacity:'.94'})));
   tendrils.forEach(d=>group.append(el('path',{d,fill:'none',stroke:'#6f984f','stroke-width':2.1,'stroke-linecap':'round',opacity:'.9'})));
  };
  drawCreeper(labelVines,
   'M1007 244C988 274 1018 293 1006 326C994 359 1018 381 1006 414C994 448 1018 469 1004 516',
   [
    'M1007 310C1022 299 1031 314 1020 325C1010 334 997 325 1003 315',
    'M1006 390C1021 379 1032 394 1020 405C1009 414 997 405 1003 395',
    'M1004 470C1019 459 1030 474 1018 485C1007 494 995 485 1001 475'
   ],
   [[1000,286,-34],[1018,348,28],[995,367,-28],[1018,430,34],[994,449,-30],[1016,505,28],[960,258,-32]],
   ['M1004 342C978 337 974 355 986 361C994 365 1000 358 996 352','M1005 426C979 421 975 439 987 445C995 449 1001 442 997 436']
  );
  // Column two is centred at x≈1136 in the scene; align its vine and every tendril there.
  const rightCreeper=el('g',{transform:'translate(36 0)'});
  drawCreeper(rightCreeper,
   'M1100 247C1120 277 1088 300 1102 332C1116 365 1090 386 1105 419C1120 452 1093 476 1108 518',
   [
    // The creeper rises from the bough and visibly coils around the upper support of each right-hand leaf.
    'M1100 247C1084 231 1093 215 1109 221C1127 228 1125 249 1111 257C1100 263 1088 254 1096 242',
    'M1100 260C1086 246 1094 232 1107 237C1120 242 1121 258 1110 265',
    'M1101 316C1086 302 1095 289 1108 294C1121 299 1121 315 1110 322C1102 327 1095 320 1099 311',
    'M1104 372C1089 358 1098 345 1111 350C1124 355 1124 371 1113 378C1105 383 1098 376 1102 367',
    'M1101 396C1088 385 1077 400 1089 411C1100 420 1112 411 1106 401',
    'M1106 476C1091 465 1080 480 1092 491C1103 500 1115 491 1109 481'
   ],
   [[1108,287,32],[1090,350,-30],[1115,370,28],[1090,432,-32],[1117,451,30],[1095,507,-28],[1142,265,26]],
   ['M1104 350C1130 345 1134 363 1122 369C1114 373 1108 366 1112 360','M1105 434C1131 429 1135 447 1123 453C1115 457 1109 450 1113 444']
  );
  labelVines.append(rightCreeper);
  s.append(labelVines);
  s.append(labelBough);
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
  for(let i=0;i<3;i++)s.append(el('ellipse',{cx:420+i*330,cy:505+i*22,rx:260,ry:30,fill:'url(#ef-mist)',filter:'url(#ef-soft-glow)',class:'forest-mist mist-'+i}));
  // Small distant black birds glide in loose flocks across the open sky.
  const birdLayout=[[520,145,.78],[690,88,.72],[865,205,.86],[1040,112,.74],[1225,230,.68]];
  birdLayout.forEach(([x,y,k],i)=>{
   const bird=el('g',{class:'forest-bird bird-'+i,style:`--bird-index:${i}`,transform:`translate(${x} ${y}) scale(${k})`});
   addPath(bird,'M-19 1Q-9 -14 0 -2Q9 -14 19 1Q9 -5 0 6Q-9 -5 -19 1Z','bird-wing');
   s.append(bird);
  });
  // Ambient pollen and firefly points are placed across the entire hero.
  for(let i=0;i<38;i++){const x=35+(i*97%1370),y=170+(i*71%430);s.append(el('circle',{cx:x,cy:y,r:i%4===0?2.5:1.4,class:'forest-pollen',style:'--delay:'+(-i*.29)+'s'}))}
  hero.prepend(s);
 }
 function sync(event){
  const active=body.dataset.theme==='enchanted-forest'&&picker.value==='enchanted-forest';
   const atmosphere=window.__wsAtmosphere328?.getStatus?.()||{};
   const mode=event?.detail?.mode||atmosphere.mode||body.dataset.atmosphereMode||'auto';
   const tier=event?.detail?.effective||atmosphere.effective||body.dataset.atmosphereTier||'balanced';
   const signature=[active,mode,tier,matchMedia('(prefers-reduced-motion: reduce)').matches].join('|');
   if(hero.dataset.forestSyncSignature===signature)return;
   hero.dataset.forestSyncSignature=signature;
   if(typeof hero.__forestCleanup==='function')hero.__forestCleanup();
   if(hero.__forestFrame){cancelAnimationFrame(hero.__forestFrame);hero.__forestFrame=0}
   if(!active){
    document.querySelectorAll('.forest-firefly-field').forEach(n=>n.remove());
    hero.querySelectorAll('.forest-scene,.forest-firefly,.forest-owl-overlay').forEach(n=>n.remove());
    art.querySelectorAll('.forest-leaf,.forest-cinematic-fog,.forest-hanging-sprig').forEach(n=>n.remove());
    delete hero.dataset.forestMotion;
    return;
   }
   // Keep the SVG scene and decorative labels mounted across atmosphere-only updates.
   if(!hero.querySelector('.forest-scene-v4'))scene();
   let fog=art.querySelector('.forest-cinematic-fog');
   if(!fog){fog=document.createElement('div');fog.className='forest-cinematic-fog';fog.setAttribute('aria-hidden','true');
    for(const layer of ['ground','mid','beam']){const span=document.createElement('span');span.className='forest-fog-'+layer;fog.append(span)}
    art.prepend(fog);
   }
   hero.querySelectorAll('.forest-owl-overlay').forEach(n=>n.remove());
   art.querySelectorAll('.forest-leaf,.forest-hanging-sprig').forEach(n=>n.remove());
   document.querySelectorAll('.forest-firefly-field').forEach(n=>n.remove());
   hero.querySelectorAll('.forest-firefly').forEach(n=>n.remove());
const active=body.dataset.theme==='enchanted-forest'&&picker.value==='enchanted-forest';
  if(hero.__forestFrame){cancelAnimationFrame(hero.__forestFrame);hero.__forestFrame=0}
  if(!active){
   document.querySelectorAll('.forest-firefly-field').forEach(n=>n.remove());
   hero.querySelectorAll('.forest-scene,.forest-firefly,.forest-owl-overlay').forEach(n=>n.remove());
   art.querySelectorAll('.forest-leaf,.forest-cinematic-fog').forEach(n=>n.remove());
   delete hero.dataset.forestMotion;
   return;
  }
  // Keep the SVG scene (and its owl) mounted. Rebuilding it on every
  // atmosphere event caused visible disappearance/reappearance and apparent jumps.
  if(!hero.querySelector('.forest-scene-v4'))scene();
  let fog=art.querySelector('.forest-cinematic-fog');
  if(!fog){fog=document.createElement('div');fog.className='forest-cinematic-fog';fog.setAttribute('aria-hidden','true');
   for(const layer of ['ground','mid','beam']){const span=document.createElement('span');span.className='forest-fog-'+layer;fog.append(span)}
   art.prepend(fog);
  }
  hero.querySelectorAll('.forest-owl-overlay').forEach(n=>n.remove());
  art.querySelectorAll('.forest-leaf').forEach(n=>n.remove());
  document.querySelectorAll('.forest-firefly-field').forEach(n=>n.remove());
  hero.querySelectorAll('.forest-firefly').forEach(n=>n.remove());
  if(!document.getElementById('forest-hanging-leaf-style')){
   const style=document.createElement('style');style.id='forest-hanging-leaf-style';
   style.textContent=`
    body.ws-parity[data-theme="enchanted-forest"] .hero-art>.forest-hanging-sprig{
     position:absolute!important;display:block!important;z-index:6!important;
     width:clamp(104px,8.8vw,126px);height:auto;pointer-events:none;
     transform:translateX(-50%);
    }
    body.ws-parity[data-theme="enchanted-forest"] .hero-art>.forest-hanging-sprig .forest-sprig-stem{
     position:absolute;left:50%;top:0;width:2px;height:36px;display:block;
     transform:translateX(-50%) rotate(var(--stem-angle,0deg));
     transform-origin:top center;border-radius:2px;
     background:linear-gradient(90deg,#496d37,#c7e59a 48%,#63884a);
     box-shadow:0 0 4px #d8f0ad88,0 0 10px #b9dc8a44;
    }
    body.ws-parity[data-theme="enchanted-forest"] .hero-art>.forest-hanging-sprig .forest-sprig-stem:before{
     content:"";position:absolute;left:-5px;top:0;width:12px;height:5px;
     border-top:1px solid #c7e59a;border-radius:50%;transform:rotate(-18deg);
    }
    body.ws-parity[data-theme="enchanted-forest"] .hero-art>.forest-hanging-sprig .forest-hanging-leaf{
     position:relative!important;left:auto!important;top:auto!important;right:auto!important;bottom:auto!important;
     display:flex!important;flex-direction:column;justify-content:center;align-items:center;gap:3px;
     width:100%!important;min-height:58px!important;margin-top:35px;padding:9px 12px!important;
     box-sizing:border-box;color:#f5f5df;
     background:linear-gradient(145deg,#628c4d 0%,#315f38 48%,#1b432a 100%)!important;
     border:1px solid #c5df91!important;border-radius:76% 12% 76% 12% / 52% 10% 52% 10%!important;
     clip-path:none!important;overflow:visible!important;
     box-shadow:inset 0 1px 5px #d7efad55,0 8px 18px #020b0877!important;
     backdrop-filter:none!important;transform:rotate(var(--leaf-angle,0deg));
    }
    body.ws-parity[data-theme="enchanted-forest"] .hero-art>.forest-hanging-sprig .forest-hanging-leaf:before{
     content:"";position:absolute;left:13%;right:13%;top:50%;height:1px;
     background:linear-gradient(90deg,transparent,#d8e9a9d8 45%,transparent);
     transform:rotate(-8deg);transform-origin:center;
    }
    body.ws-parity[data-theme="enchanted-forest"] .hero-art>.forest-hanging-sprig .forest-hanging-leaf:after{
     content:"";position:absolute;right:10%;top:22%;width:16%;height:24%;
     border-top:1px solid #d8e9a9aa;border-radius:100%;transform:rotate(-35deg);
    }
    body.ws-parity[data-theme="enchanted-forest"] .hero-art>.forest-hanging-sprig small{
     color:#dcebbd!important;font:700 .47rem/1.1 system-ui,sans-serif!important;letter-spacing:.13em!important;
     text-shadow:0 1px 2px #102516;
    }
    body.ws-parity[data-theme="enchanted-forest"] .hero-art>.forest-hanging-sprig strong{
     color:#fffce9!important;font:600 clamp(.66rem,.78vw,.78rem)/1.12 Georgia,serif!important;
     text-align:center;text-shadow:0 1px 3px #102516;
    }
    @media(max-width:900px){
     body.ws-parity[data-theme="enchanted-forest"] .hero-art>.forest-hanging-sprig{width:100px}
     body.ws-parity[data-theme="enchanted-forest"] .hero-art>.forest-hanging-sprig .forest-hanging-leaf{min-height:49px!important;padding:7px 9px!important}
     body.ws-parity[data-theme="enchanted-forest"] .hero-art>.forest-hanging-sprig strong{font-size:.62rem!important}
    }
    @media(max-width:560px){
     body.ws-parity[data-theme="enchanted-forest"] .hero-art>.forest-hanging-sprig{width:76px}
     body.ws-parity[data-theme="enchanted-forest"] .hero-art>.forest-hanging-sprig .forest-sprig-stem{height:27px}
     body.ws-parity[data-theme="enchanted-forest"] .hero-art>.forest-hanging-sprig .forest-hanging-leaf{min-height:40px!important;margin-top:26px;padding:5px 6px!important}
     body.ws-parity[data-theme="enchanted-forest"] .hero-art>.forest-hanging-sprig small{font-size:.34rem!important}
     body.ws-parity[data-theme="enchanted-forest"] .hero-art>.forest-hanging-sprig strong{font-size:.49rem!important}
    }`;
   document.head.append(style);
  }
  if(!document.getElementById('forest-bioluminescence-style')){
   const glowStyle=document.createElement('style');glowStyle.id='forest-bioluminescence-style';
   glowStyle.textContent=`
    body[data-theme="enchanted-forest"] .forest-firefly-field .forest-firefly{
     background:radial-gradient(circle at 38% 34%,#f0ffd1 0%,#caff75 24%,#69f58b 58%,#16a85e 100%)!important;
     border:1px solid #cfff91!important;
     filter:drop-shadow(0 0 3px #baff72) drop-shadow(0 0 8px #63f58a) drop-shadow(0 0 17px #25dc75)!important;
     box-shadow:0 0 4px 2px #dfff9a,0 0 12px 6px #a9f35b,0 0 25px 12px #42e77dcc,0 0 48px 22px #19c96a88!important;
    }
    body[data-theme="enchanted-forest"] .forest-scene-v4 .forest-pollen{
     fill:#9cff70!important;opacity:.82!important;
     filter:drop-shadow(0 0 3px #aaff69) drop-shadow(0 0 8px #35dc73)!important;
    }`;
   document.head.append(glowStyle);
  }
  items.forEach(([a,b],i)=>{
   const layouts=[
    {left:'44%',top:'40%',tilt:'-12deg',stemAngle:'-20deg'},
    {left:'70%',top:'40%',tilt:'10deg',stemAngle:'18deg'},
    {left:'44%',top:'55%',tilt:'-9deg',stemAngle:'-16deg'},
    {left:'70%',top:'55%',tilt:'9deg',stemAngle:'16deg'},
    {left:'44%',top:'70%',tilt:'-7deg',stemAngle:'-13deg'},
    {left:'70%',top:'70%',tilt:'7deg',stemAngle:'13deg'}
   ][i];
   const sprig=document.createElement('span');sprig.className='forest-hanging-sprig';
   sprig.dataset.leaf=String(i+1);sprig.setAttribute('aria-hidden','true');
   Object.assign(sprig.style,{left:layouts.left,top:layouts.top,'--stem-angle':layouts.stemAngle});
   const stem=document.createElement('i');stem.className='forest-sprig-stem';
   const leaf=document.createElement('span');leaf.className='forest-hanging-leaf';
   leaf.dataset.leaf=String(i+1);leaf.dataset.leafZone=i<4?'owl-tree':'portrait-tree';
   Object.assign(leaf.style,{'--leaf-angle':layouts.tilt});
   const caption=document.createElement('small'),label=document.createElement('strong');
   caption.textContent=a;label.textContent=b;leaf.append(caption,label);
   sprig.append(stem,leaf);art.append(sprig);
  });
  const atmosphere=window.__wsAtmosphere328?.getStatus?.()||{};
  const mode=event?.detail?.mode||atmosphere.mode||body.dataset.atmosphereMode||'auto';
  const tier=event?.detail?.effective||atmosphere.effective||body.dataset.atmosphereTier||'balanced';
  const cinematic=mode==='cinematic';
  // Firefly fields cache their geometry and animate only while near the viewport.
   const cinematic=mode==='cinematic',eco=tier==='eco';
   const main=document.querySelector('main');
   const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
   const motionAllowed=!reducedMotion&&mode!=='off';
   const fields=[];
   const targets=[hero,...(main?[...main.querySelectorAll('#about,#projects,#experience,#capabilities,#contact')]:[])].filter(Boolean);
   let frame=0,last=performance.now(),intersectionObserver=null,resizeObserver=null;
   const stopFrame=()=>{if(frame)cancelAnimationFrame(frame);frame=0;hero.__forestFrame=0};
   const scheduleFrame=()=>{if(motionAllowed&&!frame&&!document.hidden&&fields.some(group=>group.visible)){frame=requestAnimationFrame(flyFrame);hero.__forestFrame=frame}};
   const resizeGroup=(group,width,height)=>{
    group.width=Math.max(1,width);group.height=Math.max(1,height);
    for(const p of group.particles){
     p.x=Math.min(group.width-4,Math.max(4,p.x));p.y=Math.min(group.height-4,Math.max(4,p.y));
     p.baseX=Math.min(group.width-12,Math.max(12,p.baseX));p.baseY=Math.min(group.height-12,Math.max(12,p.baseY));
    }
   };
   targets.forEach((section,index)=>{
    if(index>0&&getComputedStyle(section).position==='static')section.style.position='relative';
    const field=document.createElement('div');field.className='forest-firefly-field';field.setAttribute('aria-hidden','true');
    Object.assign(field.style,{position:'absolute',inset:'0',overflow:'hidden',pointerEvents:'none',zIndex:index===0?'2':'1'});
    section.append(field);
    const amount=index===0?(cinematic?34:eco?10:22):(eco?2:cinematic?5:3);
    const bounds=section.getBoundingClientRect(),width=Math.max(1,bounds.width),height=Math.max(1,bounds.height);
    const particles=[];
    for(let i=0;i<amount;i++){
     const node=document.createElement('i');node.className='forest-firefly';node.setAttribute('aria-hidden','true');
     const large=i%9===0,medium=i%3===0,size=large?8:medium?5:3;
     Object.assign(node.style,{position:'absolute',left:'0',top:'0',width:size+'px',height:size+'px',borderRadius:'50%',pointerEvents:'none',
      background:large?'#e5ffb0':'#baff70',opacity:'0',
      filter:'blur('+(large?'.2px':'0px')+')',
      boxShadow:large?'0 0 5px 3px #dfff9a,0 0 16px 8px #a9f35b,0 0 34px 18px #79e34acc,0 0 66px 30px #58c96b80':
       medium?'0 0 4px 2px #dfff9a,0 0 12px 6px #a9f35b,0 0 24px 12px #69dc79cc':'0 0 3px 1px #dfff9a,0 0 9px 4px #a9f35b,0 0 18px 8px #69dc7999',
      willChange:'transform,opacity'});
     field.append(node);
     const seed=(index+1)*97+i*31,angle=(seed*2.399)%6.283;
     particles.push({el:node,x:(.05+((seed*17)%89)/100)*width,y:(.08+((seed*29)%83)/100)*height,
      phase:(seed%997)/997*6.283,kind:i%5,orbit:14+(seed%38),speed:(cinematic?1.1:.65)+(seed%9)*.16,
      next:performance.now()+seed%4000,baseX:(.05+((seed*17)%89)/100)*width,baseY:(.08+((seed*29)%83)/100)*height,
      vx:Math.cos(angle)*8,vy:Math.sin(angle)*7,angle});
    }
    const group={section,field,particles,index,width,height,visible:false};
    fields.push(group);resizeGroup(group,width,height);
   });
   hero.dataset.forestMotion=mode==='off'?'off':cinematic?'cinematic':'auto';
   if('IntersectionObserver'in window){
    intersectionObserver=new IntersectionObserver(entries=>{
     for(const entry of entries){const group=fields.find(item=>item.section===entry.target);if(group)group.visible=entry.isIntersecting}
     if(fields.some(group=>group.visible))scheduleFrame();else stopFrame();
    },{rootMargin:'120px 0px',threshold:0.01});
    fields.forEach(group=>intersectionObserver.observe(group.section));
   }else fields.forEach(group=>group.visible=true);
   if('ResizeObserver'in window){
    resizeObserver=new ResizeObserver(entries=>{
     for(const entry of entries){const group=fields.find(item=>item.section===entry.target);if(group)resizeGroup(group,entry.contentRect.width,entry.contentRect.height)}
    });
    fields.forEach(group=>resizeObserver.observe(group.section));
   }else{
    const onResize=()=>fields.forEach(group=>{const rect=group.section.getBoundingClientRect();resizeGroup(group,rect.width,rect.height)});
    window.addEventListener('resize',onResize,{passive:true});hero.__forestResizeFallback=onResize;
   }
   const onVisibility=()=>{if(document.hidden)stopFrame();else{last=performance.now();scheduleFrame()}};
   document.addEventListener('visibilitychange',onVisibility);
   const flyFrame=now=>{
    frame=0;hero.__forestFrame=0;
    if(!hero.isConnected||body.dataset.theme!=='enchanted-forest'||hero.dataset.forestMotion==='off'||document.hidden){stopFrame();return}
    const dt=Math.min(.045,(now-last)/1000);last=now;
    for(const group of fields){
     if(!group.visible)continue;
     const w=group.width,h=group.height;
     for(const p of group.particles){
      const age=now/1000*p.speed+p.phase;
      if(p.kind===0){p.x=p.baseX+Math.sin(age*.42)*p.orbit*2.1;p.y=p.baseY+Math.cos(age*.31)*p.orbit*1.4}
      else if(p.kind===1){p.x=p.baseX+Math.cos(age*.55)*p.orbit;p.y=p.baseY+Math.sin(age*.55)*p.orbit*.75}
      else{
       if(now>p.next){p.angle+=(Math.random()-.5)*(p.kind===2?2.1:1.25);p.vx=Math.cos(p.angle)*(p.kind===2?24:10+Math.random()*17);p.vy=Math.sin(p.angle)*(p.kind===2?20:8+Math.random()*14);p.next=now+(p.kind===2?500:1300)+Math.random()*2600}
       p.x+=p.vx*dt;p.y+=p.vy*dt;
       if(p.x<8||p.x>w-8){p.vx*=-1;p.baseX=Math.max(12,Math.min(w-12,p.x))}
       if(p.y<8||p.y>h-8){p.vy*=-1;p.baseY=Math.max(12,Math.min(h-12,p.y))}
      }
      p.x=Math.max(4,Math.min(w-4,p.x));p.y=Math.max(4,Math.min(h-4,p.y));
      const wave=(Math.sin(now/(p.kind===0?1550:p.kind===1?980:1250)+p.phase)+1)/2;
      const envelope=Math.pow(Math.max(0,wave),p.kind===2?1.25:2.7);
      const glint=(Math.sin(now/190+p.phase*2)+1)/2;
      const opacity=.025+envelope*(p.kind===2?.96:.82)+glint*.06;
      const scale=.58+envelope*(p.kind===2?1.05:.62);
      p.el.style.opacity=String(Math.min(1,opacity));
      p.el.style.transform='translate3d('+p.x+'px,'+p.y+'px,0) scale('+scale+')';
     }
    }
    scheduleFrame();
   };
   const onOrientation=()=>{fields.forEach(group=>{const rect=group.section.getBoundingClientRect();resizeGroup(group,rect.width,rect.height)})};
   hero.__forestCleanup=()=>{
    stopFrame();intersectionObserver?.disconnect();resizeObserver?.disconnect();
    document.removeEventListener('visibilitychange',onVisibility);
    if(hero.__forestResizeFallback)window.removeEventListener('resize',hero.__forestResizeFallback);
    window.removeEventListener('orientationchange',onOrientation);
    hero.__forestCleanup=null;delete hero.__forestResizeFallback;
   };
   if(!resizeObserver)window.addEventListener('orientationchange',onOrientation,{passive:true});
   if(!motionAllowed)fields.forEach(group=>group.field.remove());
   scheduleFrame();
  }


  // Forest identity copy belongs to the separate signature dossier, not the top-left edition marker.
  const updateForestIdentity=()=>{
   const dossier=hero.querySelector('.ws-signature-dossier');
   if(!dossier)return;
   const walker=document.createTreeWalker(dossier,NodeFilter.SHOW_TEXT);
   const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
   nodes.forEach(node=>{
    const value=node.nodeValue||'';
    if(/creative direction/i.test(value))node.nodeValue=value.replace(/creative direction\s*[·|—-]?\s*neon studio/i,'WOODLAND CREATIVE · ENCHANTED FOREST');
    else if(/digital atelier/i.test(value))node.nodeValue=value.replace(/digital atelier/i,'Moonlit woodland · cinematic nature · v3.76.2');
    else if(/neon studio/i.test(value))node.nodeValue=value.replace(/neon studio/i,'Enchanted Forest');
   });
  };
  updateForestIdentity();
  const identityObserver=new MutationObserver(()=>{if(body.dataset.theme==='enchanted-forest')updateForestIdentity()});
  identityObserver.observe(hero,{subtree:true,childList:true,characterData:true});
 picker.addEventListener('change',sync);window.addEventListener('ws-atmosphere-change',event=>requestAnimationFrame(()=>sync(event)));new MutationObserver(sync).observe(body,{attributes:true,attributeFilter:['data-theme','data-atmosphere-mode','data-atmosphere-tier']});sync();window.addEventListener('pageshow',sync);
})();