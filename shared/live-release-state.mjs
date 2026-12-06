/* Production state is a separate, append-only, owner-published D1 registry.
 * The public website may only READ the live pointer and immutable versions.
 * Original production homepage is the safe default until explicitly activated.
 */
import {validatePersonalBundle} from './personal-release-contract.mjs';
export const LIVE_SCHEMA='webstudio-personal-live-state/1';
export const LIVE_STATUS='webstudio-personal-live-status/1';
export const LIVE_SCOPE='personal:production';
export const PROD_HOSTS=new Set(['sudipdas.is-a.dev','sudip-das-frontend.pages.dev']);
export const OWNER_ORIGIN='https://webstudio-v2.webstudio-admin.pages.dev';
export const ORIGINAL='original';
const HEX=/^[a-f0-9]{64}$/;
const asInt=x=>Number.isSafeInteger(x)&&x>0;
export async function hashHex(text){
 const bytes=typeof text==='string'?new TextEncoder().encode(text):text;
 const hash=await crypto.subtle.digest('SHA-256',bytes);
 return Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');
}
export const releaseSource=(revision,packageSha256,bundle)=>JSON.stringify({
 schema:'webstudio-personal-live-id/1',revision,packageSha256,bundle
});
export async function releaseId(revision,sha,bundle){
 return hashHex(releaseSource(revision,sha,validatePersonalBundle(bundle)));
}
export async function validateVersion(row){
 if(!row||!HEX.test(row.release_id||'')||!HEX.test(row.package_sha256||'')||
  !asInt(row.stage_revision)||!asInt(row.created_at_ms))
  throw Error('LIVE_VERSION_INVALID');
 let b;try{b=validatePersonalBundle(JSON.parse(row.bundle_json))}
 catch{throw Error('LIVE_RELEASE_BUNDLE_INVALID')}
 if(await releaseId(row.stage_revision,row.package_sha256,b)!==row.release_id)
  throw Error('LIVE_VERSION_HASH_MISMATCH');
 return Object.freeze({releaseId:row.release_id,revision:row.stage_revision,
  packageSha256:row.package_sha256,bundle:b,createdAt:row.created_at_ms});
}
export async function readCurrent(db){
 if(!db?.prepare)throw Error('LIVE_REGISTRY_NOT_BOUND');
 const p=await db.prepare('SELECT release_id,generation,changed_at_ms FROM ws_personal_live_pointer WHERE scope=?')
  .bind(LIVE_SCOPE).first();
 if(!p)return {original:true,generation:0,releaseId:ORIGINAL};
 if(!asInt(p.generation)||!asInt(p.changed_at_ms))throw Error('LIVE_POINTER_INVALID');
 if(p.release_id===ORIGINAL)return {original:true,generation:p.generation,releaseId:ORIGINAL,changedAt:p.changed_at_ms};
 if(!HEX.test(p.release_id||''))throw Error('LIVE_POINTER_INVALID');
 const v=await db.prepare('SELECT release_id,stage_revision,bundle_json,package_sha256,created_at_ms FROM ws_personal_live_versions WHERE release_id=?')
  .bind(p.release_id).first();
 const selected=await validateVersion(v);
 return {original:false,generation:p.generation,changedAt:p.changed_at_ms,...selected};
}
export const packagePath=id=>{
 if(!/^[a-z][a-z0-9-]{1,50}$/.test(id))throw Error('INVALID_PACKAGE_ID');
 return '/webstudio/complete-themes/'+id+'/';
};
export async function verifyStaticPackage(assets,origin,live){
 if(live?.original)throw Error('NO_ACTIVE_RELEASE');
 const folder=packagePath(live.bundle.themeId);
 const [manifest,doc]=await Promise.all([
  assets.fetch(new Request(origin+folder+'package.json')),
  assets.fetch(new Request(origin+folder+'index.html'))
 ]);
 if(!manifest.ok||!doc.ok||
  !(manifest.headers.get('content-type')||'').includes('json')||
  !(doc.headers.get('content-type')||'').includes('html'))
  throw Error('RELEASE_DEPENDENCIES_NOT_PRESENT');
 const info=await manifest.json();
 if(info?.schema!=='webstudio-embedded-complete-theme/1'||info.themeId!==live.bundle.themeId||
  info.standaloneNative!==true||info.assetsEmbedded!==true||info.production!==false||
  !HEX.test(info.htmlSha256||'')||!asInt(info.htmlBytes)||info.htmlBytes>2000000||
  info.htmlSha256!==live.packageSha256)throw Error('RELEASE_PACKAGE_MANIFEST_INVALID');
 const bytes=await doc.arrayBuffer();
 if(bytes.byteLength!==info.htmlBytes||
   await hashHex(bytes)!==info.htmlSha256)throw Error('RELEASE_PACKAGE_INTEGRITY_MISMATCH');
 const html=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
 const marker='<body class="ws-portable" data-theme="'+live.bundle.themeId+'"';
 if(!html.startsWith('<!doctype html>')||!html.includes(marker)||
  !html.includes('id="ws-package-client"')||!html.includes('id="ws-hero-title"')||
  html.includes('<body class="ws-parity"'))throw Error('RELEASE_NATIVE_LAYOUT_REQUIRED');
 return {html,marker,digest:info.htmlSha256,path:folder};
}
export function renderLivePackage(original,live){
 const b=live.bundle;
 const attrs=' data-ws-release-world="'+b.backgroundId+'"'+
  ' data-ws-release-effect="'+b.effect+'"'+
  ' data-ws-release-motion="'+b.motion+'"'+
  ' data-ws-release-shader="'+b.shaderId+'"'+
  ' data-ws-release-revision="'+live.revision+'"'+
  ' data-ws-release-plugins="'+b.plugins.join(',')+'"'+
  ' data-ws-release-elements="'+b.elements.join(',')+'"'+
  ' data-ws-live="true" data-ws-release-state="production"';
 return original.html.replace(original.marker,original.marker+attrs)
  .replace('</head>','<link rel="stylesheet" href="/webstudio/complete-theme-runtime/shader.css">'+
    '<link rel="stylesheet" href="/webstudio/complete-theme-runtime/native-plugins.css"></head>')
  .replace('</body></html>','<script defer src="/webstudio/complete-theme-runtime/shader.js"></script>'+
    '<script defer src="/webstudio/complete-theme-runtime/native-plugins.js"></script></body></html>');
}
