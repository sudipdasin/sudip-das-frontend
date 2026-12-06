import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,webcrypto} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {dirname,resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {active,verifiedPackage,verifyDependencies,renderPackage,releaseID,digest} from '../shared/live-release-state.mjs';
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
 assert.match(rootCode,/if\(live\.original\)return env\.ASSETS\.fetch\(request\)/);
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
 const html=renderPackage(original,v);
 assert.ok(html.includes('<body class="ws-portable" data-theme="velvet-singularity"'));
 assert.ok(html.includes('data-ws-live="true"'));
 assert.ok(html.includes('data-ws-release-world="scene"'));
 assert.ok(html.includes('/webstudio/immutable/velvet-singularity/'+m.htmlSha256+'/native-plugins.js'));
 assert.ok(!html.includes('<body class="ws-parity"'));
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
