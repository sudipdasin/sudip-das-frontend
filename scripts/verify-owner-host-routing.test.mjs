import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {onRequest as homepage} from '../functions/index.js';
import {onRequest as liveStatus} from '../functions/api/webstudio-live-status.js';
import {PREVIEW_HOST,LIVE_HOST,selectedPreview,renderOwnerPreview} from '../shared/owner-host-preview-state.mjs';
import {HOSTS,OWNER_ORIGIN} from '../shared/live-release-state.mjs';
import {defaultPersonalBundle} from '../shared/personal-release-contract.mjs';
const original=await readFile(new URL('../index.html',import.meta.url),'utf8');
const previewURL='https://sudip-das-frontend.pages.dev/';
const liveURL='https://sudipdas.is-a.dev/';
const content=()=>new Response(original,{headers:{'Content-Type':'text/html; charset=utf-8'}});
const assets={fetch:async()=>content()};
const revision=1796595271085;
const staging=(theme='enchanted-forest',rev=revision,selectedRevision=rev)=>({
 prepare(sql){return {bind(scope){assert.equal(scope,'webstudio:owner:preview');
  return {first:async()=>sql.includes('ws_owner_personal_release_v1')?
   {bundle_json:JSON.stringify(defaultPersonalBundle(theme)),revision:rev,approval_state:'staged'}:
   {theme_id:theme,updated_at_ms:selectedRevision}}}}}
});
test('only the owner-designated Pages root is PREVIEW; custom domain is LIVE',()=>{
 assert.equal(PREVIEW_HOST,'sudip-das-frontend.pages.dev');
 assert.equal(LIVE_HOST,'sudipdas.is-a.dev');
 assert.deepEqual([...HOSTS],['sudipdas.is-a.dev']);
 assert.equal(OWNER_ORIGIN,'https://webstudio-live.webstudio-admin.pages.dev');
});
test('Pages root renders approved preview candidate without touching production D1 or replacing native portfolio',async()=>{
 let liveCalls=0;
 const env={ASSETS:assets,WS_DB:staging(),WS_LIVE_DB:{prepare(){liveCalls++;throw Error('PREVIEW_MUST_NOT_READ_LIVE')}}};
 const r=await homepage({request:new Request(previewURL),env});
 assert.equal(r.status,200);assert.equal(r.headers.get('X-WebStudio-Environment'),'preview');
 assert.match(r.headers.get('X-Robots-Tag'),/noindex/);
 assert.equal(r.headers.get('X-WebStudio-Preview-Theme'),'enchanted-forest');
 const html=await r.text();
 for(const marker of ['id="navlinks"','id="language-select"','id="theme-select"',
 'id="projects"','id="experience"','id="private-details"',
 'personal-quick-hub-v2.js','personal-native-worlds-v1.js']){
  assert.ok(html.includes(marker),'native portfolio lost '+marker);
 }
 assert.match(html,/data-ws-preview-only="true"/);
 assert.match(html,/data-ws-preview-available-theme="enchanted-forest"/);
 assert.match(html,/window\.PORTFOLIO_PREVIEW_MODE=true/);
 assert.ok(html.indexOf('window.PORTFOLIO_PREVIEW_MODE=true')<
  html.indexOf('personal-native-worlds-v1.js'));
 assert.match(html,/data-theme="neon-studio" data-approved-theme="neon-studio"/);
 assert.doesNotMatch(html,/data-ws-live-native-approved|data-ws-catalog-release/);
 assert.equal(liveCalls,0,'the Pages preview cannot read the live registry');
 const head=await homepage({request:new Request(previewURL,{method:'HEAD'}),env});
 assert.equal(head.status,200);assert.equal(await head.text(),'');
});
test('without valid staging binding or matching D1 revisions Pages stays a safe preview of original content',async()=>{
 for(const db of [undefined,staging('enchanted-forest',revision+1,revision),{
  prepare(sql){return {bind(){return {first:async()=>sql.includes('ws_owner_personal_release_v1')?
   {revision,approval_state:'staged',bundle_json:'not-json'}:
   {theme_id:'enchanted-forest',updated_at_ms:revision}}}}}
 }]){
  const r=await homepage({request:new Request(previewURL),env:{ASSETS:assets,WS_DB:db}});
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
