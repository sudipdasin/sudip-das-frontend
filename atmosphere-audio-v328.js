/* Atmosphere Audio v3.75 — one integrated, opt-in theme soundscape.
 * The single Atmosphere audio switch controls both ambient tones and interface cues.
 * No external tracks, copyrighted melodies, microphones, recording or network.
 */
(()=>{'use strict';
 if((window.PORTFOLIO_PREVIEW_MODE!==true&&window.PORTFOLIO_VISITOR_FEATURES!==true)||window.__wsAtmosphereAudio328)return;
 const host=document.querySelector('#ws-atmosphere-control .ws-atmo-menu');if(!host)return;
 const THEMES=Object.freeze({
  orbit:{base:196,intervals:[0,7,12,19,14],type:'sine'},editorial:{base:220,intervals:[0,4,7,12,7],type:'triangle'},
  terminal:{base:164.81,intervals:[0,12,7,19,5],type:'square'},'aurora-peak':{base:174.61,intervals:[0,5,9,12,7],type:'sine'},
  'neon-studio':{base:246.94,intervals:[0,7,14,12,5],type:'triangle'},'design-2':{base:130.81,intervals:[0,3,10,15,12],type:'sine'},
  bento:{base:196,intervals:[0,2,7,9,14],type:'triangle'},'enchanted-forest':{base:164.81,intervals:[0,5,7,12,19,24],type:'sine'}
 });
 const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 const root=make('fieldset','ws-atmo-audio');root.id='ws-atmosphere-audio';
 const title=make('legend','ws-atmo-audio-title','Atmosphere soundscape');
 const noteText=make('p','ws-atmo-audio-info','One switch enables this theme’s ambient soundscape and subtle interaction tones. Silent until enabled.');
 const label=make('label','ws-atmo-audio-toggle'),atmosphere=make('input');
 atmosphere.type='checkbox';atmosphere.id='ws-atmo-audio-enabled';label.append(atmosphere,make('span','','Atmosphere audio'));
 const volumeLabel=make('label','ws-atmo-audio-volume'),volumeText=make('span','','Volume'),volume=make('input');
 volume.type='range';volume.min='0';volume.max='100';volume.step='5';volume.value='30';volume.id='ws-audio-volume';
 volume.setAttribute('aria-label','Volume');volumeLabel.append(volumeText,volume);
 const status=make('p','ws-atmo-audio-status','Atmosphere audio off');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 root.append(title,noteText,label,volumeLabel,status);host.append(root);
 let ctx=null,master=null,step=0,timer=0,cricketTimer=0,sessionConsent=false,lastFx=0;
 const creator=window.AudioContext||window.webkitAudioContext,body=document.body;
 const state=()=>window.__wsAtmosphere328?.getStatus?.()||{};
 const allowed=()=>{const s=state();return s.mode!=='off'&&s.effective!=='off'&&body.dataset.atmosphereMode!=='off'&&body.dataset.atmosphereTier!=='off'};
 const audible=()=>Boolean(atmosphere.checked&&allowed());
 function theme(){return THEMES[body.dataset.theme]||THEMES['neon-studio']}
 function message(s){status.textContent=s}
 function gain(){if(ctx&&master)master.gain.setTargetAtTime(audible()?(+volume.value/100)*.17:0,ctx.currentTime,.05)}
 async function ready(){if(!creator)throw Error('Audio unavailable');if(!ctx){ctx=new creator();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)}if(ctx.state==='suspended')await ctx.resume();sessionConsent=true;gain()}
 function note(freq,duration=.22,brightness=.5,kind='sine'){
  if(!ctx||ctx.state!=='running'||!master||!audible())return false;
  const now=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type=kind;o.frequency.setValueAtTime(Math.max(85,Math.min(1800,freq)),now);
  g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(Math.max(.0002,Math.min(.6,brightness)),now+.025);
  g.gain.exponentialRampToValueAtTime(.0001,now+duration);o.connect(g);g.connect(master);o.start(now);o.stop(now+duration+.035);
  o.onended=()=>{try{o.disconnect();g.disconnect()}catch{}};return true;
 }
 function clear(){if(timer){clearTimeout(timer);timer=0}clearCrickets()}
 function cricketChirp(){
  if(!ctx||ctx.state!=='running'||!master||!audible()||body.dataset.theme!=='enchanted-forest')return;
  const start=ctx.currentTime,carrier=ctx.createOscillator(),amp=ctx.createGain(),tone=ctx.createBiquadFilter();
  carrier.type='sine';carrier.frequency.setValueAtTime(4300,start);carrier.frequency.exponentialRampToValueAtTime(4850,start+.13);
  tone.type='highpass';tone.frequency.value=2600;tone.Q.value=.7;
  amp.gain.setValueAtTime(.0001,start);
  for(let burst=0;burst<5;burst++){const t=start+burst*.105;amp.gain.setValueAtTime(.0001,t);amp.gain.linearRampToValueAtTime(.035,t+.012);amp.gain.setValueAtTime(.0001,t+.072)}
  carrier.connect(tone);tone.connect(amp);amp.connect(master);carrier.start(start);carrier.stop(start+.52);
  carrier.onended=()=>{try{carrier.disconnect();tone.disconnect();amp.disconnect()}catch{}};
 }
 function clearCrickets(){if(cricketTimer){clearTimeout(cricketTimer);cricketTimer=0}}
 function scheduleCrickets(){
  clearCrickets();
  if(!audible()||!sessionConsent||!ctx||ctx.state!=='running'||body.dataset.theme!=='enchanted-forest'||document.visibilityState==='hidden')return;
  cricketChirp();cricketTimer=setTimeout(scheduleCrickets,5200+Math.random()*4800);
 }
 function tick(){
  clear();if(!audible()||document.visibilityState==='hidden'||!sessionConsent||!ctx||ctx.state!=='running')return;
  const t=theme(),n=t.intervals[step%t.intervals.length],octave=step%8>=5?.5:1,f=t.base*Math.pow(2,n/12)*octave;
  note(f,2.8,t.type==='square'?.11:.22,t.type);if(step%4===0&&t.type!=='square')note(f*.5,3.3,.10,'sine');
  step=(step+1)%80;timer=setTimeout(tick,t.type==='square'?1700:3000);
 }
 async function toggle(){
  try{if(!atmosphere.checked){clear();step=0;message('Atmosphere audio off');gain();return}
   await ready();if(!allowed()){gain();message('Paused while Atmosphere is off');return}
   note(theme().base*2,.11,.12,'sine');tick();scheduleCrickets();message('Theme atmosphere active')
  }catch{atmosphere.checked=false;clear();message('Audio unavailable in this browser');gain()}
 }
 function sync(){if(!atmosphere.checked||!sessionConsent||!ctx||!master)return;if(!allowed()){clear();gain();message('Paused while Atmosphere is off');return}ctx.resume().then(()=>{gain();tick();scheduleCrickets()}).catch(()=>{})}
 atmosphere.addEventListener('change',toggle);volume.addEventListener('input',gain);
 document.addEventListener('click',event=>{
  if(!audible()||!sessionConsent||root.contains(event.target)||document.visibilityState==='hidden'||Date.now()-lastFx<90)return;
  const target=event.target?.closest?.('button:not([disabled]),a[href],[role="tab"],summary');if(!target)return;
  lastFx=Date.now();const t=theme();note(t.base*Math.pow(2,7/12),.09,t.type==='square'?.08:.12,t.type)
 },{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){clear();ctx?.suspend?.().catch(()=>{})}else if(audible()&&sessionConsent)ctx?.resume?.().then(()=>{gain();tick();scheduleCrickets()}).catch(()=>{})});
 document.getElementById('theme-select')?.addEventListener('change',()=>{step=0;if(atmosphere.checked&&sessionConsent){if(audible()){tick();scheduleCrickets()}else sync()}});
 const observer=window.MutationObserver?new window.MutationObserver(sync):null;
 observer?.observe(body,{attributes:true,attributeFilter:['data-theme','data-atmosphere-mode','data-atmosphere-tier']});
 window.addEventListener('pagehide',()=>{observer?.disconnect();clear();ctx?.suspend?.().catch(()=>{})},{once:true});
 window.__wsAtmosphereAudio328=Object.freeze({getStatus:()=>Object.freeze({enabled:atmosphere.checked,effects:atmosphere.checked,music:atmosphere.checked,volume:+volume.value,theme:body.dataset.theme,initialized:!!ctx,consented:sessionConsent,atmosphereMode:state().mode||'auto'}),
  stop:()=>{atmosphere.checked=false;clear();step=0;message('Atmosphere audio off');gain()}});
})();