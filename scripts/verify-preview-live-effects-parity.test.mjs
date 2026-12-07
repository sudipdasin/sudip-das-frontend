import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {defaultPersonalBundle,validatePersonalBundle} from '../shared/personal-release-contract.mjs';
import {renderOwnerPreview} from '../shared/owner-host-preview-state.mjs';
import {renderNativePortfolio} from '../shared/live-release-state.mjs';

const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
const [previewEffects,liveEffects,previewWorld,liveWorld,previewCSS,liveCSS,original]=await Promise.all([
 'personal-native-preview-effects-v1.js','personal-native-live-effects-v1.js',
 'personal-native-preview-world-v1.js','personal-native-live-world-v1.js',
 'personal-native-preview-effects-v1.css','personal-native-live-effects-v1.css',
 'index.html'
].map(read));
const normalizeSource=source=>source
 .replaceAll('body.dataset.wsPreviewOnly','body.dataset.$HOST_GATE')
 .replaceAll('body.dataset.wsLiveNativeApproved','body.dataset.$HOST_GATE')
 .replaceAll('body.dataset.wsPreviewAvailableTheme','body.dataset.$THEME')
 .replaceAll('body.dataset.wsCatalogRelease','body.dataset.$THEME')
 .replaceAll('body.dataset.wsPreviewEffect','body.dataset.$EFFECT')
 .replaceAll('body.dataset.wsLiveEffect','body.dataset.$EFFECT')
 .replaceAll('body.dataset.wsPreviewShader','body.dataset.$SHADER')
 .replaceAll('body.dataset.wsLiveShader','body.dataset.$SHADER')
 .replaceAll('body.dataset.wsPreviewMotion','body.dataset.$MOTION')
 .replaceAll('body.dataset.wsLiveMotion','body.dataset.$MOTION')
 .replaceAll('body.dataset.wsPreviewWorld','body.dataset.$WORLD')
 .replaceAll('body.dataset.wsLiveWorld','body.dataset.$WORLD')
 .replaceAll('window.WebStudioNativePreview','window.WebStudioNative')
 .replaceAll('window.WebStudioNativeLive','window.WebStudioNative')
 .replaceAll("location.hostname!=='sudip-das-frontend.pages.dev'","location.hostname!=='$HOST'")
 .replaceAll("location.hostname!=='sudipdas.is-a.dev'","location.hostname!=='$HOST'")
 .replaceAll('window.PORTFOLIO_PREVIEW_MODE!==true','window.PORTFOLIO_PREVIEW_MODE===$STATE')
 .replaceAll('window.PORTFOLIO_PREVIEW_MODE===true','window.PORTFOLIO_PREVIEW_MODE===$STATE')
 .replace(/\/\*[\s\S]*?\*\//g,'');
const normalizeCSS=source=>source
 .replaceAll('data-ws-preview-only="true"','data-ws-$HOST-GATE="true"')
 .replaceAll('data-ws-live-native-approved="true"','data-ws-$HOST-GATE="true"')
 .replaceAll('data-ws-preview-effect','data-ws-$EFFECT')
 .replaceAll('data-ws-live-effect','data-ws-$EFFECT')
 .replace(/\/\*[\s\S]*?\*\//g,'');
test('LIVE and Preview use byte-identical scene and shader/effect logic after host-specific guards',()=>{
 assert.equal(normalizeSource(previewEffects),normalizeSource(liveEffects),
  'reviewed shader rendering drifted across Preview and LIVE');
 assert.equal(normalizeSource(previewWorld),normalizeSource(liveWorld),
  'reviewed original world rendering drifted across Preview and LIVE');
 assert.equal(normalizeCSS(previewCSS),normalizeCSS(liveCSS),
  'world/effect styles drifted across Preview and LIVE');
 assert.match(liveCSS,/\[data-ws-live-effect="glow"\] \.hero-art/);
 assert.match(liveCSS,/\[data-ws-live-effect="glow"\] \.core/);
 assert.match(liveCSS,/\[data-ws-live-effect="gradient"\] \.hero/);
 assert.doesNotMatch(liveCSS,/data-ws-preview-effect=/);
});
test('LIVE owner-selected world/effect/shader/motion attributes are present and the original source shell is intact',()=>{
 const bundle=validatePersonalBundle({...defaultPersonalBundle('velvet-singularity'),
  backgroundId:'gravity-silk-stage',effect:'glow',shaderId:'obsidian-glass',
  motion:'on',presentationRuntimeSha256:'a'.repeat(64)});
 const preview=renderOwnerPreview(original,{themeId:bundle.themeId,revision:1796608850198,bundle});
 const live=renderNativePortfolio(original,bundle.themeId,bundle);
 for(const [kind,html,prefix] of [
  ['preview',preview,'data-ws-preview-'],
  ['live',live,'data-ws-live-']
 ]){
  for(const [field,value] of [
   ['world',bundle.backgroundId],['effect',bundle.effect],
   ['shader',bundle.shaderId],['motion',bundle.motion]
  ])assert.ok(html.includes(prefix+field+'="'+value+'"'),
    kind+' must use exact same '+field);
  for(const required of ['id="projects"','id="experience"','id="private-details"',
   'id="language-select"','id="theme-select"','id="navlinks"'])
   assert.ok(html.includes(required),kind+' stripped original content: '+required);
 }
 assert.match(live,/data-ws-live-native-approved="true"/);
 assert.match(live,/personal-native-live-effects-v1\.css/);
 assert.match(live,/personal-native-live-effects-v1\\.css\\?v=1\\.0\\.1/);
 assert.match(live,/personal-native-live-world-v1\.js/);
 assert.match(live,/personal-native-live-effects-v1\.js/);
 assert.match(live,/personal-live-default-theme-v1\.js/);
 assert.doesNotMatch(original,/personal-native-live-effects-v1\.js/);
 assert.doesNotMatch(preview,/data-ws-live-native-approved="true"/);
});
function smokeFx(code,{host='sudipdas.is-a.dev',mode=false,approved=true}={}){
 const calls={};
 const body={classList:{contains:x=>x==='ws-parity'},
  dataset:{wsLiveNativeApproved:approved?'true':'false',wsCatalogRelease:'velvet-singularity',
   wsLiveEffect:'glow',wsLiveShader:'none',wsLiveMotion:'system',theme:'neon-studio'}};
 const picker={value:'neon-studio',addEventListener:(name,cb)=>{calls[name]=cb}};
 const window={PORTFOLIO_PREVIEW_MODE:mode,addEventListener(){}};
 const document={body,getElementById:x=>x==='theme-select'?picker:null};
 runInNewContext(code,{document,window,location:{hostname:host},
  cancelAnimationFrame(){},queueMicrotask:cb=>cb(),performance:{now:()=>0}});
 return {window,body,picker,change:()=>calls.change?.()};
}
test('LIVE effect engine activates after visitor selects approved theme and deactivates for the original themes',()=>{
 const page=smokeFx(liveEffects);
 assert.equal(page.body.dataset.wsPreviewActive,'false');
 assert.equal(page.window.WebStudioNativeLiveEffects.effect,'glow');
 page.body.dataset.theme='velvet-singularity';
 page.picker.value='velvet-singularity';page.change();
 assert.equal(page.body.dataset.wsPreviewActive,'true');
 assert.equal(page.body.dataset.wsPreviewShaderStatus,'not-selected');
 page.body.dataset.theme='orbit';page.picker.value='orbit';page.change();
 assert.equal(page.body.dataset.wsPreviewActive,'false');
});
test('preview and non-approved LIVE domains cannot start LIVE effects',()=>{
 for(const env of [
  {host:'sudip-das-frontend.pages.dev'},
  {mode:true},
  {approved:false}
 ]){
  const page=smokeFx(liveEffects,env);
  assert.equal(page.window.WebStudioNativeLiveEffects,undefined);
  assert.equal(page.body.dataset.wsPreviewActive,undefined);
 }
});
