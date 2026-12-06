/* Original bounded shader renderer for confirmed personal PREVIEW release only.
 * No external textures, arbitrary code evaluation, audio, DOM replacement or
 * production execution. All shader source loaded from same-origin audited JSON.
 */
(()=>{'use strict';
 if(window.PORTFOLIO_PREVIEW_MODE===true||!['sudipdas.is-a.dev','sudip-das-frontend.pages.dev'].includes(location.hostname))return;
 const KNOWN=new Set(["orbit-rings","paper-light","terminal-rain","aurora-curtain","neon-lanes","cosmic-dust","obsidian-glass"]);
 const ASSETS='/webstudio/v4-stage-shaders.json';
 let catalog=null,canvas=null,gl=null,program=null,frame=0,current='none',previous=0,epoch=0;
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 function stop(){
  epoch++;
  if(frame){cancelAnimationFrame(frame);frame=0}
  if(gl&&program){try{gl.deleteProgram(program)}catch{}}
  program=null;gl=null;
  if(canvas){canvas.remove();canvas=null}
  current='none';
 }
 function shader(type,source){
  const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){gl.deleteShader(sh);throw Error('Shader compile rejected')}
  return sh;
 }
 async function apply(id,motion='system'){
  if(id==='none'||motion==='off'){stop();return false}
  if(!KNOWN.has(id))return false;
  if(current===id&&canvas?.isConnected)return true;
  stop();
  const token=epoch;
  try{
   if(!catalog){
    const r=await fetch(ASSETS,{cache:'force-cache',credentials:'same-origin'});
    if(!r.ok||(r.headers.get('content-type')||'').indexOf('json')<0)throw Error('Shader catalog unavailable');
    const manifest=await r.json();
    if(manifest?.schema!=='webstudio-compiled-preview-shaders/1'||!Array.isArray(manifest.shaders)||
       manifest.shaders.length!==KNOWN.size||manifest.shaders.some(x=>!KNOWN.has(x.id)||typeof x.vertex!=='string'||
       typeof x.fragment!=='string'||x.vertex.length>5000||x.fragment.length>6000))
      throw Error('Unsafe shader registry');
    catalog=manifest.shaders;
   }
   if(token!==epoch)return false;
   const candidate=catalog.find(x=>x.id===id),hero=document.querySelector('main#top>.hero');
   if(!candidate||!hero)return false;
   canvas=document.createElement('canvas');canvas.id='ws-stage-shader-canvas';
   canvas.width=640;canvas.height=360;canvas.setAttribute('aria-hidden','true');
   canvas.setAttribute('role','presentation');hero.append(canvas);
   gl=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'low-power'});
   if(!gl){stop();return false}
   const vert=shader(gl.VERTEX_SHADER,candidate.vertex),frag=shader(gl.FRAGMENT_SHADER,candidate.fragment);
   program=gl.createProgram();gl.attachShader(program,vert);gl.attachShader(program,frag);
   gl.linkProgram(program);gl.deleteShader(vert);gl.deleteShader(frag);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Shader link rejected');
   gl.useProgram(program);gl.viewport(0,0,640,360);
   const res=gl.getUniformLocation(program,'u_resolution'),time=gl.getUniformLocation(program,'u_time');
   gl.uniform2f(res,640,360);
   current=id;previous=0;const start=performance.now();
   const draw=now=>{
    if(current!==id||!canvas?.isConnected)return;
    if(document.hidden){frame=requestAnimationFrame(draw);return}
    if(!previous||now-previous>=50){previous=now;
     gl.uniform1f(time,reduced?.matches?0:(now-start)/1000);
     gl.drawArrays(gl.TRIANGLES,0,3);
     if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR){stop();return}
    }
    if(reduced?.matches){frame=0;return}
    frame=requestAnimationFrame(draw);
   };
   frame=requestAnimationFrame(draw);
   return true;
  }catch{stop();return false}
 }
 window.WebStudioShaderStage=Object.freeze({apply,stop,getStatus:()=>({active:current,ready:!!program})});
})();
