/* WebStudio native preview: render only owner-staged visual presets on the
 * visitor-selected staged theme. No writes, remote scripts or live execution.
 * WebGL2 preset source is the existing same-origin reviewed shader catalog.
 */
(()=>{'use strict';
 const body=document.body;
 if(!body||!body.classList.contains('ws-parity')||
    body.dataset.wsPreviewOnly!=='true'||
    location.hostname!=='sudip-das-frontend.pages.dev'||
    window.PORTFOLIO_PREVIEW_MODE!==true)return;
 const pinnedObsidianFragment="#version 300 es\nprecision highp float;uniform vec2 u_resolution;uniform float u_time;out vec4 fragColor;void main(){vec2 p=(gl_FragCoord.xy-.5*u_resolution)/u_resolution.y;float t=u_time;vec2 q=abs(fract(p*vec2(3.,2.)+.5)-.5);float f=exp(-38.*abs(max(q.x,q.y)-.40))*.65+.3*exp(-9.*length(p-vec2(-.3,.2)));vec3 c=vec3(.025,.045,.08)+vec3(.93,.71,.34)*clamp(f,0.,1.);fragColor=vec4(c,1.);}";
 const theme=body.dataset.wsPreviewAvailableTheme;
 const effect=body.dataset.wsPreviewEffect;
 const shaderId=body.dataset.wsPreviewShader;
 const motion=body.dataset.wsPreviewMotion;
 const picker=document.getElementById('theme-select');
 const allowedEffects=['none','glow','gradient'];
 const allowedShaders=['orbit-rings','paper-light','terminal-rain','aurora-curtain',
   'neon-lanes','cosmic-dust','obsidian-glass','none'];
 if(!/^[a-z][a-z0-9-]{1,49}$/.test(theme||'')||
    !allowedEffects.includes(effect)||!allowedShaders.includes(shaderId)||
    !['system','on','off'].includes(motion)||!picker)return;
 let canvas=null,gl=null,program=null,raf=0,sequence=0;
 const active=()=>body.dataset.theme===theme&&picker.value===theme;
 const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
 function stop(){
  sequence++;
  if(raf)cancelAnimationFrame(raf);
  raf=0;
  if(gl&&program)try{gl.deleteProgram(program)}catch{}
  canvas?.remove();canvas=null;gl=null;program=null;
  delete body.dataset.wsPreviewShaderBackend;
 }
 // Obsidian Glass is static GLSL (u_time is unused). When WebGL2 cannot be
 // created, render precisely its reviewed fragment maths into Canvas2D once.
 // This is not a WebGL certification and is labelled separately for inspection.
 function renderObsidianFallback(ticket,preset){
  if(ticket!==sequence||!active()||preset?.id!=='obsidian-glass'||
     preset.fragment!==pinnedObsidianFragment)return false;
  const hero=document.querySelector('.hero');
  if(!hero)return false;
  const next=document.createElement('canvas');
  next.id='ws-native-preview-shader';next.width=640;next.height=360;
  next.setAttribute('aria-hidden','true');
  const ctx=next.getContext('2d',{alpha:true});
  if(!ctx)return false;
  const w=640,h=360,frame=ctx.createImageData(w,h),pixels=frame.data;
  for(let row=0;row<h;row++){
   // GLSL gl_FragCoord originates at the bottom-left, Canvas2D at top-left.
   const py=(h-row-.5-h*.5)/h;
   for(let col=0;col<w;col++){
    const px=(col+.5-w*.5)/h;
    const fract=x=>x-Math.floor(x);
    const qx=Math.abs(fract(px*3+.5)-.5);
    const qy=Math.abs(fract(py*2+.5)-.5);
    const glow=Math.exp(-38*Math.abs(Math.max(qx,qy)-.40))*.65+
       .3*Math.exp(-9*Math.hypot(px+.3,py-.2));
    const f=Math.max(0,Math.min(1,glow));
    const i=(row*w+col)*4;
    pixels[i]=Math.round(255*(.025+.93*f));
    pixels[i+1]=Math.round(255*(.045+.71*f));
    pixels[i+2]=Math.round(255*(.08+.34*f));
    pixels[i+3]=255;
   }
  }
  ctx.putImageData(frame,0,0);
  if(ticket!==sequence||!active())return false;
  if(gl&&program)try{gl.deleteProgram(program)}catch{}
  canvas?.remove();canvas=next;gl=null;program=null;
  hero.insertBefore(canvas,hero.firstChild);
  body.dataset.wsPreviewShaderBackend='canvas2d-static';
  body.dataset.wsPreviewShaderStatus='rendered-fallback';
  return true;
 }
 function compile(type,source){
  const shader=gl.createShader(type);
  if(!shader)throw Error('WebGL2 shader creation unavailable');
  gl.shaderSource(shader,source);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){
   gl.deleteShader(shader);throw Error('WebGL2 shader compilation failed');
  }
  return shader;
 }
 async function start(ticket){
  const response=await fetch('/webstudio/v4-stage-shaders.json',
   {credentials:'same-origin',cache:'force-cache',redirect:'error'});
  if(!response.ok||!(response.headers.get('content-type')||'').includes('json'))
   throw Error('Reviewed shader catalog unavailable');
  const catalog=await response.json();
  if(catalog?.schema!=='webstudio-compiled-preview-shaders/1'||
     !Array.isArray(catalog.shaders)||catalog.shaders.length!==7||
     new Set(catalog.shaders.map(x=>x.id)).size!==7||
     catalog.shaders.some(x=>!allowedShaders.slice(0,-1).includes(x.id)||
      typeof x.vertex!=='string'||typeof x.fragment!=='string'||
      x.vertex.length>5000||x.fragment.length>6000))
   throw Error('Shader catalog validation failed');
  if(ticket!==sequence||!active())return;
  const preset=catalog.shaders.find(x=>x.id===shaderId);
  const hero=document.querySelector('.hero');
  if(!preset||!hero)return;
  canvas=document.createElement('canvas');
  canvas.id='ws-native-preview-shader';canvas.width=640;canvas.height=360;
  canvas.setAttribute('aria-hidden','true');
  hero.insertBefore(canvas,hero.firstChild);
  gl=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'low-power'});
  if(!gl){
   if(renderObsidianFallback(ticket,preset))return;
   throw Error('WebGL2 unsupported');
  }
  const vertex=compile(gl.VERTEX_SHADER,preset.vertex);
  const fragment=compile(gl.FRAGMENT_SHADER,preset.fragment);
  program=gl.createProgram();
  if(!program)throw Error('WebGL2 program unavailable');
  gl.attachShader(program,vertex);gl.attachShader(program,fragment);
  gl.linkProgram(program);gl.deleteShader(vertex);gl.deleteShader(fragment);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))
   throw Error('WebGL2 program link failed');
  gl.useProgram(program);gl.viewport(0,0,640,360);
  body.dataset.wsPreviewShaderBackend='webgl2';
  gl.uniform2f(gl.getUniformLocation(program,'u_resolution'),640,360);
  const time=gl.getUniformLocation(program,'u_time');
  const animate=motion!=='off'&&!reduced();
  const began=performance.now();let previous=0;
  function draw(now){
   if(ticket!==sequence||!canvas?.isConnected||!active())return;
   if(!document.hidden&&(!previous||now-previous>=66)){
    previous=now;
    gl.uniform1f(time,animate?(now-began)/1000:0);
    gl.drawArrays(gl.TRIANGLES,0,3);
    if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR){
     body.dataset.wsPreviewShaderStatus='unavailable';stop();return;
    }
    body.dataset.wsPreviewShaderStatus='rendered';
   }
   if(animate)raf=requestAnimationFrame(draw);
  }
  raf=requestAnimationFrame(draw);
 }
 function sync(){
  stop();
  const showing=active();
  body.dataset.wsPreviewActive=String(showing);
  body.dataset.wsPreviewShaderStatus=showing?
   (shaderId==='none'?'not-selected':'loading'):'inactive';
  if(!showing||shaderId==='none')return;
  const ticket=sequence;
  start(ticket).catch(()=>{
   if(ticket!==sequence)return;
   body.dataset.wsPreviewShaderStatus='unavailable';
   stop();
  });
 }
 // The existing theme engine updates body.dataset.theme in its own change
 // listener. Check AFTER all synchronous listeners, independent of order.
 picker.addEventListener('change',()=>queueMicrotask(sync));
 window.addEventListener('pagehide',stop,{once:true});
 window.WebStudioNativePreviewEffects=Object.freeze({
  schema:'webstudio-native-preview-effects/1',
  theme,effect,shaderId,motion,active:()=>body.dataset.wsPreviewActive==='true'
 });
 sync();
})();
