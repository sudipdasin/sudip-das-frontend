/* Living Woodland Edition — original SVG wildlife, vines, forest floor and fireflies. */
(()=>{'use strict';
const body=document.body,select=document.getElementById('theme-select'),heroArt=document.querySelector('main>.hero .hero-art');
if(!body||!select||!heroArt)return;
const ns='http://www.w3.org/2000/svg';
const el=(tag,attrs)=>{const n=document.createElementNS(ns,tag);Object.entries(attrs||{}).forEach(([k,v])=>n.setAttribute(k,String(v)));return n};
const path=(parent,d,cls)=>parent.append(el('path',{d:d,class:cls}));
function build(){
 if(heroArt.querySelector('.living-woodland-scene'))return;
 const s=el('svg',{class:'living-woodland-scene',viewBox:'0 0 1000 700',preserveAspectRatio:'xMidYMid meet','aria-hidden':'true'}),defs=el('defs');
 const glow=el('radialGradient',{id:'lw-moon-glow'});[['0%','#f5f2d8','.45'],['35%','#e3efbd','.16'],['100%','#d9efb2','0']].forEach(a=>glow.append(el('stop',{offset:a[0],'stop-color':a[1],'stop-opacity':a[2]})));defs.append(glow);
 const fog=el('linearGradient',{id:'lw-fog-gradient',x1:'0',y1:'0',x2:'1',y2:'0'});[['0%','0'],['50%','.22'],['100%','0']].forEach(a=>fog.append(el('stop',{offset:a[0],'stop-color':'#d9efb2','stop-opacity':a[1]})));defs.append(fog);
 const blur=el('filter',{id:'lw-blur'});blur.append(el('feGaussianBlur',{stdDeviation:12}));defs.append(blur);s.append(defs);
 s.append(el('circle',{cx:735,cy:128,r:112,class:'lw-halo'}),el('circle',{cx:735,cy:128,r:55,fill:'url(#lw-moon-glow)'}),el('circle',{cx:735,cy:128,r:34,class:'lw-moon'}));
 path(s,'M0 350Q120 205 250 340T500 320T760 330T1000 315V700H0Z','lw-ridge back');
 path(s,'M0 425Q130 300 250 420T500 405T760 420T1000 390V700H0Z','lw-ridge');
 [['M680 180L698 180L865 620L800 620Z'],['M735 180L753 180L995 600L930 600Z'],['M760 180L778 180L625 590L560 590Z']].forEach(a=>path(s,a[0],'lw-ray'));
 [[-30,1.15],[1030,-1.15]].forEach(a=>{const g=el('g',{transform:'translate('+a[0]+' 0) scale('+a[1]+' 1)'});path(g,'M-80 720Q-40 510 -62 300Q-72 115 -20 -30L100 -30Q58 160 72 300Q75 520 125 720Z','lw-trunk');for(let i=0;i<10;i++)path(g,'M'+(-45+i*16)+' 690Q'+(-80+i*13)+' 440 '+(-28+i*13)+' 170Q'+(-12+i*10)+' 60 '+(-5+i*11)+' 0','lw-bark');path(g,'M20 270Q130 185 220 90M12 215Q-65 130 -135 80M38 355Q155 310 250 245','lw-branch');path(g,'M20 270Q130 185 220 90M12 215Q-65 130 -135 80','lw-branch-light');for(let i=0;i<34;i++){const x=-120+(i*43%390),y=20+(i*31%175);g.append(el('ellipse',{cx:x,cy:y,rx:35-(i%4)*3,ry:15,transform:'rotate('+(i%2?28:-25)+' '+x+' '+y+')',class:i%5===0?'lw-leaf-light':'lw-leaf'}))}s.append(g)});
 path(s,'M25 102Q220 35 410 95T790 78T980 100','lw-branch');path(s,'M25 96Q220 29 410 89T790 72T980 94','lw-branch-light');
 for(let i=0;i<6;i++){const x=145+i*142;path(s,'M'+x+' 76C'+(x-28)+' 130 '+(x+24)+' 155 '+x+' 218','lw-vine');s.append(el('path',{d:'M'+x+' 157q-30 -23 -35 -3q17 18 35 3m0 18q29 -23 35 -3q-17 18 -35 3',class:'lw-leaf'}))}
 const owl=el('g',{class:'lw-owl',transform:'translate(845 285)'});owl.append(el('ellipse',{cx:0,cy:14,rx:28,ry:34,fill:'#7e8750',stroke:'#c4d79b','stroke-width':2}),el('path',{d:'M-23 -8L-31 -34L-8 -20L8 -20L31 -34L23 -8Z',fill:'#8c945b',stroke:'#d0dfa7','stroke-width':2}),el('circle',{cx:-11,cy:1,r:9,class:'lw-owl-eye'}),el('circle',{cx:11,cy:1,r:9,class:'lw-owl-eye'}),el('circle',{cx:-11,cy:1,r:3.5,class:'lw-owl-pupil'}),el('circle',{cx:11,cy:1,r:3.5,class:'lw-owl-pupil'}),el('ellipse',{cx:-11,cy:1,rx:9,ry:9,class:'lw-owl-blink'}),el('ellipse',{cx:11,cy:1,rx:9,ry:9,class:'lw-owl-blink'}),el('path',{d:'M-4 13L0 20L4 13Z',fill:'#e3ad65'}));s.append(owl);
 const fox=el('g',{class:'lw-fox',transform:'translate(285 555)'});fox.append(el('ellipse',{cx:0,cy:0,rx:34,ry:22,fill:'#b96e42'}),el('circle',{cx:25,cy:-17,r:19,fill:'#c47b49'}),el('path',{d:'M12 -29L14 -53L31 -35L38 -28Z',fill:'#a95d39'}),el('path',{d:'M31 -28L48 -43L46 -20Z',fill:'#a95d39'}),el('ellipse',{cx:36,cy:-12,rx:9,ry:7,fill:'#f2dfc0'}),el('circle',{cx:30,cy:-20,r:2.5,fill:'#172116'}),el('path',{d:'M-30 2Q-65 -8 -55 -42Q-42 -64 -27 -35Q-22 -12 -8 -8',fill:'none',stroke:'#c47b49','stroke-width':12,'stroke-linecap':'round'}),el('path',{d:'M-55 -42Q-45 -57 -34 -39',fill:'none',stroke:'#f2dfc0','stroke-width':7,'stroke-linecap':'round'}));s.append(fox);
 const deer=el('g',{class:'lw-deer',transform:'translate(665 450) scale(.72)'});deer.append(el('path',{d:'M-32 5Q-35 -25 -8 -27Q22 -32 31 -6L26 20H-26Z',fill:'#203c29'}),el('path',{d:'M18 -22L26 -48L38 -55M26 -43L19 -59M26 -43L39 -39',fill:'none',stroke:'#b4c58a','stroke-width':4,'stroke-linecap':'round'}),el('path',{d:'M-20 12L-23 55M18 12L23 55',fill:'none',stroke:'#203c29','stroke-width':7,'stroke-linecap':'round'}));s.append(deer);
 for(let i=0;i<5;i++){const b=el('g',{class:'lw-bird',transform:'translate('+(330+i*75)+' '+(125+(i%3)*27)+') scale('+(0.55+i%2*.2)+')'});path(b,'M-18 0Q-8 -14 0 -2Q8 -14 18 0','lw-bird');s.append(b)}
 path(s,'M0 575Q150 535 300 570T620 560T1000 555V700H0Z','lw-floor');path(s,'M-10 640Q100 580 210 660T420 655M1010 625Q900 580 800 655T600 650','lw-root');
 for(let side=0;side<2;side++)for(let i=0;i<8;i++){const x=side?960-i*20:35+i*18,y=620-i*5;path(s,'M'+x+' 700Q'+(x+(side?-40:40))+' '+(y-70)+' '+(x+(side?-75:75))+' '+(y-112),'lw-fern');for(let j=1;j<5;j++)path(s,'M'+(x+(side?-j*13:j*13))+' '+(y-j*17)+'q'+(side?-18:18)+' -15 '+(side?-25:25)+' 0','lw-fern')}
 [[90,618],[135,648],[900,628],[948,650]].forEach(a=>{const x=a[0],y=a[1];s.append(el('path',{d:'M'+(x-10)+' '+(y+18)+'Q'+(x-11)+' '+(y-6)+' '+x+' '+(y-13)+'Q'+(x+11)+' '+(y-6)+' '+(x+10)+' '+(y+18)+'Z',fill:'#ead8b7'}),el('path',{d:'M'+(x-22)+' '+y+'Q'+(x-18)+' '+(y-22)+' '+x+' '+(y-23)+'Q'+(x+18)+' '+(y-22)+' '+(x+22)+' '+y+'Q'+x+' '+(y+8)+' '+(x-22)+' '+y+'Z',class:'lw-mushroom'}))});
 for(let i=0;i<4;i++)s.append(el('ellipse',{cx:250+i*230,cy:500+(i%2)*32,rx:200,ry:22,fill:'url(#lw-fog-gradient)',filter:'url(#lw-blur)',class:'lw-fog'}));
 for(let i=0;i<28;i++)s.append(el('circle',{cx:80+(i*137%840),cy:170+(i*71%390),r:i%5===0?2.3:1.3,class:'lw-firefly',style:'animation-delay:'+(-i*.41)+'s'}));
 for(let i=0;i<20;i++)s.append(el('circle',{cx:50+(i*89%900),cy:35+(i*47%250),r:i%4===0?1.7:1,class:'lw-star'}));
 heroArt.prepend(s);
 const labels=[['01','About','about'],['02','Projects','projects'],['03','Experience','experience'],['04','Strengths','capabilities'],['05','Connect','contact'],['06','Home','top']];
 labels.forEach((a,i)=>{const link=document.createElement('a');link.className='living-leaf-nav';link.dataset.leaf=String(i+1);link.href='#'+a[2];link.innerHTML='<small>'+a[0]+' · EXPLORE</small><strong>'+a[1]+'</strong>';heroArt.append(link)});
}
function sync(){if(body.dataset.theme==='living-woodland'&&select.value==='living-woodland')build();else heroArt.querySelectorAll('.living-woodland-scene,.living-leaf-nav').forEach(n=>n.remove())}
select.addEventListener('change',()=>requestAnimationFrame(sync));new MutationObserver(sync).observe(body,{attributes:true,attributeFilter:['data-theme']});window.addEventListener('pageshow',sync);sync();
})();