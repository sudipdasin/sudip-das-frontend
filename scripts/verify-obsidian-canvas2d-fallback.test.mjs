import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

const originalScript=await readFile(new URL('../personal-native-preview-effects-v1.js',import.meta.url),'utf8');
const catalog=JSON.parse(await readFile(new URL('../webstudio/v4-stage-shaders.json',import.meta.url),'utf8'));
const tick=()=>new Promise(resolve=>setImmediate(resolve));
function fixture({shader='obsidian-glass',catalogOverride=catalog,host='sudip-das-frontend.pages.dev'}={}){
 const handlers={},children=[],draws=[];
 const body={classList:{contains:name=>name==='ws-parity'},
  dataset:{wsPreviewOnly:'true',wsPreviewAvailableTheme:'velvet-singularity',
   wsPreviewEffect:'glow',wsPreviewShader:shader,wsPreviewMotion:'system',
   theme:'neon-studio'}};
 const picker={value:'neon-studio',addEventListener:(name,fn)=>{handlers[name]=fn}};
 const hero={firstChild:null,insertBefore(node){node.isConnected=true;children.push(node)}};
 const document={body,hidden:false,getElementById:id=>id==='theme-select'?picker:null,
  querySelector:name=>name==='.hero'?hero:null,
  createElement:tag=>{
   assert.equal(tag,'canvas');
   const node={tag,width:0,height:0,id:'',isConnected:false,
    setAttribute(){},remove(){this.isConnected=false},
    getContext:kind=>{
     if(kind==='webgl2')return null;
     if(kind==='2d')return {createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
      putImageData:frame=>draws.push(frame)};
     return null;
    }};
   return node;
  }};
 const window={PORTFOLIO_PREVIEW_MODE:true,addEventListener(){},matchMedia:()=>({matches:true})};
 const fetch=async()=>({ok:true,headers:{get:()=> 'application/json'},json:async()=>catalogOverride});
 const context={document,window,location:{hostname:host},fetch,
  performance:{now:()=>1},queueMicrotask,requestAnimationFrame:()=>1,cancelAnimationFrame(){}};
 runInNewContext(originalScript,context);
 const select=async()=>{
  picker.value='velvet-singularity';body.dataset.theme='velvet-singularity';
  handlers.change();await tick();await tick();
 };
 const leave=async()=>{
  picker.value='orbit';body.dataset.theme='orbit';handlers.change();await tick();
 };
 return {body,picker,window,children,draws,select,leave};
}
test('real Obsidian preview fallback renders original 640×360 shader mathematics in Canvas2D',async()=>{
 const page=fixture();
 await page.select();
 assert.equal(page.body.dataset.wsPreviewActive,'true');
 assert.equal(page.body.dataset.wsPreviewShaderBackend,'canvas2d-static');
 assert.equal(page.body.dataset.wsPreviewShaderStatus,'rendered-fallback');
 assert.equal(page.draws.length,1,'render a static shader only once');
 const frame=page.draws[0];
 assert.equal(frame.width,640);assert.equal(frame.height,360);
 const pixel=(x,y)=>[...frame.data.slice((y*640+x)*4,(y*640+x)*4+4)];
 assert.deepEqual(pixel(0,0),[21,23,26,255]);
 assert.deepEqual(pixel(320,180),[9,14,21,255]);
 assert.deepEqual(pixel(200,110),[150,121,73,255]);
 assert.deepEqual(pixel(35,46),[58,51,39,255]);
 assert.ok(page.children.at(-1).isConnected);
 await page.leave();
 assert.equal(page.body.dataset.wsPreviewActive,'false');
 assert.equal(page.body.dataset.wsPreviewShaderStatus,'inactive');
 assert.equal(page.body.dataset.wsPreviewShaderBackend,undefined);
 assert.equal(page.children.at(-1).isConnected,false);
});
test('fallback fails closed for wrong reviewed fragment, without issuing another request',async()=>{
 const corrupted={...catalog,shaders:catalog.shaders.map(p=>p.id==='obsidian-glass'?
  {...p,fragment:p.fragment.replace('vec3(.93,.71,.34)','vec3(1.,1.,1.)')}:p)};
 const page=fixture({catalogOverride:corrupted});
 await page.select();
 assert.equal(page.body.dataset.wsPreviewShaderStatus,'unavailable');
 assert.equal(page.draws.length,0);
 assert.equal(page.body.dataset.wsPreviewShaderBackend,undefined);
});
test('non-Obsidian WebGL unsupported never gets a fabricated Canvas2D rendering',async()=>{
 const page=fixture({shader:'cosmic-dust'});
 await page.select();
 assert.equal(page.body.dataset.wsPreviewShaderStatus,'unavailable');
 assert.equal(page.draws.length,0);
});
test('LIVE hostname cannot initialize even Canvas2D fallback',async()=>{
 const page=fixture({host:'sudipdas.is-a.dev'});
 await page.select().catch(()=>{});
 assert.equal(page.window.WebStudioNativePreviewEffects,undefined);
 assert.equal(page.draws.length,0);
});
