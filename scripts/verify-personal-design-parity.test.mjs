import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {validatePersonalDesign,validatePersonalBundle,defaultPersonalBundle}
 from '../shared/personal-release-contract.mjs';
import {renderPersonalDesignHead,verifyPersonalDesignAssets} from '../shared/personal-design-bridge.mjs';
import {PRESENTATION_PATHS,verifyPersonalPresentationAssets} from '../shared/personal-presentation-runtime.mjs';
import {renderOwnerPreview} from '../shared/owner-host-preview-state.mjs';
import {renderNativePortfolio} from '../shared/live-release-state.mjs';

const design=Object.freeze({
 schema:'webstudio-personal-design/1',
 id:'velvet-custom',title:'Velvet Custom',description:'Cinematic reviewable styling',
 version:'1.0.0',runtimeSha256:'a'.repeat(64),font:'serif',layout:'editorial',motion:'subtle',radius:18,
 colors:{background:'#160a20',surface:'#30203a',ink:'#fff2e8',muted:'#cfbccb',
  accent:'#ff7aab',accent2:'#b493ff'}
});
const theme='velvet-singularity';
const bundle=validatePersonalBundle({...defaultPersonalBundle(theme),design,
 presentationRuntimeSha256:'b'.repeat(64)});
const data=(markup)=>markup.match(/<script type="application\/json" id="ws-personal-design-spec"[^>]*>(.*?)<\/script>/)?.[1];
test('strict design snapshot is included canonically in the approved release bundle',()=>{
 assert.equal(bundle.design.id,'velvet-custom');
 assert.equal(bundle.design.colors.accent,'#ff7aab');
 assert.deepEqual(validatePersonalBundle(bundle),bundle);
 for(const changed of [
  {...design,colors:{...design.colors,accent:'url(evil)'}},
  {...design,layout:'javascript:'},
  {...design,radius:123},
  {...design,unreviewedCSS:'body{display:none}'},
  {...design,colors:{...design.colors,extra:'#ffffff'}},
  {...design,title:'<script>alert(1)</script>'}
 ]){
  assert.throws(()=>validatePersonalDesign(changed));
 }
 const legacy=defaultPersonalBundle(theme);
 assert.equal('design' in legacy,false);
 assert.deepEqual(validatePersonalBundle(legacy),legacy);
});
test('preview and LIVE embed exactly the same validated design JSON and static runtime',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const preview=renderOwnerPreview(html,{themeId:theme,revision:1796627325289,bundle},theme);
 const live=renderNativePortfolio(html,theme,bundle);
 const p=data(preview),l=data(live);
 assert.ok(p&&l);
 assert.equal(p,l,'preview and production must consume identical canonical spec bytes');
 assert.deepEqual(JSON.parse(p),bundle.design);
 for(const target of [preview,live]){
  assert.match(target,/personal-design-parity-v1\.css\?v=1\.0\.0/);
  assert.match(target,/personal-design-parity-v1\.js\?v=1\.0\.0/);
  assert.match(target,/data-design-theme="velvet-singularity"/);
  assert.match(target,/id="projects"/);
  assert.match(target,/id="private-details"/);
 }
 assert.match(live,/data-ws-live-world="scene"/);
 assert.match(live,/data-ws-live-effect="none"/);
 assert.match(live,/personal-native-live-world-v1\.js/);
 assert.match(live,/personal-native-live-effects-v1\.js/);
 assert.match(live,/personal-native-live-effects-v1\.css/);
 assert.match(live,/personal-live-default-theme-v1\.js/);
 assert.doesNotMatch(html,/ws-personal-design-spec/);
 const original=renderNativePortfolio(html,theme,defaultPersonalBundle(theme));
 assert.doesNotMatch(original,/ws-personal-design-spec/);
});
test('markup injection is blocked: serialized design remains script-data only',()=>{
 const safe=renderPersonalDesignHead(design,theme);
 assert.match(safe,/type="application\/json"/);
 assert.doesNotMatch(safe,/eval\(|new Function\(|onclick=/);
 assert.throws(()=>renderPersonalDesignHead(design,'"><script>'),/INVALID_RELEASE_THEME_ID/);
 assert.throws(()=>renderPersonalDesignHead({...design,description:'</script>'},theme));
});
test('design runtime remains scoped to approved theme and supports mobile and reduced motion',async()=>{
 const script=await readFile(new URL('../personal-design-parity-v1.js',import.meta.url),'utf8');
 const css=await readFile(new URL('../personal-design-parity-v1.css',import.meta.url),'utf8');
 assert.match(script,/body\.dataset\.wsPreviewAvailableTheme===key/);
 assert.match(script,/body\.dataset\.wsCatalogRelease===key/);
 assert.match(script,/body\.dataset\.theme===key/);
 assert.match(script,/MutationObserver/);
 assert.doesNotMatch(script,/fetch\s*\(|XMLHttpRequest|localStorage|eval\s*\(|new Function/);
 assert.match(css,/data-ws-personal-design-active="true"/);
 assert.match(css,/@media\(max-width:760px\)/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
 assert.match(css,/--ws-design-hero-cols/);
});

test('pinned adapter proof accepts exact JS/CSS bytes and fails changed runtime',async()=>{
 const js=await readFile(new URL('../personal-design-parity-v1.js',import.meta.url),'utf8');
 const css=await readFile(new URL('../personal-design-parity-v1.css',import.meta.url),'utf8');
 const sha=createHash('sha256').update(js+'\n'+css).digest('hex');
 const assets={fetch:async(req)=>{
  const body=new URL(req.url).pathname.endsWith('.js')?js:css;
  return new Response(body,{headers:{'Content-Type':req.url.endsWith('.js')?
   'application/javascript':'text/css'}});
 }};
 assert.equal(await verifyPersonalDesignAssets(assets,'https://sudipdas.is-a.dev',sha),true);
 await assert.rejects(verifyPersonalDesignAssets(assets,'https://sudipdas.is-a.dev','f'.repeat(64)),
  /DESIGN_ADAPTER_SHA_MISMATCH/);
 const broken={fetch:async(req)=>new Response('not installed',{status:404})};
 await assert.rejects(verifyPersonalDesignAssets(broken,'https://sudipdas.is-a.dev',sha),
  /DESIGN_ADAPTER_MISSING/);
});

test('presentation-source fingerprint pins eight exact original world/shader/effect assets',async()=>{
 const files=await Promise.all(PRESENTATION_PATHS.map(path=>
  readFile(new URL('..'+path,import.meta.url),'utf8')));
 const sha=createHash('sha256').update(files.join('\n')).digest('hex');
 const fake={fetch:async(req)=>{
  const index=PRESENTATION_PATHS.indexOf(new URL(req.url).pathname);
  if(index<0)return new Response('not found',{status:404});
  const path=PRESENTATION_PATHS[index];
  const mime=path.endsWith('.js')?'application/javascript':
   path.endsWith('.css')?'text/css':'application/json';
  return new Response(files[index],{headers:{'Content-Type':mime}});
 }};
 assert.equal(await verifyPersonalPresentationAssets(fake,'https://sudipdas.is-a.dev',sha),true);
 assert.equal(await verifyPersonalPresentationAssets(fake,'https://sudip-das-frontend.pages.dev',sha),true);
 await assert.rejects(
  verifyPersonalPresentationAssets(fake,'https://sudipdas.is-a.dev','f'.repeat(64)),
  /PRESENTATION_SHA_CHANGED/);
 await assert.rejects(
  verifyPersonalPresentationAssets(fake,'https://attacker.example',sha),
  /PRESENTATION_HOST_NOT_ALLOWED/);
});
test('live artwork and shader engines are protected by separate LIVE approval, not preview staging',async()=>{
 const [liveWorld,liveFx,previewFx,defaultScript]=await Promise.all([
  readFile(new URL('../personal-native-live-world-v1.js',import.meta.url),'utf8'),
  readFile(new URL('../personal-native-live-effects-v1.js',import.meta.url),'utf8'),
  readFile(new URL('../personal-native-preview-effects-v1.js',import.meta.url),'utf8'),
  readFile(new URL('../personal-live-default-theme-v1.js',import.meta.url),'utf8')
 ]);
 for(const s of [liveWorld,liveFx,defaultScript]){
  assert.match(s,/sudipdas\.is-a\.dev/);
  assert.match(s,/wsLiveNativeApproved/);
  assert.match(s,/PORTFOLIO_PREVIEW_MODE/);
 }
 assert.match(liveFx,/pinnedObsidianFragment/);
 assert.match(previewFx,/pinnedObsidianFragment/);
 assert.match(liveFx,/v4-stage-shaders\.json/);
 assert.match(defaultScript,/wsLiveOpenedTheme/);
 assert.doesNotMatch(liveFx,/localStorage|eval\s*\(|new Function/);
});
