import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext,Script} from 'node:vm';

const source=await readFile(new URL('../personal-preview-browser-checks-v1.js',import.meta.url),'utf8');
new Script(source);
function fixture({broken=false,preview=true,host='sudip-das-frontend.pages.dev',
 design=false,styleDrift=false,designDrift=false,
 fakeWorld=false,emptyCanvas=false,brokenNav=false,missingContact=false,missingAlt=false}={}){
 const nodes=new Map(),listeners={};
 const body={dataset:{wsPreviewOnly:'true',wsPreviewAvailableTheme:'velvet-singularity',
  theme:broken?'neon-studio':'velvet-singularity',
  wsPreviewWorldStatus:broken?'unavailable':'applied',
  wsPreviewShader:'obsidian-glass',wsPreviewWorld:'obsidian-pulse',wsPreviewEffect:design?'glow':'none',
  wsPreviewShaderBackend:broken?undefined:'canvas2d-static',
  wsPreviewShaderStatus:broken?'unavailable':'rendered-fallback',
  ...(design?{wsPersonalDesignActive:'true',wsPersonalDesignId:'reviewed-design',
   wsPersonalDesignLayout:designDrift?'centered':'editorial'}:{})}};
 const originals=['orbit','editorial','terminal','aurora-peak','neon-studio','design-2','bento'];
 const themePick={addEventListener:(name,fn)=>{listeners['picker-'+name]=fn},
  value:broken?'neon-studio':'velvet-singularity',
  options:[...originals,'velvet-singularity'].map(value=>({value}))};
 for(const name of ['navlinks','language-select','theme-select','projects',
  'experience','private-details','ws-tour-start','ws-shortlist-clear',
  'ws-native-preview-world','ws-native-preview-shader','ws-preview-health-report'])
  nodes.set(name,{});
 nodes.set('theme-select',themePick);
 for(const id of ['about','capabilities','contact'])nodes.set(id,{});
 if(missingContact)nodes.delete('contact');
 const navAnchors=['about','projects','experience','capabilities','contact'].map((id,i)=>({
  getAttribute:()=>brokenNav&&i===2?'#missing-section':'#'+id
 }));
 nodes.set('ws-native-preview-world',{style:{
  backgroundImage:fakeWorld?'url("https://unknown.example/webstudio/native-preview-worlds/velvet-singularity/obsidian-pulse.svg")':
   'url("/webstudio/native-preview-worlds/velvet-singularity/obsidian-pulse.svg")'
 }});
 nodes.set('ws-native-preview-shader',{
  width:emptyCanvas?0:640,height:emptyCanvas?0:360,isConnected:!emptyCanvas,
  getBoundingClientRect:()=>({width:emptyCanvas?0:640,height:emptyCanvas?0:360})
 });
 const canonical={schema:'webstudio-personal-design/1',
  id:'reviewed-design',title:'Reviewed Design',description:'Professional selected design',
  version:'1.0.0',runtimeSha256:'b'.repeat(64),font:'serif',
  layout:'editorial',motion:'subtle',radius:18,
  colors:{background:'#151525',surface:'#303044',ink:'#fffafa',
   muted:'#ddddee',accent:'#ee00ff',accent2:'#cc00dd'}};
 if(design)nodes.set('ws-personal-design-spec',{
  dataset:{designTheme:'velvet-singularity'},textContent:JSON.stringify(canonical)
 });
 if(broken){nodes.delete('projects');nodes.delete('ws-native-preview-world')}
 const controls=[];
 const doc={
  body,documentElement:{scrollWidth:broken?1010:390,clientWidth:390},
  getElementById:id=>nodes.get(id)||null,
  querySelector:s=>s==='a[href^="mailto:"]'?
   (missingContact?null:{getAttribute:()=> 'mailto:contact@example.org'}):
   s==='.core img'?{getAttribute:()=>missingAlt?'':'Portrait of the portfolio owner',
    complete:true,naturalWidth:992}:s==='details.ws-preview-diagnostics'?
   {append(...x){controls.push(...x)}}:s==='.hero'?
   {getBoundingClientRect(){return {width:390,height:260}}}:s==='.hero-art'?{}:null,
  querySelectorAll:s=>s==='.navlinks a[href^="#"]'?navAnchors:
   s==='article.project'?broken?[]:[{},{}]:[],
  createElement:()=>({
   dataset:{},style:{},setAttribute(){},addEventListener(event,fn){listeners[event]=fn}
  })
 };
 const modules=Object.fromEntries(['theme','hero','atmosphere','quick-menu','portfolio'].map(
  id=>[id,broken&&id==='hero'?'failed':'mounted']));
 const win={PORTFOLIO_PREVIEW_MODE:preview,addEventListener(){},
  WebStudioNativePreviewWorld:{theme:'velvet-singularity',world:'obsidian-pulse',active:()=>!broken},
  WebStudioNativePreviewEffects:{shaderId:'obsidian-glass',active:()=>!broken},
  ...(design?{
   WebStudioPersonalDesignV1:{getStatus:()=>({
    themeId:'velvet-singularity',designId:canonical.id,version:canonical.version,
    runtimeSha256:canonical.runtimeSha256,font:canonical.font,layout:canonical.layout,
    motion:canonical.motion,radius:canonical.radius,colors:canonical.colors,active:true
   })},
   getComputedStyle:node=>({
    getPropertyValue:name=>name==='--ws-design-bg'?
     styleDrift?'#ffffff':canonical.colors.background:
     name==='--ws-design-radius'?canonical.radius+'px':'',
    filter:'drop-shadow(0 0 32px #aaa)',backgroundImage:'radial-gradient(circle,#faf,#fff)'
   })
  }:{}),
  WebStudioSitePlugins331:{ready:Promise.resolve(),getStatus:()=>({
   modules,errors:broken?[{plugin:'hero'}]:[]
  })}};
 runInNewContext(source,{document:doc,window:win,location:{hostname:host}});
 return {win,controls,listeners};
}
test('owner preview check is inert on production, foreign hosts and unapproved mode',()=>{
 for(const args of [{preview:false},{host:'sudipdas.is-a.dev'},
  {host:'attacker.example'}]){
  const f=fixture(args);
  assert.equal(f.win.WebStudioPreviewRuntimeAcceptance,undefined);
  assert.equal(f.controls.length,0);
 }
});
test('on current staged native theme, audit checks real mounted plugin states and original controls',()=>{
 const f=fixture();
 assert.equal(f.controls.length,3);
 assert.equal(typeof f.listeners.click,'function');
 const result=f.win.WebStudioPreviewRuntimeAcceptance.run();
 assert.equal(result.failures,0);
 assert.equal(result.warnings,1); // Canvas2D is honestly identified as a fallback
 assert.ok(result.passes>=12);
 assert.equal(f.controls[2].dataset.state,'warning');
 assert.match(f.controls[2].textContent,/Plugin mounted: theme/);
 assert.match(f.controls[2].textContent,/Independent desktop\/mobile screenshots/);
});
test('broken panels, plugins, layers, theme and overflow fail without mutating production state',()=>{
 const f=fixture({broken:true});
 const result=f.win.WebStudioPreviewRuntimeAcceptance.run();
 assert.ok(result.failures>=5);
 assert.equal(f.controls[2].dataset.state,'error');
 assert.match(f.controls[2].textContent,/Missing: projects/);
 assert.match(f.controls[2].textContent,/Plugin mounted: hero/);
 assert.match(f.controls[2].textContent,/Document exceeds the viewport horizontally/);
 assert.doesNotMatch(source,/fetch\(|localStorage|sessionStorage|XMLHttpRequest|eval\(/);
});

test('custom design preview verifies identical embedded snapshot, computed CSS and real visual effect',()=>{
 const f=fixture({design:true});
 const result=f.win.WebStudioPreviewRuntimeAcceptance.run();
 assert.equal(result.failures,0);
 assert.ok(result.passes>=15);
 assert.match(f.controls[2].textContent,/Exact approved design snapshot bound to browser/);
 assert.match(f.controls[2].textContent,/Applied palette and radius CSS variables/);
 assert.match(f.controls[2].textContent,/Rendered visual effect style/);
});
test('palette drift and layout drift fail DOM quality checks without any production mutation',()=>{
 for(const opts of [{design:true,styleDrift:true},{design:true,designDrift:true}]){
  const f=fixture(opts);
  const result=f.win.WebStudioPreviewRuntimeAcceptance.run();
  assert.ok(result.failures>=1);
  assert.equal(f.controls[2].dataset.state,'error');
 }
 assert.doesNotMatch(source,/fetch\(|localStorage|sessionStorage|XMLHttpRequest|eval\(/);
});

test('local owner QA receipt redacts personal content and never claims screenshot or LIVE certification',()=>{
 const f=fixture({design:true});
 const state=f.win.WebStudioPreviewRuntimeAcceptance.run();
 assert.ok(state.passes>=15);
 const receipt=f.win.WebStudioPreviewRuntimeAcceptance.getLastReceipt();
 assert.equal(receipt.schema,'webstudio-preview-local-browser-qa/1');
 assert.equal(receipt.previewOnly,true);
 assert.equal(receipt.stageTheme,'velvet-singularity');
 assert.equal(receipt.livePublished,false);
 assert.equal(receipt.browserScreenshotCertified,false);
 assert.equal(receipt.ownerInteractionCertified,false);
 assert.equal(receipt.failures,0);
 assert.ok(f.controls[1].disabled===false);
 assert.equal(f.controls[1].id,'ws-preview-check-export');
 assert.ok(receipt.checks.some(x=>x.name==='Selected shader canvas drawn and visible'));
 assert.doesNotMatch(JSON.stringify(receipt),/actorDigest|cookie|session|access_token|private-details/);
 assert.ok(!/fetch\(|XMLHttpRequest|localStorage|sessionStorage/.test(source));
});
test('read-only QA report is invalidated after visitor theme selection',()=>{
 const f=fixture();
 f.win.WebStudioPreviewRuntimeAcceptance.run();
 assert.ok(f.win.WebStudioPreviewRuntimeAcceptance.getLastReceipt());
 f.listeners['picker-change']();
 assert.equal(f.win.WebStudioPreviewRuntimeAcceptance.getLastReceipt(),null);
 assert.equal(f.controls[1].disabled,true);
 assert.match(f.controls[2].textContent,/prior receipt has expired/);
});
test('fake loaded SVG or missing shader geometry fails rather than trusting D1 metadata',()=>{
 for(const mutation of [{fakeWorld:true},{emptyCanvas:true}]){
  const f=fixture(mutation);
  const result=f.win.WebStudioPreviewRuntimeAcceptance.run();
  assert.ok(result.failures>=1);
  assert.equal(f.controls[2].dataset.state,'error');
  assert.match(f.controls[2].textContent,
   /Reviewed first-party SVG world loaded|Selected shader canvas drawn and visible/);
 }
 assert.match(source,/native-preview-worlds/);
 assert.match(source,/canvas\.width>0&&canvas\.height>0/);
 assert.match(source,/canvas\?\.isConnected===true/);
 assert.match(source,/backend==='webgl2'\|\|backend==='canvas2d-static'/);
});

test('real section targets, client email and portrait accessible name are checked in Preview',()=>{
 const healthy=fixture();
 const pass=healthy.win.WebStudioPreviewRuntimeAcceptance.run();
 assert.equal(pass.failures,0);
 assert.match(healthy.controls[2].textContent,/Original section navigation reaches real content/);
 assert.match(healthy.controls[2].textContent,/Hiring and client email contact remains reachable/);
 assert.match(healthy.controls[2].textContent,/Professional portrait includes descriptive alternative text/);
 for(const broken of [{brokenNav:true},{missingContact:true},{missingAlt:true}]){
  const f=fixture(broken);
  const result=f.win.WebStudioPreviewRuntimeAcceptance.run();
  assert.ok(result.failures>=1,'accessibility/conversion path regression is visible');
  assert.equal(f.controls[2].dataset.state,'error');
 }
});
test('adversarial HTTPS SVG containing a trusted path substring cannot masquerade as a local SVG',()=>{
 const f=fixture({fakeWorld:true});
 const result=f.win.WebStudioPreviewRuntimeAcceptance.run();
 assert.ok(result.records.some(x=>x.name==='Reviewed first-party SVG world loaded'&&x.state==='FAIL'));
 assert.match(source,/worldMatch/);
});
