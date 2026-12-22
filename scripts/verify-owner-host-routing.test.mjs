import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {onRequest as homepage} from '../functions/index.js';
import {onRequest as liveStatus} from '../functions/api/webstudio-live-status.js';
import {PREVIEW_HOST,LIVE_HOST,selectedPreview,renderOwnerPreview} from '../shared/owner-host-preview-state.mjs';
import {HOSTS,OWNER_ORIGIN} from '../shared/live-release-state.mjs';
import {defaultPersonalBundle} from '../shared/personal-release-contract.mjs';
const original=await readFile(new URL('../index.html',import.meta.url),'utf8');
const previewURL='https://sudip-das-preview.pages.dev/';
const studioPreviewURL=previewURL+'?studio-preview=1';
const liveURL='https://sudipdas.is-a.dev/';
const content=()=>new Response(original,{headers:{'Content-Type':'text/html; charset=utf-8'}});
const assets={fetch:async()=>content()};
const revision=1796595271085;
const themeCatalog=JSON.parse(await readFile(new URL('../webstudio/complete-themes/catalog.json',import.meta.url),'utf8'));
const staging=(theme='enchanted-forest',rev=revision,selectedRevision=rev)=>({
 prepare(sql){return {bind(scope){assert.equal(scope,'webstudio:owner:preview');
  if(sql.includes('ws_owner_theme_preview_catalog_v1'))return {all:async()=>({
   results:themeCatalog.packages.map(item=>({theme_id:item.id,package_sha256:item.sha256,
    approval_state:'preview-approved'}))
  })};
  return {first:async()=>sql.includes('ws_owner_personal_release_v1')?
   {bundle_json:JSON.stringify(defaultPersonalBundle(theme)),revision:rev,approval_state:'staged'}:
   {theme_id:theme,updated_at_ms:selectedRevision}};
 }}}
});
test('only the owner-designated Pages root is PREVIEW; custom domain is LIVE',()=>{
 assert.equal(PREVIEW_HOST,'sudip-das-preview.pages.dev');
 assert.equal(LIVE_HOST,'sudipdas.is-a.dev');
 assert.deepEqual([...HOSTS],['sudipdas.is-a.dev']);
 assert.equal(OWNER_ORIGIN,'https://webstudio-v2.webstudio-admin.pages.dev');
});
test('canonical preview root is the exact original website and performs no D1 reads',async()=>{
 const env={ASSETS:assets,WS_DB:{prepare(){throw Error('CANONICAL_PREVIEW_MUST_NOT_READ_D1')}},
  WS_LIVE_DB:{prepare(){throw Error('CANONICAL_PREVIEW_MUST_NOT_READ_LIVE_D1')}}};
 const r=await homepage({request:new Request(previewURL),env});
 assert.equal(r.status,200);assert.equal(await r.text(),original);
 assert.equal(r.headers.get('X-WebStudio-Environment'),null);
});
test('explicit Studio preview mode renders approved preview candidate without touching production D1 or replacing native portfolio',async()=>{
 let liveCalls=0;
 const env={ASSETS:assets,WS_DB:staging(),WS_LIVE_DB:{prepare(){liveCalls++;throw Error('PREVIEW_MUST_NOT_READ_LIVE')}}};
 const r=await homepage({request:new Request(studioPreviewURL),env});
 assert.equal(r.status,200);assert.equal(r.headers.get('X-WebStudio-Environment'),'preview');
 assert.match(r.headers.get('X-Robots-Tag'),/noindex/);
 assert.equal(r.headers.get('X-WebStudio-Preview-Theme'),'enchanted-forest');
 const html=await r.text();
 for(const marker of ['id="navlinks"','id="language-select"','id="theme-select"',
 'id="projects"','id="experience"','id="private-details"',
 'personal-quick-hub-v2.js','personal-native-preview-registry-v1.js']){
  assert.ok(html.includes(marker),'native portfolio lost '+marker);
 }
 assert.match(html,/data-ws-preview-only="true"/);
 assert.match(html,/data-ws-preview-available-theme="enchanted-forest"/);
 assert.match(html,/data-ws-preview-available-themes="cosmic-aurora,noir-atelier,prism-tide,kinetic-pop,emerald-sanctuary,holo-future,aether-canvas,enchanted-forest,chrono-bloom,velvet-singularity"/);
 assert.match(html,/window\.PORTFOLIO_PREVIEW_MODE=true/);
 assert.ok(html.indexOf('window.PORTFOLIO_PREVIEW_MODE=true')<
  html.indexOf('personal-native-preview-registry-v1.js'));
 assert.match(html,/data-theme="neon-studio" data-approved-theme="neon-studio"/);
 assert.doesNotMatch(html,/data-ws-live-native-approved|data-ws-catalog-release/);
 assert.equal(liveCalls,0,'the Pages preview cannot read the live registry');
 const head=await homepage({request:new Request(studioPreviewURL,{method:'HEAD'}),env});
 assert.equal(head.status,200);assert.equal(await head.text(),'');
});
test('staged Preview links technical evidence and local inquiries from the first screen without touching LIVE',async()=>{
 const rendered=await homepage({request:new Request(studioPreviewURL),
  env:{ASSETS:assets,WS_DB:staging('velvet-singularity')}});
 const html=await rendered.text();
 assert.equal((html.match(/href="#ws-source-cases-heading"/g)||[]).length,1);
 assert.equal((html.match(/href="#ws-preview-opportunity-brief"/g)||[]).length,1);
 assert.match(html,/Review public README-backed engineering evidence/);
 assert.match(html,/Prepare a private local project inquiry/);
 const empty=await homepage({request:new Request(studioPreviewURL),env:{ASSETS:assets}});
 const noStage=await empty.text();
 assert.doesNotMatch(noStage,/href="#ws-source-cases-heading"/);
 assert.doesNotMatch(noStage,/href="#ws-preview-opportunity-brief"/);
 const live=await homepage({request:new Request(liveURL),env:{ASSETS:assets,
  WS_LIVE_DB:{prepare(){return {bind(){return {first:async()=>({release_id:'original',generation:2})}}}}}}});
 assert.equal(await live.text(),original);
});
test('without valid staging binding or matching D1 revisions Pages stays a safe preview of original content',async()=>{
 for(const db of [undefined,staging('enchanted-forest',revision+1,revision),{
  prepare(sql){return {bind(){return {first:async()=>sql.includes('ws_owner_personal_release_v1')?
   {revision,approval_state:'staged',bundle_json:'not-json'}:
   {theme_id:'enchanted-forest',updated_at_ms:revision}}}}}
 }]){
  const r=await homepage({request:new Request(studioPreviewURL),env:{ASSETS:assets,WS_DB:db}});
  assert.equal(r.status,200);
  const html=await r.text();
  assert.match(html,/window\.PORTFOLIO_PREVIEW_MODE=true/);
  assert.match(html,/data-ws-preview-only="true"/);
  if(db===undefined)assert.doesNotMatch(html,/data-ws-preview-available-theme=/);
  assert.doesNotMatch(html,/data-ws-live-native-approved=/);
 }
});
test('LIVE custom-domain root returns original site byte-for-byte and cannot read preview D1',async()=>{
 let previewCalls=0;
 const liveDb={prepare(){return {bind(){return {first:async()=>({
  release_id:'original',generation:2,changed_at_ms:1796597197025})}}}}};
 const env={ASSETS:assets,WS_LIVE_DB:liveDb,WS_DB:{prepare(){previewCalls++;throw Error('LIVE_CANNOT_READ_STAGE')}}};
 const r=await homepage({request:new Request(liveURL),env});
 assert.equal(r.status,200);
 assert.equal(await r.text(),original);
 assert.equal(previewCalls,0);
});
test('Pages preview cannot masquerade as live release status or authorize live CORS',async()=>{
 const env={WS_LIVE_DB:{prepare(){throw Error('SHOULD_NOT_READ_LIVE_ON_PREVIEW')}}};
 const disallowed=await liveStatus({request:new Request(previewURL+'api/webstudio-live-status'),env});
 assert.equal(disallowed.status,403);
 assert.equal((await disallowed.json()).error,'NOT_LIVE');
 const disallowedOld=await liveStatus({request:new Request('https://preview-personalweb.sudip-das-frontend.pages.dev/api/webstudio-live-status'),env});
 assert.equal(disallowedOld.status,403);
});
test('preview metadata rejects original shell tampering and attempted live catalog injection',()=>{
 assert.throws(()=>renderOwnerPreview(original.replace('id="navlinks"','id="missing"'),null),/NATIVE_SITE_SHELL_NOT_VERIFIED/);
 assert.throws(()=>renderOwnerPreview(original,{themeId:'../../invalid',revision}),/PREVIEW_STAGE_NOT_VERIFIED/);
 const changed=original.replace('data-approved-theme="neon-studio">',
 'data-approved-theme="neon-studio" data-ws-live-native-approved="true">');
 assert.throws(()=>renderOwnerPreview(changed,null),/(?:PREVIEW_SHELL_NOT_PRISTINE|NATIVE_SITE_SHELL_NOT_VERIFIED)/);
 // The native shell's earlier strict marker check is also a valid fail-closed rejection.
});

