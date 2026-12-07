import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext,Script} from 'node:vm';
import {onRequest as homepage} from '../functions/index.js';
import {defaultPersonalBundle} from '../shared/personal-release-contract.mjs';

const original=await readFile(new URL('../index.html',import.meta.url),'utf8');
const root='https://sudip-das-frontend.pages.dev/';
const db=(theme='chrono-bloom',revision=1796627325289)=>({
 prepare(sql){return {bind(){return {first:async()=>sql.includes('ws_owner_personal_release_v1')?
  {bundle_json:JSON.stringify(defaultPersonalBundle(theme)),revision,approval_state:'staged'}:
  {theme_id:theme,updated_at_ms:revision}}}}}
});
const assets={fetch:async()=>new Response(original,{headers:{'Content-Type':'text/html'}})};
test('explicit personal preview link opens only current D1-verified staged theme',async()=>{
 const stage=await homepage({request:new Request(root+'?theme=chrono-bloom'),
  env:{ASSETS:assets,WS_DB:db()}});
 assert.equal(stage.status,200);
 const html=await stage.text();
 assert.match(html,/data-ws-preview-open-theme="chrono-bloom"/);
 assert.match(html,/personal-preview-staged-open-v1.js\?v=1\.0\.0/);
 assert.match(html,/\?theme=chrono-bloom/);
 assert.match(html,/id="projects"/);assert.match(html,/id="private-details"/);
 for(const bad of ['?theme=velvet-singularity','?theme=../../secret',
  '?theme=javascript:alert(1)','?theme=chrono-bloom&theme=evil']){
  const r=await homepage({request:new Request(root+bad),env:{ASSETS:assets,WS_DB:db()}});
  assert.equal(r.status,200);
  const h=await r.text();
  // Ambiguous duplicate parameters must be rejected in the public path.
  if(bad.includes('&theme='))assert.doesNotMatch(h,/data-ws-preview-open-theme=/);
  else assert.doesNotMatch(h,/data-ws-preview-open-theme=/);
 }
 const noStage=await homepage({request:new Request(root+'?theme=chrono-bloom'),env:{ASSETS:assets}});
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
  location:{hostname:'sudip-das-frontend.pages.dev'},
  Event:class{constructor(type){this.type=type}}});
 assert.equal(changes,0);
 listener();listener();
 assert.equal(changes,1);
 assert.equal(theme,'chrono-bloom');
 assert.equal(body.dataset.wsPreviewOpenedTheme,'chrono-bloom');
 assert.doesNotMatch(js,/fetch\(|localStorage|sessionStorage|XMLHttpRequest|eval\(/);
});
