import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext,Script} from 'node:vm';

const source=await readFile(new URL('../personal-preview-browser-checks-v1.js',import.meta.url),'utf8');
new Script(source);
function fixture({broken=false,preview=true,host='sudip-das-frontend.pages.dev'}={}){
 const nodes=new Map(),listeners={};
 const body={dataset:{wsPreviewOnly:'true',wsPreviewAvailableTheme:'velvet-singularity',
  theme:broken?'neon-studio':'velvet-singularity',
  wsPreviewWorldStatus:broken?'unavailable':'applied',
  wsPreviewShader:'obsidian-glass',
  wsPreviewShaderStatus:broken?'unavailable':'rendered-fallback'}};
 const originals=['orbit','editorial','terminal','aurora-peak','neon-studio','design-2','bento'];
 const themePick={value:broken?'neon-studio':'velvet-singularity',
  options:[...originals,'velvet-singularity'].map(value=>({value}))};
 for(const name of ['navlinks','language-select','theme-select','projects',
  'experience','private-details','ws-tour-start','ws-shortlist-clear',
  'ws-native-preview-world','ws-native-preview-shader','ws-preview-health-report'])
  nodes.set(name,{});
 nodes.set('theme-select',themePick);
 if(broken){nodes.delete('projects');nodes.delete('ws-native-preview-world')}
 const controls=[];
 const doc={
  body,documentElement:{scrollWidth:broken?1010:390,clientWidth:390},
  getElementById:id=>nodes.get(id)||null,
  querySelector:s=>s==='details.ws-preview-diagnostics'?
   {append(...x){controls.push(...x)}}:s==='.hero'?
   {getBoundingClientRect(){return {width:390,height:260}}}:null,
  querySelectorAll:s=>s==='article.project'?broken?[]:[{},{}]:[],
  createElement:()=>({
   dataset:{},style:{},setAttribute(){},addEventListener(event,fn){listeners[event]=fn}
  })
 };
 const modules=Object.fromEntries(['theme','hero','atmosphere','quick-menu','portfolio'].map(
  id=>[id,broken&&id==='hero'?'failed':'mounted']));
 const win={PORTFOLIO_PREVIEW_MODE:preview,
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
 assert.equal(f.controls.length,2);
 assert.equal(typeof f.listeners.click,'function');
 const result=f.win.WebStudioPreviewRuntimeAcceptance.run();
 assert.equal(result.failures,0);
 assert.equal(result.warnings,1); // Canvas2D is honestly identified as a fallback
 assert.ok(result.passes>=12);
 assert.equal(f.controls[1].dataset.state,'warning');
 assert.match(f.controls[1].textContent,/Plugin mounted: theme/);
 assert.match(f.controls[1].textContent,/Independent desktop\/mobile screenshots/);
});
test('broken panels, plugins, layers, theme and overflow fail without mutating production state',()=>{
 const f=fixture({broken:true});
 const result=f.win.WebStudioPreviewRuntimeAcceptance.run();
 assert.ok(result.failures>=5);
 assert.equal(f.controls[1].dataset.state,'error');
 assert.match(f.controls[1].textContent,/Missing: projects/);
 assert.match(f.controls[1].textContent,/Plugin mounted: hero/);
 assert.match(f.controls[1].textContent,/Document exceeds the viewport horizontally/);
 assert.doesNotMatch(source,/fetch\(|localStorage|sessionStorage|XMLHttpRequest|eval\(/);
});
