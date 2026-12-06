import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,webcrypto} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {dirname,resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {active,verifiedPackage,renderPackage,releaseID} from '../shared/live-release-state.mjs';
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
 const id=await releaseID(1796582010123,m.htmlSha256,b);
 const v={original:false,releaseId:id,generation:1,revision:1796582010123,bundle:b,packageSha256:m.htmlSha256};
 const origin='https://sudipdas.is-a.dev';
 const assets={fetch:async request=>{
  const pathname=new URL(request.url).pathname.replace(/^\//,'');
  const content=await file(pathname);
  return new Response(content,{headers:{'Content-Type':pathname.endsWith('.json')?'application/json':'text/html'}});
 }};
 const original=await verifiedPackage(assets,origin,v);
 assert.equal(original.sha,m.htmlSha256);
 const html=renderPackage(original,v);
 assert.ok(html.includes('<body class="ws-portable" data-theme="velvet-singularity"'));
 assert.ok(html.includes('data-ws-live="true"'));
 assert.ok(html.includes('data-ws-release-world="scene"'));
 assert.ok(html.includes('complete-theme-runtime/native-plugins.js'));
 assert.ok(!html.includes('<body class="ws-parity"'));
});