const nativeRuntime=await readFile(new URL('../personal-native-worlds-v1.js',import.meta.url),'utf8');
const previewNativeRuntime=await readFile(new URL('../personal-native-preview-registry-v1.js',import.meta.url),'utf8');
function executeDeferredNativeSelector(html){
 // Model the real browser ordering: the late inline document bootstrap runs
 // before scripts with defer, even though their tags appear earlier.
 const assignments=[...html.matchAll(/window\.PORTFOLIO_PREVIEW_MODE=(true|false);/g)];
 assert.equal(assignments.length,2,'the preview flag must be explicitly set in head and late bootstrap');
 const actualMode=assignments.at(-1)[1]==='true';
 const tag=html.match(/<body class="ws-parity"([^>]*)>/)?.[1]||'';
 const attrs={};
 for(const a of tag.matchAll(/data-([a-z0-9-]+)="([^"]*)"/g))
  attrs[a[1].replace(/-([a-z])/g,(_,v)=>v.toUpperCase())]=a[2];
 const from=html.match(/<select id="theme-select"[^>]*>(.*?)<\/select>/s)?.[1];
 assert.ok(from,'original native theme select missing');
 const initial=[...from.matchAll(/<option value="([^"]+)"/g)].map(a=>({value:a[1]}));
 const select={options:initial,value:'neon-studio',add(option){this.options.push(option)},
  dispatchEvent(){throw Error('default theme unexpectedly changed')}};
 const nativeIds=new Set(['navlinks','language-select','projects','experience',
  'private-details','ws-visitor-quick-panel','ws-visitor-quick-open']);
 const document={body:{dataset:attrs,classList:{contains:x=>x==='ws-parity'}},
  getElementById(id){return id==='theme-select'?select:nativeIds.has(id)?{id}:null},
  createElement(tag){assert.equal(tag,'option');return {value:'',textContent:''}}};
 const window={PORTFOLIO_PREVIEW_MODE:actualMode};
 runInNewContext(html.includes('personal-native-preview-registry-v1.js')?
  previewNativeRuntime:nativeRuntime,{window,document,Event:class{}});
 return {mode:actualMode,options:select.options.map(x=>x.value),
  registry:window.WebStudioNativeWorlds,theme:document.body.dataset.theme};
}
test('REGRESSION: published Velvet Singularity is actually installed after the full preview document bootstraps',async()=>{
 const currentRevision=1796608850198;
 const source=await homepage({request:new Request(studioPreviewURL),
  env:{ASSETS:assets,WS_DB:staging('velvet-singularity',currentRevision)}});
 assert.equal(source.status,200);
 assert.equal(source.headers.get('X-WebStudio-Preview-Theme'),'velvet-singularity');
 assert.equal(source.headers.get('X-WebStudio-Preview-Revision'),String(currentRevision));
 const html=await source.text();
 assert.match(html,/data-ws-preview-available-theme="velvet-singularity"/);
 assert.doesNotMatch(html,/window\.PORTFOLIO_PREVIEW_MODE=false;/);
 const runtime=executeDeferredNativeSelector(html);
 assert.equal(runtime.mode,true,'late bootstrap must retain preview mode until deferred script runs');
 assert.equal(runtime.registry?.ids.length,10,'all ten D1-approved preview themes are registered');
 assert.equal(runtime.options.length,18,'ten approved themes plus original seven and the separately approved Living Woodland preview theme');
 assert.equal(runtime.options.at(-1),'velvet-singularity');
 assert.equal(runtime.theme,'neon-studio','original selected/default theme must stay unchanged');
});
test('preview no-stage and live original keep all original portfolio choices and never install a random theme',async()=>{
 const preview=await homepage({request:new Request(studioPreviewURL),env:{ASSETS:assets}});
 const previewRuntime=executeDeferredNativeSelector(await preview.text());
 assert.equal(previewRuntime.mode,true);
 assert.equal(previewRuntime.options.length,9,'the original seven, Enchanted Forest and separately approved Living Woodland preview theme are present before any D1 preview stage');
 assert.equal(previewRuntime.registry,undefined);
 const liveDB={prepare(){return {bind(){return {first:async()=>({release_id:'original',generation:2})}}}}};
 const live=await homepage({request:new Request(liveURL),env:{ASSETS:assets,WS_LIVE_DB:liveDB}});
 const html=await live.text();
 assert.equal(html,original,'live source MUST remain byte-identical');
 const assignments=[...html.matchAll(/window\.PORTFOLIO_PREVIEW_MODE=(true|false);/g)];
 assert.deepEqual(assignments.map(a=>a[1]),['false'],'live remains an actual live page');
});
test('reject missing, duplicated or altered late inline preview bootstrap instead of claiming published',()=>{
 assert.throws(()=>renderOwnerPreview(original.replace('window.PORTFOLIO_PREVIEW_MODE=false;', ''),{
  themeId:'velvet-singularity',revision:1796608850198
 }),/PREVIEW_BOOTSTRAP_SOURCE_DRIFT/);
 assert.throws(()=>renderOwnerPreview(original.replace(
  'window.PORTFOLIO_PREVIEW_MODE=false;',
  'window.PORTFOLIO_PREVIEW_MODE=false;window.PORTFOLIO_PREVIEW_MODE=false;'
 ),null),/PREVIEW_BOOTSTRAP_SOURCE_DRIFT/);
});

