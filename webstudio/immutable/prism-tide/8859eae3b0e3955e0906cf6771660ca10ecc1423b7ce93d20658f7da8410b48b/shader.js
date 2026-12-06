/* Original portfolio-independent optional WebGL2 shader preset renderer.
 * Same-origin reviewed shaders only, 640×360 maximum, capped 15fps.
 */
(()=>{'use strict';
 const scriptURL=document.currentScript?.src||location.href;
 const body=document.body;
 if(!body||!body.classList.contains('ws-portable'))return;
 const allowed=['orbit-rings','paper-light','terminal-rain','aurora-curtain',
  'neon-lanes','cosmic-dust','obsidian-glass'];
 const id=body.dataset.wsReleaseShader||'none';
 const motion=body.dataset.wsReleaseMotion||'system';
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
 if(!allowed.includes(id)||motion==='off')return;
 let canvas=null,gl=null,program=null,raf=0,closed=false;
 function stop(){
  closed=true;
  if(raf)cancelAnimationFrame(raf);
  if(gl&&program)try{gl.deleteProgram(program)}catch{}
  canvas?.remove();
 }
 function compile(type,code){
  const sh=gl.createShader(type);gl.shaderSource(sh,code);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){gl.deleteShader(sh);throw Error('Shader unavailable')}
  return sh;
 }
 async function start(){
  const r=await fetch(new URL('./v4-stage-shaders.json',scriptURL),{credentials:'same-origin',cache:'force-cache'});
  if(!r.ok||!(r.headers.get('content-type')||'').includes('json'))return;
  const json=await r.json();
  if(json?.schema!=='webstudio-compiled-preview-shaders/1'||!Array.isArray(json.shaders)||
    json.shaders.length!==7||json.shaders.some(x=>!allowed.includes(x.id)))return;
  const chosen=json.shaders.find(x=>x.id===id),hero=document.querySelector('.ws-hero');
  if(!chosen||!hero||chosen.vertex.length>5000||chosen.fragment.length>6000||closed)return;
  canvas=document.createElement('canvas');canvas.id='ws-release-shader';canvas.width=640;canvas.height=360;
  canvas.setAttribute('aria-hidden','true');hero.append(canvas);
  gl=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'low-power'});
  if(!gl){stop();return}
  const v=compile(gl.VERTEX_SHADER,chosen.vertex),f=compile(gl.FRAGMENT_SHADER,chosen.fragment);
  program=gl.createProgram();gl.attachShader(program,v);gl.attachShader(program,f);
  gl.linkProgram(program);gl.deleteShader(v);gl.deleteShader(f);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Shader link unavailable');
  gl.useProgram(program);gl.viewport(0,0,640,360);
  gl.uniform2f(gl.getUniformLocation(program,'u_resolution'),640,360);
  const at=gl.getUniformLocation(program,'u_time'),started=performance.now();let last=0;
  function draw(now){
   if(closed||!canvas?.isConnected)return;
   if(!document.hidden&&(!last||now-last>65)){
    last=now;gl.uniform1f(at,reduced?0:(now-started)/1000);
    gl.drawArrays(gl.TRIANGLES,0,3);
    if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR){stop();return}
   }
   if(!reduced)raf=requestAnimationFrame(draw);
  }
  raf=requestAnimationFrame(draw);
 }
 start().catch(stop);
 window.addEventListener('pagehide',stop,{once:true});
})();
