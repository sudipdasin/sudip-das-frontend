import './verify-github-popup-unification.test.mjs';
import './verify-marquee-and-project-duplication.test.mjs';
import './verify-featured-project-order.test.mjs';
import './verify-preview-visual-repair.test.mjs';
import './verify-enchanted-forest-live-identity.test.mjs';
import test from 'node:test';
// Included in the configured Cloudflare Pages build gate (no GitHub Actions).
import './verify-owner-host-routing.test.mjs';
import './verify-native-preview-effects.test.mjs';
import './verify-native-presentation-identity.test.mjs';
import './verify-preview-theme-showroom.test.mjs';
import './verify-native-ten-theme-world-panel-matrix.test.mjs';
import './verify-staged-direct-open.test.mjs';
import './verify-preview-browser-checks.test.mjs';
import './verify-preview-viewport-matrix.test.mjs';
import './verify-preview-opportunity-brief.test.mjs';
import './verify-preview-source-cases.test.mjs';
import './verify-personal-design-parity.test.mjs';
import './verify-preview-live-effects-parity.test.mjs';
import './verify-obsidian-canvas2d-fallback.test.mjs';
import assert from 'node:assert/strict';
import {createHash,webcrypto} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import {readFile} from 'node:fs/promises';
import {dirname,resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {active,verifiedPackage,verifyDependencies,renderNativePortfolio,verifyNativeLayoutAssets,NATIVE_LAYOUT_IDS,releaseID,digest} from '../shared/live-release-state.mjs';
import {defaultPersonalBundle} from '../shared/personal-release-contract.mjs';
globalThis.crypto??=webcrypto;
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const file=p=>readFile(join(root,p));
const json=data=>new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json'}});
test('all ten immutable release versions exactly match their original package SHA-256',async()=>{
 const ids=['cosmic-aurora','noir-atelier','prism-tide','kinetic-pop','emerald-sanctuary',
 'holo-future','aether-canvas','enchanted-forest','chrono-bloom','velvet-singularity'];
 for(const id of ids){
  const folder='webstudio/complete-themes/'+id+'/';
  const manifest=JSON.parse((await file(folder+'package.json')).toString());
  const source=await file(folder+'index.html');
  const sha=createHash('sha256').update(source).digest('hex');
  assert.equal(sha,manifest.htmlSha256);
  assert.equal(source.length,manifest.htmlBytes);
  assert.equal((await file('webstudio/immutable/'+id+'/'+sha+'/index.html')).equals(source),true);
  assert.equal((await file('webstudio/immutable/'+id+'/'+sha+'/package.json')).toString(),
   (await file(folder+'package.json')).toString());
  const runtimeFolder='webstudio/immutable/'+id+'/'+sha+'/';
  const runtimeText=await file(runtimeFolder+'runtime-manifest.json');
  const runtime=JSON.parse(runtimeText.toString());
  assert.equal(runtime.schema,'webstudio-immutable-runtime/1');
  assert.equal(runtime.themeId,id);
  assert.equal(runtime.packageSha256,sha);
  assert.equal(Object.keys(runtime.files).length,5);
  for(const [filename,part] of Object.entries(runtime.files)){
   const bytes=await file(runtimeFolder+filename);
   assert.equal(bytes.length,part.bytes,id+':'+filename+' byte mismatch');
   assert.equal(createHash('sha256').update(bytes).digest('hex'),part.sha256);
  }
 }
});
test('no approved pointer means original production homepage, not an overlay',async()=>{
 const db={prepare(){return {bind(){return {first:async()=>null}}}}};
 const a=await active(db);
 assert.equal(a.original,true);assert.equal(a.releaseId,'original');assert.equal(a.generation,0);
 const rootCode=(await file('functions/index.js')).toString();
 assert.match(rootCode,/activeVersion\.original/);
 assert.match(rootCode,/renderNativePortfolio/);
 assert.doesNotMatch(rootCode,/renderPackage\(/);
 assert.doesNotMatch(rootCode,/location\.reload\(|git push|github\.com/);
});
test('pinned original theme package validates and renders independently of previous home',async()=>{
 const b=defaultPersonalBundle('velvet-singularity');
 const m=JSON.parse((await file('webstudio/complete-themes/velvet-singularity/package.json')).toString());
 const runtimeText=await file('webstudio/immutable/velvet-singularity/'+m.htmlSha256+'/runtime-manifest.json');
 const runtimeSha256=createHash('sha256').update(runtimeText).digest('hex');
 const id=await releaseID(1796582010123,m.htmlSha256,runtimeSha256,b);
 const v={original:false,releaseId:id,generation:1,revision:1796582010123,
  bundle:b,packageSha256:m.htmlSha256,runtimeSha256};
 const origin='https://sudipdas.is-a.dev';
 const assets={fetch:async request=>{
  const pathname=new URL(request.url).pathname.replace(/^\//,'');
  const content=await file(pathname.endsWith('/')?pathname+'index.html':pathname);
  return new Response(content,{headers:{'Content-Type':pathname.endsWith('.json')?'application/json':
  pathname.endsWith('.js')?'application/javascript':pathname.endsWith('.css')?'text/css':'text/html'}});
 }};
 const original=await verifiedPackage(assets,origin,v);
 assert.equal((await file('shared/live-release-state.mjs')).toString().includes("assets.fetch(new Request(origin+p+'index.html'))"),false,
  'Cloudflare Pages redirects /index.html to the canonical immutable directory');
 assert.equal(original.sha,m.htmlSha256);
 assert.equal(await verifyDependencies(assets,origin,v),5);
 const nativeSource=(await file('index.html')).toString();
 const html=renderNativePortfolio(nativeSource,'velvet-singularity');
 assert.ok(html.includes('<body class="ws-parity" data-theme="neon-studio" data-approved-theme="neon-studio" data-ws-live-native-approved="true" data-ws-catalog-release="velvet-singularity"'));
 assert.ok(!html.includes('data-theme="velvet-singularity"'),'live theme registration cannot override original default');
 for(const marker of ['id="navlinks"','id="theme-select"','id="language-select"',
  'id="projects"','id="experience"','id="private-details"',
  'personal-quick-hub-v2.js','personal-theme-library.js',
  'sudip-das-portrait.jpg','DayWrap','SysPulse','LinWin','animation-studio']){
  assert.ok(html.includes(marker),'native site lost '+marker);
 }
 assert.ok(!html.includes('<body class="ws-portable"'));
 const replacedAttrs=nativeSource.replace('<body class="ws-parity" data-theme="neon-studio" data-approved-theme="neon-studio">',
  '<body class="ws-parity" data-theme="neon-studio" data-approved-theme="neon-studio" data-ws-live-native-approved="true" data-ws-catalog-release="velvet-singularity">');
 assert.equal(html,replacedAttrs,'catalog authorization cannot change original user data, menus, or the selected/default visitor theme');
 assert.equal(await verifyNativeLayoutAssets(assets,origin,'velvet-singularity'),true);
});

test('fail closed on mismatched runtime SHA and altered native dependency',async()=>{
 const b=defaultPersonalBundle('velvet-singularity');
 const m=JSON.parse((await file('webstudio/complete-themes/velvet-singularity/package.json')).toString());
 const release={original:false,bundle:b,packageSha256:m.htmlSha256,runtimeSha256:'f'.repeat(64)};
 const assets={fetch:async request=>{
   const path=new URL(request.url).pathname.replace(/^\//,'');
   const body=await file(path);
   return new Response(body,{headers:{'Content-Type':path.endsWith('.json')?'application/json':'application/javascript'}});
 }};
 await assert.rejects(verifyDependencies(assets,'https://sudipdas.is-a.dev',release),/MANIFEST_HASH_MISMATCH/);
 const original=JSON.parse((await file('webstudio/immutable/velvet-singularity/'+m.htmlSha256+'/runtime-manifest.json')).toString());
 const runtimeSha256=createHash('sha256').update(await file('webstudio/immutable/velvet-singularity/'+m.htmlSha256+'/runtime-manifest.json')).digest('hex');
 const tampered={...assets,fetch:async request=>{
   const path=new URL(request.url).pathname.replace(/^\//,'');
   const body=path.endsWith('native-plugins.js')?'function malicious(){}':await file(path);
   return new Response(body,{headers:{'Content-Type':path.endsWith('.json')?'application/json':'application/javascript'}});
 }};
 assert.equal(Object.keys(original.files).length,5);
 await assert.rejects(verifyDependencies(tampered,'https://sudipdas.is-a.dev',{...release,runtimeSha256}),/TAMPERED/);
});

test('all ten native layout choices are installed without removing site identity or existing menu',async()=>{
 const [html,css,js,library,engine,themePlugin]=await Promise.all([
  file('index.html'),file('personal-native-worlds-v1.css'),
  file('personal-native-worlds-v1.js'),file('personal-theme-library.js'),
  file('plugins/webstudio-plugin-engine-v331.js'),file('plugins/modules/theme-v331.js')]);
 const source=html.toString(),styles=css.toString(),registry=js.toString();
 assert.equal(NATIVE_LAYOUT_IDS.length,10);
 for(const id of NATIVE_LAYOUT_IDS){
  assert.match(styles,new RegExp('body\\.ws-parity\\[data-theme="'+id+'"\\]'));
  assert.ok(registry.includes('"'+id+'"'),'registered native option missing '+id);
  assert.ok(engine.toString().includes("'"+id+"'"),'plugin engine missing '+id);
  assert.ok(themePlugin.toString().includes("'"+id+"'"),'plugin selector missing '+id);
  const version=renderNativePortfolio(source,id);
  assert.equal(version.includes('id="private-details"'),true);
  assert.equal(version.includes('id="navlinks"'),true);
  assert.equal(version.includes('id="theme-select"'),true);
  assert.equal(version.includes('id="projects"'),true);
  assert.equal(version.includes('id="experience"'),true);
 }
 assert.ok(library.toString().includes('IDS.length'));
 assert.ok(source.includes('personal-native-worlds-v1.js?v=1.1.0'));
 assert.ok(source.includes('personal-native-worlds-v1.css?v=1.0.0'));
 assert.ok(source.includes('personal-quick-hub-v2.js'));
});
test('fail closed if visitor shell, native stylesheet or theme mapping are missing',async()=>{
 const html=(await file('index.html')).toString();
 assert.throws(()=>renderNativePortfolio(html.replace('id="navlinks"','id="missing"'),'enchanted-forest'),/NATIVE_SITE_SHELL_NOT_VERIFIED/);
 assert.throws(()=>renderNativePortfolio(html,'../../unapproved'),/UNKNOWN_NATIVE_LAYOUT/);
 const asset={fetch:async()=>new Response('missing',{status:404})};
 await assert.rejects(verifyNativeLayoutAssets(asset,'https://sudipdas.is-a.dev','enchanted-forest'),/NATIVE_LAYOUT_CONTRACT_MISSING/);
});

test('native layout manifest pins exact adapter bytes for all 17 accessible themes',async()=>{
 const contract=JSON.parse((await file('webstudio/native-layout-contract.json')).toString());
 assert.equal(contract.schema,'webstudio-native-layout-contract/1');
 assert.equal(contract.shellPreserved,true);
 assert.equal(contract.productionApprovalSeparate,true);
 assert.equal(contract.visitorThemeCount,17);
 assert.deepEqual(contract.themeIds,NATIVE_LAYOUT_IDS);
 for(const [type,path] of [['css','personal-native-worlds-v1.css'],['js','personal-native-worlds-v1.js']]){
  const content=await file(path);
  assert.equal(content.length,contract.assets[type].bytes);
  assert.equal(createHash('sha256').update(content).digest('hex'),contract.assets[type].sha256);
 }
});

test('public site keeps the original seven themes until owner D1 authorizes new layouts',async()=>{
 const [source,registry,library]=await Promise.all([
 file('index.html'),file('personal-native-worlds-v1.js'),file('personal-theme-library.js')]);
 const markup=source.toString(),script=registry.toString(),gallery=library.toString();
 assert.match(markup,/<body class="ws-parity" data-theme="neon-studio" data-approved-theme="neon-studio">/);
 assert.ok(!markup.includes('data-ws-live-native-approved="true"'));
 assert.ok(script.includes("body.dataset.wsCatalogRelease:null"));
 assert.ok(script.includes("eligible.length!==1"));
 assert.ok(gallery.includes("...EXTRA.map(t=>t.id)"));
 assert.ok(gallery.includes("EXTRA.length>NATIVE_IDS.length"));
 assert.ok(gallery.includes("String(IDS.length)"));
 const on=renderNativePortfolio(markup,'enchanted-forest');
 assert.ok(on.includes('data-ws-live-native-approved="true"'));
 assert.ok(on.includes('data-ws-catalog-release="enchanted-forest"'));
 assert.ok(on.includes('data-theme="neon-studio" data-approved-theme="neon-studio"'));
 assert.ok(!on.includes('data-theme="enchanted-forest"'));
 assert.ok(!on.includes('<body class="ws-portable"'));
});

test('all ten catalog approvals preserve original visitor HTML, quick hub, data and user choice',async()=>{
 const original=(await file('index.html')).toString();
 const shell=['id="navlinks"','id="theme-select"','id="language-select"','id="projects"',
  'id="experience"','id="private-details"','personal-quick-hub-v2.js',
  'personal-theme-library.js','sudip-das-portrait.jpg'];
 for(const id of NATIVE_LAYOUT_IDS){
  const approved=renderNativePortfolio(original,id);
  assert.ok(approved.includes('data-ws-live-native-approved="true"'));
  assert.ok(approved.includes('data-ws-catalog-release="'+id+'"'));
  assert.ok(approved.includes('data-theme="neon-studio" data-approved-theme="neon-studio"'));
  assert.equal(approved.includes('data-theme="'+id+'"'),false);
  for(const marker of shell)assert.ok(approved.includes(marker),id+' lost '+marker);
  assert.equal(approved.replace(' data-ws-live-native-approved="true" data-ws-catalog-release="'+id+'"',''),original,
   'no visitor data, menu, section, theme script or content change permitted');
 }
});

test('all ten catalog-approved themes are exposed only in preview; LIVE remains one-release gated',async()=>{
 const preview=(await file('personal-native-preview-registry-v1.js')).toString();
 const live=(await file('personal-native-worlds-v1.js')).toString();
 const gallery=(await file('personal-theme-library.js')).toString();
 assert.match(live,/body\?\.dataset\.wsLiveNativeApproved==='true'\?body\.dataset\.wsCatalogRelease:null/);
 assert.match(live,/eligible\.length!==1/);
 assert.match(preview,/body\?\.dataset\.wsPreviewOnly==='true'/);
 assert.match(preview,/definitions\.filter\(theme=>previewApproved\.includes\(theme\.id\)\)/);
 assert.match(preview,/themes:Object\.freeze\(eligible\)/);
 assert.match(gallery,/EXTRA\.length>NATIVE_IDS\.length/);
 assert.match(gallery,/\.\.\.EXTRA\.map\(t=>t\.id\)/);
});

test('runtime: seven original options persist; preview catalog adds all ten; LIVE adds only one',async()=>{
 const liveScript=(await file('personal-native-worlds-v1.js')).toString();
 const previewScript=(await file('personal-native-preview-registry-v1.js')).toString();
 const legacy=['orbit','editorial','terminal','aurora-peak','neon-studio','design-2','bento'];
 const run=(script,dataset,preview=false)=>{
  const events=[];
  const select={
   value:'neon-studio',options:legacy.map(value=>({value})),
   add(option){this.options.push(option)},
   dispatchEvent(ev){events.push(ev.type)}
  };
  const valid=new Set(['navlinks','language-select','projects','experience',
   'private-details','ws-visitor-quick-panel','ws-visitor-quick-open']);
  const document={
   body:{dataset:{approvedTheme:'neon-studio',...dataset},
    classList:{contains:term=>term==='ws-parity'}},
   getElementById:id=>id==='theme-select'?select:valid.has(id)?{}:null,
   createElement:()=>({value:'',textContent:''})
  };
  const window={PORTFOLIO_PREVIEW_MODE:preview};
  runInNewContext(script,{window,document,Event:class {constructor(type){this.type=type}}});
  return {list:select.options.map(x=>x.value),selected:select.value,
   registered:window.WebStudioNativeWorlds?.ids||[],events};
 };
 const original=run(liveScript,{});
 assert.deepEqual(original.list,legacy);assert.deepEqual(original.registered,[]);
 const unapproved=run(liveScript,{wsCatalogRelease:'enchanted-forest'});
 assert.deepEqual(unapproved.list,legacy);
 const approved=run(liveScript,{wsLiveNativeApproved:'true',wsCatalogRelease:'enchanted-forest'});
 assert.deepEqual(approved.list,[...legacy,'enchanted-forest']);
 assert.deepEqual([...approved.registered],['enchanted-forest']);
 assert.equal(approved.selected,'neon-studio');
 assert.deepEqual(approved.events,[]);
 const forged=run(liveScript,{wsLiveNativeApproved:'true',wsCatalogRelease:'../../invalid'});
 assert.deepEqual(forged.list,legacy);
 const staged=run(liveScript,{wsPreviewAvailableTheme:'prism-tide'},true);
 assert.deepEqual(staged.list,[...legacy,'prism-tide']);
 const all=run(previewScript,{wsPreviewOnly:'true',
  wsPreviewAvailableThemes:'cosmic-aurora,noir-atelier,prism-tide,kinetic-pop,emerald-sanctuary,holo-future,aether-canvas,enchanted-forest,chrono-bloom,velvet-singularity',
  wsPreviewAvailableTheme:'velvet-singularity'},true);
 assert.deepEqual(all.list,[...legacy,'cosmic-aurora','noir-atelier','prism-tide','kinetic-pop',
  'emerald-sanctuary','holo-future','aether-canvas','enchanted-forest','chrono-bloom','velvet-singularity']);
 assert.deepEqual([...all.registered],['cosmic-aurora','noir-atelier','prism-tide','kinetic-pop',
  'emerald-sanctuary','holo-future','aether-canvas','enchanted-forest','chrono-bloom','velvet-singularity']);
 assert.equal(all.selected,'neon-studio','approved homepage default is never silently replaced');
});
// Guard against deployment with an unchanged URL and stale cached native registry.
test('native layout manifest version and loaded JS are synchronized after theme approval',async()=>{
 const html=await file('index.html');
 const contract=JSON.parse((await file('webstudio/native-layout-contract.json')).toString());
 const registry=await file('personal-native-worlds-v1.js');
 assert.equal(contract.version,'1.1.0');
 assert.ok(html.toString().includes('personal-native-worlds-v1.js?v=1.1.0'));
 assert.equal(contract.assets.js.bytes,Buffer.byteLength(registry));
 assert.equal(contract.assets.js.sha256,createHash('sha256').update(registry).digest('hex'));
});

// Include the unified project explorer and PROJECT EVIDENCE / 04 regression suite in the Pages build gate.
await import('./verify-unified-project-explorer.test.mjs');
