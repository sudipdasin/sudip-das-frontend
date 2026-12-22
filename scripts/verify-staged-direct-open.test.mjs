import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext,Script} from 'node:vm';
import {onRequest as homepage} from '../functions/index.js';
import {defaultPersonalBundle} from '../shared/personal-release-contract.mjs';

const original=await readFile(new URL('../index.html',import.meta.url),'utf8');
const root='https://sudip-das-preview.pages.dev/';
const db=(theme='chrono-bloom',revision=1796627325289)=>({
 prepare(sql){return {bind(){return {first:async()=>sql.includes('ws_owner_personal_release_v1')?
  {bundle_json:JSON.stringify(defaultPersonalBundle(theme)),revision,approval_state:'staged'}:
  {theme_id:theme,updated_at_ms:revision}}}}}
});
const assets={fetch:async()=>new Response(original,{headers:{'Content-Type':'text/html'}})};
test('explicit personal preview link opens only current D1-verified staged theme',async()=>{
 const stage=await homepage({request:new Request(root+'?studio-preview=1&theme=chrono-bloom'),
  env:{ASSETS:assets,WS_DB:db()}});
 assert.equal(stage.status,200);
 const html=await stage.text();
 assert.match(html,/data-ws-preview-open-theme="chrono-bloom"/);
 assert.match(html,/personal-preview-staged-open-v1.js\?v=1\.0\.0/);
 assert.match(html,/\?theme=chrono-bloom/);
 assert.match(html,/id="projects"/);assert.match(html,/id="private-details"/);
 for(const bad of ['?studio-preview=1&theme=velvet-singularity','?studio-preview=1&theme=../../secret',
  '?studio-preview=1&theme=javascript:alert(1)','?studio-preview=1&theme=chrono-bloom&theme=evil']){
  const r=await homepage({request:new Request(root+bad),env:{ASSETS:assets,WS_DB:db()}});
  assert.equal(r.status,200);
  const h=await r.text();
  // Ambiguous duplicate parameters must be rejected in the public path.
  if(bad.includes('&theme='))assert.doesNotMatch(h,/data-ws-preview-open-theme=/);
  else assert.doesNotMatch(h,/data-ws-preview-open-theme=/);
 }
 const noStage=await homepage({request:new Request(root+'?studio-preview=1&theme=chrono-bloom'),env:{ASSETS:assets}});
 assert.doesNotMatch(await noStage.text(),/data-ws-preview-open-theme=/);
 assert.doesNotMatch(original,/personal-preview-staged-open-v1.js/);
});
test('direct stage opener waits for full deferred page, runs once, and uses only real theme change handlers',async()=>{
 const js=await readFile(new URL('../personal-preview-staged-open-v1.js',import.meta.url),'utf8');
 new Script(js);
 let changes=0,listener,theme='neon-studio';
 const body={dataset:{wsPreviewOnly:'true',wsPreviewOpenTheme:'chrono-bloom',
  wsPreviewAvailableTheme:'chrono-bloom'}};
 const picker={value:theme,options:[{value:'neon-studio'},{value:'chrono-bloom'}],
  dispatchEvent(e){assert.equal(e.type,'change');changes++;theme=this.value}};
 const document={body,readyState:'loading',addEventListener(t,fn){assert.equal(t,'DOMContentLoaded');listener=fn},
  getElementById:id=>id==='theme-select'?picker:null};
 runInNewContext(js,{document,window:{PORTFOLIO_PREVIEW_MODE:true},
  location:{hostname:'sudip-das-preview.pages.dev'},
  Event:class{constructor(type){this.type=type}}});
 assert.equal(changes,0);
 listener();listener();
 assert.equal(changes,1);
 assert.equal(theme,'chrono-bloom');
 assert.equal(body.dataset.wsPreviewOpenedTheme,'chrono-bloom');
 assert.doesNotMatch(js.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,''),
  /fetch\(|localStorage|sessionStorage|XMLHttpRequest|eval\(/);
});


test('read-only preview health reports real panel DOM presence and selected world/shader state',async()=>{
 const source=await readFile(new URL('../personal-preview-health-v1.js',import.meta.url),'utf8');
 new Script(source);
 let listener,updateChanges,watch,disconnected=false;
 const report={textContent:'',dataset:{}};
 const ids=new Set(['navlinks','language-select','theme-select','projects','experience','private-details']);
 const picker={value:'velvet-singularity',addEventListener(){}};
 const body={dataset:{
  wsPreviewOnly:'true',wsPreviewAvailableTheme:'velvet-singularity',
  theme:'velvet-singularity',wsPreviewWorldStatus:'applied',
  wsPreviewShaderStatus:'rendered-fallback',wsPreviewShaderBackend:'canvas2d-static',
  wsPreviewPlugins:'theme,hero,atmosphere,quick-menu,portfolio',
  wsPreviewElements:'image,background,button,smart-button,smart-panel,header,footer,navigation,typography,icon,card,form,badge,divider,link'
 }};
 const document={body,readyState:'loading',addEventListener(type,fn){assert.equal(type,'DOMContentLoaded');listener=fn},
  getElementById(id){return id==='ws-preview-health-report'?report:id==='theme-select'?picker:
   ids.has(id)?{}:null}};
 class Observer{constructor(fn){updateChanges=fn}
  observe(_root,options){assert.ok(options.attributeFilter.includes('data-ws-preview-shader-status'))}
  disconnect(){disconnected=true}}
 const handlers={};
 runInNewContext(source,{document,window:{
  PORTFOLIO_PREVIEW_MODE:true,addEventListener(name,fn){handlers[name]=fn}},
  location:{hostname:'sudip-das-preview.pages.dev'},
  MutationObserver:Observer,queueMicrotask:fn=>fn()});
 listener();
 assert.match(report.textContent,/Original panels: 6\/6/);
 assert.match(report.textContent,/Original world: applied/);
 assert.match(report.textContent,/rendered-fallback \(canvas2d-static\)/);
 assert.match(report.textContent,/Declared modules: 5/);
 assert.match(report.textContent,/Element kinds: 15/);
 assert.equal(report.dataset.state,'informational');
 ids.delete('projects');updateChanges();
 assert.equal(report.dataset.state,'error');
 assert.match(report.textContent,/missing projects/);
 handlers.pagehide();assert.equal(disconnected,true);
 assert.doesNotMatch(source,/fetch\(|localStorage|sessionStorage|eval\(/);
});
