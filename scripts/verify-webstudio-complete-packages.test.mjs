import test from 'node:test';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {dirname,resolve,join} from 'node:path';
import {RELEASE_THEMES} from '../shared/personal-release-contract.mjs';
const here=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFile(join(here,p),'utf8');
const hash=x=>createHash('sha256').update(x).digest('hex');
const ids=Object.keys(RELEASE_THEMES);
test('exactly ten complete, distinct original WebStudio theme documents with native dependencies',async()=>{
 assert.equal(ids.length,10);
 const designs=[];
 for(const id of ids){
  const p='webstudio/complete-themes/'+id+'/index.html';
  const html=await read(p),m=JSON.parse(await read('webstudio/complete-themes/'+id+'/package.json'));
  assert.match(html,/^<!doctype html>/);
  assert.ok(html.includes('<body class="ws-portable" data-theme="'+id+'"'));
  assert.doesNotMatch(html,/<body class="ws-parity"/);
  const design=html.match(/--bg:\s*(#[a-fA-F0-9]{3,8})/)?.[1];
  assert.ok(design);designs.push(design);
  for(const marker of ['id="ws-hero-title"','id="ws-native-scene"','id="ws-forest-plugin"',
   'id="ws-motion-toggle"','id="ws-sound-toggle"','id="ws-package-client"',
   '<style>','<script>','LinWin','Tux Steward','iVivid','sudip-das-portrait.jpg',
   'https://github.com/sudipdasin/LinWin']){
    assert.ok(html.includes(marker),id+' missing '+marker);
  }
  assert.equal(m.schema,'webstudio-embedded-complete-theme/1');
  assert.equal(m.themeId,id);assert.equal(m.assetsEmbedded,true);
  assert.equal(m.standaloneNative,true);assert.equal(m.production,false);
  assert.equal(m.htmlSha256,hash(html));
  assert.equal(m.htmlBytes,(await stat(join(here,p))).size);
  for(const background of RELEASE_THEMES[id]){
   assert.ok(html.includes('data-forest-choice="'+background+'"'),id+' missing '+background);
  }
 }
 assert.equal(new Set(designs).size,10,'every installed native package must keep a distinct visual background palette');
});
test('unified package manifest accurately hashes every complete independent artifact',async()=>{
 const m=JSON.parse(await read('webstudio/complete-themes/catalog.json'));
 assert.equal(m.schema,'webstudio-native-complete-catalog/1');
 assert.equal(m.count,10);assert.equal(m.production,false);
 assert.deepEqual(m.packages.map(x=>x.id),ids);
 for(const x of m.packages){
  const html=await read('webstudio/complete-themes/'+x.id+'/index.html');
  assert.equal(hash(html),x.sha256);
  assert.equal(Buffer.byteLength(html),x.bytes);
  assert.equal(x.dependenciesEmbedded,true);
 }
});
test('preview root applies staged native layout to ORIGINAL personal portfolio without losing panels',async()=>{
 const [root,state,status,original,css,registry]=await Promise.all([
  read('functions/index.js'),read('shared/complete-theme-state.mjs'),
  read('functions/api/webstudio-package-status.js'),read('index.html'),
  read('personal-native-worlds-v1.css'),read('personal-native-worlds-v1.js')]);
 assert.ok(root.includes('renderPackage('));
 assert.ok(root.includes('readSelection(request,{db:env.WS_DB})'));
 assert.doesNotMatch(root,/fallBack\(\)|renderStandalone|ws-portable/);
 assert.ok(state.includes('PREVIEW_D1_SELECTION_UNVERIFIED'));
 assert.ok(state.includes('NATIVE_SITE_SHELL_NOT_VERIFIED')||state.includes('PREVIEW_SHELL_INTEGRITY_FAILED'));
 assert.ok(state.includes("'X-WebStudio-Package-Mode':'native-layout-preserved'"));
 assert.ok(status.includes('shellPreserved:true'));
 assert.ok(status.includes('mode:\'native-layout\''));
 assert.ok(status.includes("crypto.subtle.digest('SHA-256'"));
 assert.ok(status.includes('PACKAGE_DIGEST_MISMATCH'));
 for(const marker of ['id="navlinks"','id="theme-select"','id="language-select"',
 'id="experience"','id="private-details"','personal-quick-hub-v2.js']){
  assert.ok(original.includes(marker),'original visitor data/controls missing '+marker);
 }
 assert.equal((original.match(/<body class="ws-parity"/g)||[]).length,1);
 for(const id of ids){
  assert.ok(css.includes('data-theme="'+id+'"'),'missing native CSS layout '+id);
  assert.ok(registry.includes('"'+id+'"'),'missing native selector '+id);
 }
});
test('staged preview adds native theme to selector but never auto-takes over the owner website',async()=>{
 const {readSelection,renderPackage,PREVIEW_ORIGIN}=await import('../shared/complete-theme-state.mjs');
 const {defaultPersonalBundle}=await import('../shared/personal-release-contract.mjs');
 const original=await read('index.html'),id='enchanted-forest',revision=1796595271085;
 const db={prepare(sql){return{bind(scope){assert.equal(scope,'webstudio:owner:preview');
  return{first:async()=>sql.includes('ws_owner_theme_preview_selection_v2')?
   {theme_id:id,updated_at_ms:revision}:{
    bundle_json:JSON.stringify(defaultPersonalBundle(id)),revision,approval_state:'staged'}}}}}};
 const req=new Request(PREVIEW_ORIGIN+'/');
 const chosen=await readSelection(req,{db,fetcher:async()=>{throw Error('No Worker network fetch allowed')}});
 assert.equal(chosen.themeId,id);assert.equal(chosen.revision,revision);
 const assets={fetch:async()=>new Response(original,{headers:{'Content-Type':'text/html'}})};
 const page=await renderPackage(assets,req,chosen);
 assert.equal(page.status,200);
 assert.equal(page.headers.get('X-WebStudio-Shell-Preserved'),'true');
 assert.equal(page.headers.get('X-WebStudio-Package-Mode'),'native-layout-preserved');
 const body=await page.text();
 for(const marker of ['id="navlinks"','id="private-details"','id="theme-select"',
  'personal-quick-hub-v2.js','personal-theme-library.js','id="experience"']){
  assert.ok(body.includes(marker),'lost original site control '+marker);
 }
 assert.ok(body.includes('data-theme="neon-studio" data-approved-theme="neon-studio"'));
 assert.ok(body.includes('data-ws-preview-available-theme="enchanted-forest"'));
 assert.ok(body.includes('id="theme-select"')&&body.includes('personal-native-worlds-v1.js'),
  'staging cannot remove the native 17-theme selector');
 assert.doesNotMatch(body,/<body class="ws-portable"/);
 const expected=original.replace(
  '<body class="ws-parity" data-theme="neon-studio" data-approved-theme="neon-studio">',
  '<body class="ws-parity" data-theme="neon-studio" data-approved-theme="neon-studio" data-ws-preview-available-theme="enchanted-forest" data-ws-release-revision="'+revision+'" data-ws-release-state="verified" data-ws-preview-only="true">');
 assert.equal(body,expected,'only native theme attributes may change; all user data and panels intact');
});
test('production remains independently gated and preview scripts contain no auto-production publication',async()=>{
 const [root,contract,shader]=await Promise.all([
  read('functions/index.js'),read('shared/personal-release-contract.mjs'),
  read('webstudio/complete-theme-runtime/shader.js')]);
 assert.ok(root.includes("u.hostname!==PREVIEW_HOST"));
 assert.ok(contract.includes('webstudio-personal-bundle/1'));
 assert.doesNotMatch(shader,/github\.com\/(?:api|repos)|api\.cloudflare\.com|eval\s*\(/);
 assert.doesNotMatch(root,/git push|github\.com|deployments\/create/);
});

test('preview native layout contract pins exact public JS/CSS without exposing owner data',async()=>{
 const contract=JSON.parse(await read('webstudio/native-layout-contract.json'));
 assert.equal(contract.schema,'webstudio-native-layout-contract/1');
 assert.equal(contract.visitorThemeCount,17);
 assert.equal(contract.shellPreserved,true);
 assert.equal(contract.productionApprovalSeparate,true);
 assert.deepEqual(contract.themeIds,ids);
 for(const kind of ['js','css']){
  const part=contract.assets[kind],bytes=await readFile(join(here,part.path.slice(1)));
  assert.equal(bytes.length,part.bytes);
  assert.equal(hash(bytes),part.sha256);
 }
});

test('private preview stages exactly one additional theme without granting production access',async()=>{
 const [html,script,library]=await Promise.all([
  read('index.html'),read('personal-native-worlds-v1.js'),read('personal-theme-library.js')]);
 assert.match(html,/window.PORTFOLIO_PREVIEW_MODE=true/);
 assert.match(script,/body\?\.dataset\.wsPreviewAvailableTheme/);
 assert.match(script,/eligible\.length!==1/);
 assert.match(library,/\.\.\.EXTRA\.map\(t=>t\.id\)/);
 assert.match(library,/EXTRA\.length>1/);
 assert.doesNotMatch(html,/data-ws-live-native-approved="true"/);
});

// Guard against deployment with an unchanged URL and stale cached native registry.
test('native layout manifest version and loaded JS are synchronized after theme approval',async()=>{
 const html=await read('index.html');
 const contract=JSON.parse(await read('webstudio/native-layout-contract.json'));
 const registry=await read('personal-native-worlds-v1.js');
 assert.equal(contract.version,'1.1.0');
 assert.ok(html.toString().includes('personal-native-worlds-v1.js?v=1.1.0'));
 assert.equal(contract.assets.js.bytes,Buffer.byteLength(registry));
 assert.equal(contract.assets.js.sha256,hash(registry));
});

test('staged theme customizations remain inactive until the visitor chooses the same verified candidate and revision',async()=>{
 const sync=await read('webstudio/theme-preview-sync-v1.js');
 const page=await read('index.html');
 assert.ok(page.includes('webstudio/theme-preview-sync-v1.js?v=1.2.1'),
  'preview must bust the cached script when staging isolation is repaired');
 const start=sync.indexOf(' function applyActive(){');
 const end=sync.indexOf('\n function select(',start);
 assert.ok(start>=0&&end>start,'active-theme isolation function must be present');
 const applySource=sync.slice(start,end);
 assert.ok(sync.includes("addEventListener('change',applyActive)"),
  'changing the original theme selector must update staged customizations');
 assert.equal((sync.match(/body\.dataset\.wsPreviewSelected=id/g)||[]).length,1,
  'staging must not set global legacy theme overlays outside the active guard');
 const previewCss=await read('webstudio/theme-preview-sync-v1.css');
 assert.match(previewCss,/body\.ws-parity\[data-ws-preview-selected\]/);
 function exercise(theme,available='enchanted-forest',rev='101'){
  const applied=[],properties=new Map();
  const body={dataset:{theme,wsPreviewAvailableTheme:available,wsReleaseRevision:rev},
   style:{setProperty:(key,value)=>properties.set(key,value),
    removeProperty:key=>properties.delete(key)}};
  const html={dataset:{}};
  const context={body,id:'enchanted-forest',revision:101,
   activeRelease:{backgroundId:'firefly-glade',effect:'glow',motion:'on',
    shaderId:'aurora-curtain',plugins:['theme','hero']},
   document:{documentElement:html},
   window:{WebStudioShaderStage:{apply:(...args)=>applied.push(args)}}};
  runInNewContext(applySource+'\napplyActive();',context);
  return {body,html,applied,properties};
 }
 for(const [name,theme,available,rev] of [
  ['original','neon-studio','enchanted-forest','101'],
  ['another original','editorial','enchanted-forest','101'],
  ['unapproved candidate','enchanted-forest','chrono-bloom','101'],
  ['outdated revision','enchanted-forest','enchanted-forest','100']]){
  const result=exercise(theme,available,rev);
  assert.equal(result.body.dataset.wsPreviewSelected,undefined,name);
  assert.equal(result.html.dataset.wsPreviewSelected,undefined,name);
  assert.equal(result.properties.size,0,name);
  assert.equal(result.body.dataset.wsEffect,undefined,name);
  assert.equal(JSON.stringify(result.applied),JSON.stringify([['none','off']]),name);
 }
 const active=exercise('enchanted-forest');
 assert.equal(active.body.dataset.wsPreviewSelected,'enchanted-forest');
 assert.equal(active.html.dataset.wsPreviewSelected,'enchanted-forest');
 assert.equal(active.body.dataset.wsEffect,'glow');
 assert.equal(active.body.dataset.wsMotion,'on');
 assert.equal(active.properties.get('--stage-art'),
  'url("/webstudio/v4-backgrounds/enchanted-forest/firefly-glade.svg")');
 assert.equal(JSON.stringify(active.applied),JSON.stringify([['aurora-curtain','on']]));
});
