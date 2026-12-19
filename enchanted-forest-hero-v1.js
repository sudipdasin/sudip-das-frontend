/* Enchanted Forest v3 — layered vector woodland, moonlight and living fireflies. */
(()=>{'use strict';
 const body=document.body,picker=document.getElementById('theme-select'),art=document.querySelector('main>.hero .hero-art'),main=document.querySelector('main#top'),hero=document.querySelector('main>.hero');
 if(!body||!picker||!art||!main||!hero)return;
 const items=[['SYSTEMS','Built to connect'],['CRM & SQL','Structured data'],['AUTOMATION','Less repeat work'],['LINUX','Open-source tools'],['GLOBAL SUPPORT','People first'],['CREATIVE BUILDS','Ideas into tools']];
 const ns='http://www.w3.org/2000/svg';
 const node=(tag,attrs={})=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el};
 const path=(svg,d,cls)=>svg.append(node('path',{d,class:cls}));
 const buildScene=()=>{
  const svg=node('svg',{class:'forest-scene forest-full-hero',viewBox:'0 0 1200 1000',preserveAspectRatio:'xMidYMid slice','aria-hidden':'true'}),defs=node('defs');
  const grad=(id,x1,y1,x2,y2,stops)=>{const g=node('linearGradient',{id,x1,y1,x2,y2});stops.forEach(s=>g.append(node('stop',{offset:s[0],'stop-color':s[1],'stop-opacity':s[2]})));defs.append(g)};
  grad('forest-ground','0','0','0','1',[['0','#315b37','0'],['.5','#102b1b','.55'],['1','#06130c','1']]);
  grad('bark','0','0','1','0',[['0','#06160f','1'],['.32','#234a31','1'],['.48','#385a37','1'],['.7','#173a27','1'],['1','#06160f','1']]);
  grad('owl-plumage','0','0','1','1',[['0','#496343','1'],['.42','#263f2b','1'],['1','#10251a','1']]);
  grad('moonbeam','0','0','0','1',[['0','#f4ffd9','.48'],['.45','#d7f3bb','.13'],['1','#b8e8b0','0']]);
  const halo=node('radialGradient',{id:'moon-halo'});[['0','#f6ffd9','.65'],['.28','#d7f0c2','.25'],['1','#c9edbd','0']].forEach(s=>halo.append(node('stop',{offset:s[0],'stop-color':s[1],'stop-opacity':s[2]})));defs.append(halo);
  const mist=node('linearGradient',{id:'mist',x1:'0',y1:'0',x2:'1',y2:'0'});[['0','#b8d9a2','0'],['.35','#d8edc1','.2'],['.65','#b8d9a2','.15'],['1','#b8d9a2','0']].forEach(s=>mist.append(node('stop',{offset:s[0],'stop-color':s[1],'stop-opacity':s[2]})));defs.append(mist);
  const filter=node('filter',{id:'moon-glow',x:'-200%',y:'-200%',width:'500%',height:'500%'});filter.append(node('feGaussianBlur',{stdDeviation:'12',result:'blur'}));const merge=node('feMerge');merge.append(node('feMergeNode',{in:'blur'}),node('feMergeNode',{in:'SourceGraphic'}));filter.append(merge);defs.append(filter);
  const glow=node('filter',{id:'firefly-glow',x:'-300%',y:'-300%',width:'700%',height:'700%'});glow.append(node('feGaussianBlur',{stdDeviation:'3.5',result:'blur'}));const gm=node('feMerge');gm.append(node('feMergeNode',{in:'blur'}),node('feMergeNode',{in:'SourceGraphic'}));glow.append(gm);defs.append(glow);
  const soft=node('filter',{id:'soft-glow',x:'-100%',y:'-100%',width:'300%',height:'300%'});soft.append(node('feGaussianBlur',{stdDeviation:'7'}));defs.append(soft);const owlGlow=node('filter',{id:'owl-glow',x:'-300%',y:'-300%',width:'700%',height:'700%'});owlGlow.append(node('feGaussianBlur',{stdDeviation:'6',result:'blur'}));const ogm=node('feMerge');ogm.append(node('feMergeNode',{in:'blur'}),node('feMergeNode',{in:'SourceGraphic'}));owlGlow.append(ogm);defs.append(owlGlow);svg.append(defs);
  svg.append(node('circle',{cx:600,cy:126,r:158,class:'moon-halo'}),node('circle',{cx:600,cy:126,r:42,class:'moon'}));
  [[515,690,610],[570,780,640],[640,890,620]].forEach((p,i)=>path(svg,'M'+p[0]+' 0L'+p[1]+' '+p[2]+'L'+(p[1]-130)+' '+p[2]+'L'+(p[0]+42)+' 0Z','moonbeam'+(i?' b'+(i+1):'')));
  const farTrees=[[0,300,190],[90,360,150],[205,320,190],[320,385,130],[430,350,165],[730,350,175],[850,385,140],[970,330,190],[1080,360,150],[1170,300,190]];
  farTrees.forEach(([x,y,h])=>{const w=h*.42;path(svg,'M'+x+' '+y+'L'+(x-w*.55)+' '+(y-h*.42)+'L'+(x-w*.18)+' '+(y-h*.34)+'L'+(x-w*.46)+' '+(y-h*.7)+'L'+(x-w*.12)+' '+(y-h*.61)+'L'+x+' '+(y-h)+'L'+(x+w*.12)+' '+(y-h*.61)+'L'+(x+w*.46)+' '+(y-h*.7)+'L'+(x+w*.18)+' '+(y-h*.34)+'L'+(x+w*.55)+' '+(y-h*.42)+'L'+x+' '+y+'Z','forest-back')});
  path(svg,'M0 360C80 270 145 302 205 345C270 270 330 285 390 342C455 274 520 300 570 350C640 290 710 280 770 342C840 272 910 296 960 344C1030 270 1100 288 1200 355V520H0Z','forest-back');
  path(svg,'M0 420C40 345 94 330 145 390C180 320 260 318 300 390C352 318 420 330 462 408C520 330 585 344 620 410C690 322 760 330 810 408C860 326 940 326 986 402C1040 326 1120 332 1160 395L1200 370V660H0Z','forest-mid');
  const trunks=['M-70 0C15 120 2 235 42 370C65 460 30 590 -12 820L170 820C118 635 125 500 110 370C92 220 124 95 70 0Z','M90 0C145 110 130 220 170 320C204 410 185 565 155 820L270 820C244 600 260 455 225 330C190 210 220 110 190 0Z','M1270 0C1185 120 1198 235 1158 370C1135 460 1170 590 1212 820L1030 820C1082 635 1075 500 1090 370C1108 220 1076 95 1130 0Z','M1110 0C1055 110 1070 220 1030 320C996 410 1015 565 1045 820L930 820C956 600 940 455 975 330C1010 210 980 110 1010 0Z'];
  trunks.forEach(d=>path(svg,d,'tree-trunk'));
  ['M55 220C170 190 210 128 252 64C281 18 325 10 365 22','M88 330C190 305 235 250 270 190C300 140 340 124 390 132','M170 470C250 438 292 395 320 344C348 294 385 280 425 286','M1145 220C1030 190 990 128 948 64C919 18 875 10 835 22','M1112 330C1010 305 965 250 930 190C900 140 860 124 810 132','M1030 470C950 438 908 395 880 344C852 294 815 280 775 286'].forEach(d=>path(svg,d,'tree-trunk'));
  ['M38 20C94 145 57 260 95 380C117 470 85 630 48 790','M135 18C178 138 159 232 197 330C226 430 203 610 181 790','M1162 20C1106 145 1143 260 1105 380C1083 470 1115 630 1152 790','M1065 18C1022 138 1041 232 1003 330C974 430 997 610 1019 790'].forEach(d=>path(svg,d,'bark-line'));
  ['M0 0H1200V100C1130 48 1090 126 1030 94C970 54 930 118 880 88C820 40 770 118 710 82C650 42 600 106 540 74C480 34 430 100 370 72C310 32 260 104 200 70C140 34 90 100 35 68L0 92Z','M0 0C100 30 80 120 150 150C205 175 202 238 160 280C100 330 45 270 0 300Z','M1200 0C1100 30 1120 120 1050 150C995 175 998 238 1040 280C1100 330 1155 270 1200 300Z'].forEach(d=>path(svg,d,'forest-front'));
  [[80,115,70,42],[160,175,85,48],[260,82,92,45],[350,145,80,44],[445,90,76,38],[760,105,90,42],[850,150,82,45],[960,90,90,46],[1080,160,80,46],[42,320,68,38],[1160,320,70,40]].forEach(([x,y,rx,ry],i)=>{svg.append(node('ellipse',{cx:x,cy:y,rx,ry,class:'canopy-leaf'}));if(i%2===0)svg.append(node('ellipse',{cx:x+8,cy:y-12,rx:rx*.55,ry:ry*.55,class:'canopy-light'}))});
  path(svg,'M0 590C120 535 230 590 340 565C470 530 555 595 680 560C830 520 930 590 1040 555C1110 530 1160 550 1200 535V820H0Z','ground');
  path(svg,'M0 680C100 610 190 642 270 700C350 630 450 640 520 700C620 632 700 642 770 700C860 620 950 642 1020 700C1100 632 1150 655 1200 680V820H0Z','forest-front');
  [[410,460,1100,115],[535,555,1250,92],[645,615,980,76]].forEach(([x,y,rx,ry])=>svg.append(node('ellipse',{cx:x,cy:y,rx,ry,class:'mist'})));
  [[170,380],[1020,395],[270,540],[920,520],[480,310],[740,330],[600,480]].forEach(([cx,cy])=>svg.append(node('circle',{cx,cy,r:2.2,class:'glow'})));

  // Individually illustrated owl sentinels: layered plumage, facial discs, ear tufts and talons.
  const owlOverlay=node('svg',{class:'forest-owl-overlay',viewBox:'0 0 500 380',preserveAspectRatio:'xMidYMid meet','aria-hidden':'true',width:'100%',height:'100%'});\n  owlOverlay.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible;z-index:12;pointer-events:none;';
  const drawOwl=(x,y,scale,mirror=false)=>{
   const g=node('g',{class:'woodland-owl',transform:`translate(${x} ${y}) scale(${scale} ${scale})`});
   g.append(node('ellipse',{cx:0,cy:76,rx:58,ry:8,fill:'#020a06','fill-opacity':'.48'}));
   g.append(node('path',{d:'M-43 23C-58 -5 -53 -43 -31 -61L-39 -91L-9 -73C-3 -76 5 -76 11 -73L40 -91L32 -59C55 -38 57 -4 42 24C34 52 20 69 0 76C-20 69 -34 51 -43 23Z',class:'owl-body'}));
   g.append(node('path',{d:'M-39 5C-59 5 -68 26 -59 49C-50 67 -32 68 -19 51L-22 18Z',class:'owl-wing'}));
   g.append(node('path',{d:'M39 5C59 5 68 26 59 49C50 67 32 68 19 51L22 18Z',class:'owl-wing'}));
   // Fine scalloped feather layers across breast and wings.
   for(let row=0;row<5;row++){
    const yy=8+row*11, span=30-row*4;
    for(let col=-2;col<=2;col++){
     const xx=col*13, y2=yy+Math.abs(col)*2;
     g.append(node('path',{d:`M${xx-5} ${y2}q5 8 10 0`,class:'owl-feather-line'}));
    }
   }
   for(let side of [-1,1]){
    for(let i=0;i<4;i++){
     const yy=19+i*9, xx=side*(43+i*2);
     g.append(node('path',{d:`M${side*29} ${yy-5}q${side*18} 8 ${side*21} 19`,class:'owl-feather-line'}));
    }
    for(let i=0;i<5;i++){
     g.append(node('ellipse',{cx:side*(27+i*2),cy:26+i*7,rx:2.1,ry:3.3,class:'owl-spot'}));
    }
   }
   g.append(node('path',{d:'M-34 -25C-28 -54 -9 -62 0 -60C9 -62 28 -54 34 -25C29 -6 15 3 0 4C-15 3 -29 -6 -34 -25Z',class:'owl-face'}));
   for(const side of [-1,1]){
    const cx=side*16;
    g.append(node('circle',{cx,cy:-27,r:15,class:'owl-disc'}));
    g.append(node('circle',{cx,cy:-27,r:9.4,class:'owl-iris'}));
    g.append(node('ellipse',{cx,cy:-27,rx:3.2,ry:7.1,class:'owl-pupil'}));
    g.append(node('circle',{cx:cx-2.5,cy:-31,r:2.2,fill:'#fff7d5','fill-opacity':'.9'}));
    // Short feather rays around each facial disc.
    for(let i=0;i<9;i++){
     const a=(-2.55+i*.32), x1=cx+Math.cos(a)*15, y1=-27+Math.sin(a)*15, x2=cx+Math.cos(a)*19, y2=-27+Math.sin(a)*19;
     g.append(node('path',{d:`M${x1} ${y1}L${x2} ${y2}`,class:'owl-feather-line'}));
    }
   }
   g.append(node('path',{d:'M-5 -10L0 1L5 -10L0 -6Z',class:'owl-beak'}));
   g.append(node('path',{d:'M-20 67q-3 9 -10 13m10 -13q2 8 8 12M20 67q3 9 10 13m-10 -13q-2 8 -8 12',class:'owl-talon'}));
   // Ear tufts and crown markings.
   g.append(node('path',{d:'M-31 -54L-39 -88L-13 -65M31 -54L39 -88L13 -65',class:'owl-wing'}));
   g.append(node('path',{d:'M-20 -58q20 -12 40 0M-13 -51q13 -7 26 0',class:'owl-feather-line'}));
   owlOverlay.append(g);
  };
  drawOwl(64,112,.58,false);
  drawOwl(436,112,.58,false);
  art.append(owlOverlay);\n  owlOverlay.querySelectorAll('.owl-iris').forEach((eye,i)=>{eye.style.filter='drop-shadow(0 0 5px #ffd45b) drop-shadow(0 0 13px #ffd45b)';eye.style.transformBox='fill-box';eye.style.transformOrigin='center';eye.style.animation='owl-watch 7s ease-in-out infinite';eye.style.animationDelay=(i%2?'-.8s':'0s');});
  path(svg,'M66 278C120 296 180 296 230 275','owl-perch');
  path(svg,'M970 275C1020 296 1080 296 1134 278','owl-perch');
  main.prepend(svg);
 };
 const clear=()=>{art.querySelectorAll('.forest-leaf,.forest-firefly,.forest-scene,.forest-owl-overlay').forEach(n=>n.remove());main.querySelectorAll(':scope>.forest-full-hero').forEach(n=>n.remove());hero.querySelectorAll('.hero-theme-stamp').forEach(n=>n.remove())};

 const compactLayout=()=>{
  const set=(el,styles)=>{if(!el)return;for(const [k,v] of Object.entries(styles))el.style.setProperty(k,v,'important')};
  const hero=document.querySelector('main#top>.wrap.hero'),txt=hero?.querySelector('.hero-text'),art=hero?.querySelector('.hero-art'),actions=txt?.querySelector('.actions'),ticker=document.querySelector('main#top>.ticker'),about=document.querySelector('main#top>#about');
  set(hero,{height:'390px',minHeight:'390px',maxHeight:'390px',padding:'12px 0 8px',display:'grid',gridTemplateColumns:'minmax(0,1.08fr) minmax(300px,.92fr)',gap:'26px',alignItems:'center',width:'min(1200px,calc(100% - 76px))',margin:'0 auto',position:'relative',zIndex:'2'});
  set(txt,{padding:'0',minWidth:'0',alignSelf:'center'});
  const stamp=txt?.querySelector('.hero-theme-stamp');set(stamp,{display:'inline-flex',margin:'0 0 8px',padding:'5px 9px',fontSize:'.55rem'});
  set(txt?.querySelector('h1'),{fontSize:'clamp(2.8rem,4.1vw,4.3rem)',lineHeight:'.92',margin:'0 0 5px'});
  set(txt?.querySelector('.hero-role'),{fontSize:'1.08rem',lineHeight:'1.2',margin:'0 0 6px'});
  set(txt?.querySelector('.hero-copy'),{fontSize:'.84rem',lineHeight:'1.38',maxWidth:'56ch',margin:'0 0 7px'});
  set(txt?.querySelector('.ws-signature-heading'),{display:'none'});
  if(actions){set(actions,{display:'flex',gridTemplateColumns:'none',width:'auto',maxWidth:'none',height:'auto',minHeight:'0',gap:'8px',flexWrap:'wrap',margin:'7px 0 0',padding:'0',border:'0',background:'transparent',boxShadow:'none',overflow:'visible'});[...actions.children].forEach(el=>set(el,{display:el.matches('a.button')?'inline-flex':'none',width:'auto',minWidth:'124px',minHeight:'36px',padding:'8px 12px'}));}
  set(txt?.querySelector('.location'),{marginTop:'7px',fontSize:'.68rem'});
  set(art,{height:'340px',minHeight:'340px',width:'100%',margin:'0',position:'relative',display:'grid',placeItems:'center',overflow:'visible',background:'radial-gradient(ellipse at 50% 55%,#c9f49b24,transparent 66%)'});
  set(art?.querySelector('.core'),{position:'absolute',left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'clamp(205px,17vw,238px)',maxWidth:'238px',aspectRatio:'4/4.65',border:'3px solid #c9e7a7',borderRadius:'46% 46% 43% 43% / 39% 39% 55% 55%',overflow:'hidden',boxShadow:'0 0 0 7px #d7f4b01a,0 0 0 15px #d7f4b00b,0 14px 42px #020a08b8,0 0 48px #c9f69a2b'});
  set(art?.querySelector('.core img'),{width:'100%',height:'100%',objectFit:'cover',objectPosition:'center 27%',display:'block'});
  set(art?.querySelector('.forest-owl-overlay'),{display:'block',position:'absolute',inset:'0',width:'100%',height:'100%',zIndex:'12',overflow:'visible',pointerEvents:'none'});
  set(ticker,{height:'44px',minHeight:'44px',margin:'0',padding:'0',overflow:'hidden',position:'relative',zIndex:'3'});
  set(about,{padding:'15px 0 18px',position:'relative',zIndex:'2'});
  set(about?.querySelector('.section-head'),{margin:'0 0 8px',gap:'14px',alignItems:'center'});
  set(about?.querySelector('.section-head h2'),{fontSize:'1.32rem',lineHeight:'1',margin:'0'});
  set(about?.querySelector('.section-head>p'),{fontSize:'.68rem',lineHeight:'1.3',maxWidth:'280px',margin:'0'});
  set(about?.querySelector('.intro-grid'),{display:'grid',gridTemplateColumns:'.48fr 1.52fr',gap:'12px',alignItems:'center'});
  set(about?.querySelector('.intro-copy'),{fontSize:'.72rem',lineHeight:'1.34',margin:'0'});
  set(about?.querySelector('.proof-row'),{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'8px',marginTop:'9px'});
  set(document.querySelector('main#top>.forest-full-hero'),{height:'660px',minHeight:'660px',maxHeight:'660px',opacity:'.52',zIndex:'0'});
 };
 const sync=()=>{
  const theme=picker.value,active=body.dataset.theme==='enchanted-forest'&&theme==='enchanted-forest';clear();
  const labels={orbit:'Orbit',editorial:'Editorial',terminal:'Terminal','aurora-peak':'Aurora Peak','neon-studio':'Neon Studio','design-2':'Cosmic',bento:'Obsidian Bento','enchanted-forest':'Enchanted Forest','cosmic-aurora':'Cosmic Aurora','noir-atelier':'Noir Atelier','prism-tide':'Prism Tide','kinetic-pop':'Kinetic Pop','emerald-sanctuary':'Emerald Sanctuary','holo-future':'Holo Future','aether-canvas':'Aether Canvas','chrono-bloom':'Chrono Bloom','velvet-singularity':'Velvet Singularity'};
  const stamp=document.createElement('div');stamp.className='hero-theme-stamp';stamp.setAttribute('aria-live','polite');stamp.textContent=(labels[theme]||theme)+' · '+(theme==='enchanted-forest'?'v5.0.0':'LIVE');hero.querySelector('.hero-text')?.prepend(stamp);
  if(!active)return;buildScene();compactLayout();
  items.forEach(([label,value],i)=>{const leaf=document.createElement('span');leaf.className='forest-leaf';leaf.dataset.leaf=String(i+1);leaf.setAttribute('aria-hidden','true');const a=document.createElement('small'),b=document.createElement('strong');a.textContent=label;b.textContent=value;leaf.append(a,b);art.append(leaf)});
  const flies=[[8,28,8.8,3.2],[16,48,7.2,4.4],[23,70,9.4,3.6],[31,34,6.8,4.8],[38,58,10.2,3.4],[45,22,8.1,4.1],[53,42,7.6,3.1],[61,66,9.8,4.7],[69,31,6.9,3.8],[76,52,8.6,4.2],[84,25,10.5,3.5],[92,44,7.4,4.5],[12,80,9.2,3.3],[27,87,7.8,4.6],[42,77,10.1,3.7],[57,85,8.4,4.3],[73,78,6.7,3.2],[88,72,9.6,4.8],[19,18,7.1,3.4],[35,15,9.7,4.2],[49,11,8.2,3.6],[64,16,10.4,4.5],[79,12,7.5,3.3],[95,60,8.9,4.1],[5,57,10.2,3.8],[30,62,7.3,4.7],[47,52,9.5,3.1],[66,47,8.1,4.4],[82,88,10.3,3.5],[96,31,7.7,4.6]];
  flies.forEach(([x,y,d,p],i)=>{const dot=document.createElement('i');dot.className='forest-firefly';dot.setAttribute('aria-hidden','true');dot.style.left=x+'%';dot.style.top=y+'%';dot.style.setProperty('--fly-duration',d+'s');dot.style.setProperty('--fly-pulse',p+'s');dot.style.animationDelay=(-i*.47)+'s, '+(-i*.31)+'s';art.append(dot)});
 };
 picker.addEventListener('change',sync);new MutationObserver(sync).observe(body,{attributes:true,attributeFilter:['data-theme']});sync();window.addEventListener('pageshow',sync);
})();