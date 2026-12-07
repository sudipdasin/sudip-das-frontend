import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {selectedPreview,renderOwnerPreview} from '../shared/owner-host-preview-state.mjs';
import {defaultPersonalBundle} from '../shared/personal-release-contract.mjs';

const original=await readFile(new URL('../index.html',import.meta.url),'utf8');
const javascript=await readFile(new URL('../personal-native-preview-effects-v1.js',import.meta.url),'utf8');
const stylesheet=await readFile(new URL('../personal-native-preview-effects-v1.css',import.meta.url),'utf8');
const stageRevision=1796608850198;
const staged=Object.freeze({...defaultPersonalBundle('velvet-singularity'),
 backgroundId:'scene',effect:'glow',shaderId:'obsidian-glass',motion:'system'});
function database(bundle=staged){
 return {prepare(sql){return {bind(scope){
  assert.equal(scope,'webstudio:owner:preview');
  return {first:async()=>sql.includes('ws_owner_personal_release_v1')?
   {bundle_json:JSON.stringify(bundle),revision:stageRevision,approval_state:'staged'}:
   {theme_id:'velvet-singularity',updated_at_ms:stageRevision}};
 }}}};
}
test('owner D1 stage transmits full validated FX/shader selections, not just theme name',async()=>{
 const selected=await selectedPreview(database());
 assert.equal(selected.themeId,'velvet-singularity');
 assert.equal(selected.revision,stageRevision);
 assert.equal(selected.bundle.effect,'glow');
 assert.equal(selected.bundle.shaderId,'obsidian-glass');
 const html=renderOwnerPreview(original,selected);
 for(const marker of [
  'data-ws-preview-only="true"',
  'data-ws-preview-effect="glow"',
  'data-ws-preview-shader="obsidian-glass"',
  'data-ws-preview-motion="system"',
  'data-ws-preview-world="scene"',
  'personal-native-preview-effects-v1.js',
  'personal-native-preview-effects-v1.css'
 ])assert.ok(html.includes(marker),'missing complete preview preset '+marker);
 assert.ok(html.includes('data-theme="neon-studio" data-approved-theme="neon-studio"'),
  'owner original selection stays unchanged');
 assert.ok(!html.includes('data-ws-live-native-approved'),
  'staging cannot silently authorize a live theme');
});
test('no stage never loads preview shaders, and source live homepage remains byte-identical',()=>{
 const html=renderOwnerPreview(original,null);
 assert.ok(!html.includes('personal-native-preview-effects-v1.js'));
 assert.ok(!html.includes('data-ws-preview-effect='));
 assert.ok(!original.includes('personal-native-preview-effects-v1.js'));
 assert.ok(!original.includes('data-ws-preview-only='));
});
test('inconsistent or malformed D1 effects are fail-closed',async()=>{
 assert.equal(await selectedPreview(database({...staged,shaderId:'arbitrary-external'})),null);
 const invalid={themeId:'velvet-singularity',revision:stageRevision,
  bundle:{...staged,effect:'javascript:alert(1)'}};
 assert.throws(()=>renderOwnerPreview(original,invalid),/Unsupported effect/);
});
function runAdapter(host='sudip-das-frontend.pages.dev',mode=true){
 const handlers={};
 const body={dataset:{
  wsPreviewOnly:'true',wsPreviewAvailableTheme:'velvet-singularity',
  wsPreviewEffect:'glow',wsPreviewShader:'none',wsPreviewMotion:'system',
  theme:'neon-studio'
 },classList:{contains:x=>x==='ws-parity'}};
 const select={value:'neon-studio',addEventListener:(name,cb)=>{handlers[name]=cb}};
 const window={PORTFOLIO_PREVIEW_MODE:mode,addEventListener(){}};
 const document={body,getElementById:id=>id==='theme-select'?select:null};
 const context={window,document,location:{hostname:host},
  queueMicrotask:fn=>fn(),cancelAnimationFrame(){},performance:{now:()=>0}};
 runInNewContext(javascript,context);
 return {window,body,select,change:()=>handlers.change?.()};
}
test('browser adapter applies only visitor-selected preview stage; never changes legacy themes',()=>{
 const testPage=runAdapter();
 assert.equal(testPage.body.dataset.wsPreviewActive,'false');
 assert.equal(testPage.window.WebStudioNativePreviewEffects.effect,'glow');
 assert.equal(testPage.body.dataset.wsPreviewShaderStatus,'inactive');
 testPage.select.value='velvet-singularity';
 testPage.body.dataset.theme='velvet-singularity';testPage.change();
 assert.equal(testPage.body.dataset.wsPreviewActive,'true');
 assert.equal(testPage.body.dataset.wsPreviewShaderStatus,'not-selected');
 testPage.select.value='orbit';testPage.body.dataset.theme='orbit';testPage.change();
 assert.equal(testPage.body.dataset.wsPreviewActive,'false');
});
test('native adapter refuses live domain and preview gate disabled',()=>{
 for(const [host,mode] of [['sudipdas.is-a.dev',true],
  ['sudip-das-frontend.pages.dev',false]]){
  const page=runAdapter(host,mode);
  assert.equal(page.window.WebStudioNativePreviewEffects,undefined);
  assert.equal(page.body.dataset.wsPreviewActive,undefined);
 }
});
test('shader payload uses reviewed first-party source, bounded WebGL2 and reduced-motion',async()=>{
 const catalog=JSON.parse(await readFile(new URL('../webstudio/v4-stage-shaders.json',import.meta.url),'utf8'));
 const ids=catalog.shaders.map(x=>x.id);
 assert.equal(catalog.schema,'webstudio-compiled-preview-shaders/1');
 assert.equal(ids.length,7);
 assert.ok(ids.includes('obsidian-glass'));
 assert.match(javascript,/fetch\('\/webstudio\/v4-stage-shaders\.json'/);
 assert.match(javascript,/getContext\('webgl2'/);
 assert.match(javascript,/prefers-reduced-motion: reduce/);
 assert.match(javascript,/gl\.getError\(\)/);
 assert.match(javascript,/location\.hostname!=='sudip-das-frontend\.pages\.dev'/);
 assert.ok(!/\beval\s*\(|new Function\s*\(/.test(javascript));
 assert.match(stylesheet,/data-ws-preview-active="true"/);
 assert.match(stylesheet,/pointer-events:none/);
 assert.match(stylesheet,/forced-colors:active/);
});