test('unified Theme Manager is the sole cross-origin live-status reader (GET and OPTIONS)',async()=>{
 const liveDB={prepare(){return {bind(){return {first:async()=>({
  release_id:'original',generation:2,changed_at_ms:1796597197025
 })}}}}};
 const env={WS_LIVE_DB:liveDB};
 const statusURL=liveURL+'api/webstudio-live-status';
 for(const method of ['GET','OPTIONS']){
  const good=await liveStatus({request:new Request(statusURL,{method,
   headers:{Origin:OWNER_ORIGIN}}),env});
  assert.equal(good.status,method==='OPTIONS'?204:200);
  assert.equal(good.headers.get('Access-Control-Allow-Origin'),OWNER_ORIGIN);
  assert.equal(good.headers.get('Vary'),'Origin');
 }
 const oldOwner='https://webstudio-live.webstudio-admin.pages.dev';
 for(const wrong of [oldOwner,'https://sudip-das-preview.pages.dev',
  'https://example.invalid']){
  const denied=await liveStatus({request:new Request(statusURL,{
   headers:{Origin:wrong}}),env});
  assert.equal(denied.status,403,'retired or preview controller cannot read protected live status');
  assert.equal(denied.headers.get('Access-Control-Allow-Origin'),null);
  assert.equal((await denied.json()).error,'BAD_ORIGIN');
 }
 const preview=await liveStatus({request:new Request(previewURL+'api/webstudio-live-status',{
  headers:{Origin:OWNER_ORIGIN}}),env});
 assert.equal(preview.status,403,'the Pages preview is never a live-status endpoint');
 assert.equal((await preview.json()).error,'NOT_LIVE');
});
test('visitor theme gallery validates canonical owner preview URL, never the removed branch alias',async()=>{
 const library=await readFile(new URL('../personal-theme-library.js',import.meta.url),'utf8');
 const canonical='https://sudip-das-preview.pages.dev/';
 const oldAlias='preview-personalweb.sudip-das-frontend.pages.dev';
 assert.equal((library.match(/https:\/\/sudip-das-preview\.pages\.dev\//g)||[]).length,2);
 assert.ok(library.includes("currentPreview:'"+canonical+"'"));
 assert.ok(library.includes("data.currentPreview!=='"+canonical+"'"));
 assert.ok(!library.includes(oldAlias));
 assert.ok(library.includes('...EXTRA.map(t=>t.id)'),
  'gallery must consume exactly the staged native registry choices');
});

// Full native integration: the first-party library must render the ONE
// D1-staged theme alongside the seven originals, and selecting it must
// remain local to the visitor. This previously fell outside source-only tests.
test('visitor Theme Library opens eight native cards and can locally choose Velvet without remote writes',async()=>{
 const gallery=await readFile(new URL('../personal-theme-library.js',import.meta.url),'utf8');
 const originalNames=['orbit','editorial','terminal','aurora-peak','neon-studio','design-2','bento'];
 const objects=[];
 class Node{
  constructor(tag='div'){
   this.tag=tag;this.children=[];this.dataset={};this.events={};this.attrs={};
   this.style={setProperty(){}};
   this.hidden=false;this.disabled=false;this.value='';this.textContent='';
   this.classList={contains:x=>x==='ws-parity'};
  }
  append(...items){this.children.push(...items)}
  replaceChildren(...items){this.children=[...items]}
  setAttribute(k,v){this.attrs[k]=String(v)}
  getAttribute(k){return this.attrs[k]}
  addEventListener(k,fn){(this.events[k]??=[]).push(fn)}
  dispatchEvent(ev){for(const fn of this.events[ev.type]||[])fn(ev)}
  focus(){}
  click(){this.dispatchEvent({type:'click'})}
  querySelectorAll(){return []}
 }
 const body=new Node('body');
 body.dataset={theme:'neon-studio',approvedTheme:'neon-studio',
  wsPreviewAvailableTheme:'velvet-singularity',wsReleaseRevision:'1796608850198'};
 const picker=new Node('select');
 picker.options=originalNames.map(value=>({value}));
 picker.value='neon-studio';
 picker.add=x=>picker.options.push(x);
 const originalDispatch=picker.dispatchEvent.bind(picker);
 picker.dispatchEvent=event=>{body.dataset.theme=picker.value;originalDispatch(event)};
 const quick=new Node('aside');quick.hidden=true;
 const quickButton=new Node('button');
 const nav=new Node('nav');
 const available={
  'theme-select':picker,'ws-visitor-quick-panel':quick,
  'ws-visitor-quick-open':quickButton
 };
 for(const id of ['navlinks','language-select','projects','experience','private-details'])
  available[id]=new Node(id);
 const document={body,activeElement:null,
  getElementById:id=>available[id]||objects.find(x=>x.id===id)||null,
  createElement:tag=>{const element=new Node(tag);objects.push(element);return element},
  querySelector:selector=>selector==='.topbar .nav'?nav:
   selector==='.topbar'?new Node('header'):null};
 const window={PORTFOLIO_PREVIEW_MODE:true,PORTFOLIO_VISITOR_FEATURES:false};
 const Event=class{constructor(type,opts){this.type=type;this.opts=opts}};
 runInNewContext(nativeRuntime,{window,document,Event});
 runInNewContext(gallery,{window,document,Event});
 assert.deepEqual(picker.options.map(o=>o.value),[...originalNames,'velvet-singularity']);
 assert.equal(picker.value,'neon-studio','preview defaults to the original selected theme');
 const launch=objects.find(x=>x.id==='pv-theme-launch');
 const overlay=objects.find(x=>x.id==='pv-theme-library');
 const grid=objects.find(x=>x.className==='pv-theme-grid');
 assert.ok(launch&&!launch.disabled,'visitor gallery is enabled');
 assert.equal(launch.attrs['aria-label'],'Explore 8 portfolio themes');
 assert.ok(overlay.hidden,'gallery does not take over original homepage');
 launch.click();
 assert.equal(grid.children.length,8);
 const velvet=grid.children.find(x=>x.dataset.themeId==='velvet-singularity');
 assert.ok(velvet,'selected published preview theme is in actual gallery cards');
 velvet.children.at(-1).click();
 assert.equal(picker.value,'velvet-singularity','visitor can choose registered preview theme');
 assert.equal(body.dataset.theme,'velvet-singularity','local theme change is applied');
 assert.equal(window.PORTFOLIO_PREVIEW_MODE,true);
 assert.ok(gallery.includes('https://sudip-das-preview.pages.dev/'));
 assert.ok(!gallery.includes('preview-personalweb.sudip-das-frontend.pages.dev'));
});
