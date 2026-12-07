/* Read-only public production state; no active release leaves original site unchanged. */
import {validatePersonalBundle} from './personal-release-contract.mjs';
import {renderPersonalDesignHead} from './personal-design-bridge.mjs';
export const SCOPE='personal:production',ORIGINAL='original';
// The single owner-only Theme Manager handles preview stage and both live
// confirmations; its origin is the only allowed cross-origin status reader.
// The retired webstudio-live branch is a redirect, NOT an authorization client.
export const OWNER_ORIGIN='https://webstudio-v2.webstudio-admin.pages.dev';
// A public Pages project may serve two hostnames from the same Git build;
// only the owner's custom domain may read and render the LIVE D1 pointer.
export const HOSTS=new Set(['sudipdas.is-a.dev']);
export const STATUS_SCHEMA='webstudio-personal-live-status/1';
const HEX=/^[a-f0-9]{64}$/;
export const validInt=v=>Number.isSafeInteger(v)&&v>0;
export async function digest(input){
 const b=typeof input==='string'?new TextEncoder().encode(input):input;
 return [...new Uint8Array(await crypto.subtle.digest('SHA-256',b))]
  .map(x=>x.toString(16).padStart(2,'0')).join('');
}
export const releaseSeed=(revision,sha,runtimeSha,bundle)=>JSON.stringify({
 schema:'webstudio-personal-live-id/2',revision,packageSha256:sha,runtimeSha256:runtimeSha,
 bundle:validatePersonalBundle(bundle)});
export const releaseID=(revision,sha,runtimeSha,bundle)=>digest(releaseSeed(revision,sha,runtimeSha,bundle));
export async function checkedVersion(v){
 if(!v||!HEX.test(v.release_id||'')||!HEX.test(v.package_sha256||'')||
  !HEX.test(v.runtime_sha256||'')||!validInt(v.stage_revision)||!validInt(v.created_at_ms))throw Error('INVALID_VERSION');
 let bundle;try{bundle=validatePersonalBundle(JSON.parse(v.bundle_json))}
 catch{throw Error('INVALID_BUNDLE')}
 if(await releaseID(v.stage_revision,v.package_sha256,v.runtime_sha256,bundle)!==v.release_id)throw Error('CORRUPTED_VERSION');
 return {releaseId:v.release_id,revision:v.stage_revision,packageSha256:v.package_sha256,
  runtimeSha256:v.runtime_sha256,bundle,createdAt:v.created_at_ms};
}
export async function active(db){
 if(!db?.prepare)throw Error('LIVE_REGISTRY_UNAVAILABLE');
 const p=await db.prepare('SELECT release_id,generation,changed_at_ms FROM ws_personal_live_pointer WHERE scope=?')
  .bind(SCOPE).first();
 if(!p)return {original:true,releaseId:ORIGINAL,generation:0};
 if(!validInt(p.generation)||!validInt(p.changed_at_ms))throw Error('INVALID_POINTER');
 if(p.release_id===ORIGINAL)return {original:true,releaseId:ORIGINAL,generation:p.generation,changedAt:p.changed_at_ms};
 if(!HEX.test(p.release_id||''))throw Error('INVALID_POINTER');
 const row=await db.prepare('SELECT release_id,stage_revision,bundle_json,package_sha256,runtime_sha256,created_at_ms FROM ws_personal_live_versions WHERE release_id=?').bind(p.release_id).first();
 return {original:false,generation:p.generation,changedAt:p.changed_at_ms,...await checkedVersion(row)};
}
export const folder=(id,sha)=>{
 if(!/^[a-z][a-z0-9-]{1,49}$/.test(id)||!/^[a-f0-9]{64}$/.test(sha||''))
  throw Error('UNKNOWN_IMMUTABLE_PACKAGE');
 return '/webstudio/immutable/'+id+'/'+sha+'/';
};
export async function verifiedPackage(assets,origin,release){
 if(release.original)throw Error('NO_PACKAGE');
 const p=folder(release.bundle.themeId,release.packageSha256);
 const [m,h]=await Promise.all([
  assets.fetch(new Request(origin+p+'package.json')),
  assets.fetch(new Request(origin+p))]);
 if(!m.ok||!h.ok||!(m.headers.get('content-type')||'').includes('json')||
  !(h.headers.get('content-type')||'').includes('html'))throw Error('MISSING_PACKAGE');
 const info=await m.json();
 if(info?.schema!=='webstudio-embedded-complete-theme/1'||info.themeId!==release.bundle.themeId||
  info.standaloneNative!==true||info.assetsEmbedded!==true||info.production!==false||
  !HEX.test(info.htmlSha256||'')||info.htmlSha256!==release.packageSha256||
  !validInt(info.htmlBytes)||info.htmlBytes>2000000)throw Error('BAD_MANIFEST');
 const bytes=await h.arrayBuffer();
 if(bytes.byteLength!==info.htmlBytes||await digest(bytes)!==info.htmlSha256)throw Error('BAD_PACKAGE_HASH');
 const html=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
 const marker='<body class="ws-portable" data-theme="'+release.bundle.themeId+'"';
 if(!html.startsWith('<!doctype html>')||!html.includes(marker)||!html.includes('id="ws-package-client"')||
  !html.includes('id="ws-hero-title"')||html.includes('<body class="ws-parity"'))
  throw Error('NOT_ORIGINAL_THEME');
 return {html,marker,sha:info.htmlSha256};
}
export async function verifyDependencies(assets,origin,release){
 if(release?.original||!HEX.test(release?.runtimeSha256||''))throw Error('UNPINNED_RUNTIME');
 const base=folder(release.bundle.themeId,release.packageSha256);
 const m=await assets.fetch(new Request(origin+base+'runtime-manifest.json'));
 if(!m.ok||!(m.headers.get('content-type')||'').includes('json'))throw Error('RUNTIME_MANIFEST_MISSING');
 const manifestBytes=await m.arrayBuffer();
 if(manifestBytes.byteLength<150||manifestBytes.byteLength>8000||
   await digest(manifestBytes)!==release.runtimeSha256)throw Error('RUNTIME_MANIFEST_HASH_MISMATCH');
 const manifest=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(manifestBytes));
 const names=['shader.js','shader.css','native-plugins.js','native-plugins.css','v4-stage-shaders.json'];
 const markers=['ws-release-shader','#ws-release-shader','WebStudioNativeModules',
  'ws-native-shortcuts','webstudio-compiled-preview-shaders/1'];
 if(manifest?.schema!=='webstudio-immutable-runtime/1'||
   manifest.themeId!==release.bundle.themeId||manifest.packageSha256!==release.packageSha256||
   !manifest.files||Object.keys(manifest.files).sort().join('|')!==names.slice().sort().join('|'))
  throw Error('RUNTIME_MANIFEST_INVALID');
 for(let i=0;i<names.length;i++){
  const name=names[i],part=manifest.files[name];
  if(!HEX.test(part?.sha256||'')||!validInt(part?.bytes)||part.bytes>80000)
   throw Error('RUNTIME_FILE_INVENTORY_INVALID');
  const response=await assets.fetch(new Request(origin+base+name));
  if(!response.ok||(response.headers.get('content-type')||'').includes('text/html'))
   throw Error('IMMUTABLE_RUNTIME_FILE_MISSING');
  const bytes=await response.arrayBuffer();
  if(bytes.byteLength!==part.bytes||await digest(bytes)!==part.sha256)
   throw Error('IMMUTABLE_RUNTIME_TAMPERED');
  const source=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
  if(!source.includes(markers[i]))throw Error('IMMUTABLE_RUNTIME_STRUCTURE_MISMATCH');
 }
 return names.length;
}
export function renderPackage(p,release){
 const b=release.bundle;
 const runtime=folder(b.themeId,release.packageSha256);
 const attrs=' data-ws-release-world="'+b.backgroundId+'"'+
  ' data-ws-release-effect="'+b.effect+'"'+
  ' data-ws-release-shader="'+b.shaderId+'"'+
  ' data-ws-release-motion="'+b.motion+'"'+
  ' data-ws-release-revision="'+release.revision+'"'+
  ' data-ws-release-plugins="'+b.plugins.join(',')+'"'+
  ' data-ws-release-elements="'+b.elements.join(',')+'"'+
  ' data-ws-live="true" data-ws-release-state="production"';
 return p.html.replace(p.marker,p.marker+attrs)
  .replace('</head>','<link rel="stylesheet" href="'+runtime+'shader.css">'+
   '<link rel="stylesheet" href="'+runtime+'native-plugins.css"></head>')
  .replace('</body></html>','<script defer src="'+runtime+'shader.js"></script>'+
   '<script defer src="'+runtime+'native-plugins.js"></script></body></html>');
}

/* Catalog-only native theme release. The live pointer approves inventory and
 * must never override body data-theme or data-approved-theme on the user's site.
 * All original menus, content, plugins and panels remain unmodified.
 */
export const NATIVE_LAYOUT_IDS=Object.freeze([
 'cosmic-aurora','noir-atelier','prism-tide','kinetic-pop','emerald-sanctuary',
 'holo-future','aether-canvas','enchanted-forest','chrono-bloom','velvet-singularity'
]);
const nativeSet=new Set(NATIVE_LAYOUT_IDS);
const REQUIRED_SHELL=[
 '<body class="ws-parity" data-theme="neon-studio" data-approved-theme="neon-studio">',
 'id="navlinks"','id="language-select"','id="theme-select"',
 'id="projects"','id="experience"','id="private-details"',
 'src="personal-native-worlds-v1.js?v=1.1.0"',
 'href="personal-native-worlds-v1.css?v=1.0.0"',
 'src="webstudio-parity.js', 'src="personal-quick-hub-v2.js',
 'src="personal-theme-library.js'
];
export function assertNativeShell(html){
 if(typeof html!=='string'||!html.startsWith('<!doctype html>')||
  REQUIRED_SHELL.some(marker=>!html.includes(marker))||
  !html.includes('id="theme-select"')||
  html.includes('<body class="ws-portable"'))
  throw Error('NATIVE_SITE_SHELL_NOT_VERIFIED');
 return true;
}
export function renderNativePortfolio(html,themeId,bundle=null){
 assertNativeShell(html);
 if(!nativeSet.has(themeId))throw Error('UNKNOWN_NATIVE_LAYOUT');
 // A reviewed live release publishes an option into the existing theme
 // gallery; it must NEVER globally select the new layout or replace the
 // visitor's stored choice. Keep both original default theme attributes intact.
 // The existing native plugin/quick-panel can render the approved option when
 // and only when the visitor explicitly chooses it.
 const chosen=bundle?validatePersonalBundle(bundle):null;
 if(chosen&&chosen.themeId!==themeId)throw Error('LIVE_BUNDLE_THEME_MISMATCH');
 const cfg=chosen?
  ' data-ws-live-world="'+chosen.backgroundId+'"'+
  ' data-ws-live-effect="'+chosen.effect+'"'+
  ' data-ws-live-shader="'+chosen.shaderId+'"'+
  ' data-ws-live-motion="'+chosen.motion+'"'+
  ' data-ws-live-plugins="'+chosen.plugins.join(',')+'"'+
  ' data-ws-live-elements="'+chosen.elements.join(',')+'"':'';
 const rendered=html.replace(
  '<body class="ws-parity" data-theme="neon-studio" data-approved-theme="neon-studio">',
  '<body class="ws-parity" data-theme="neon-studio" data-approved-theme="neon-studio" data-ws-live-native-approved="true" data-ws-catalog-release="'+themeId+'"'+cfg+'>'
 );
 const sceneHead=chosen?
  '<link rel="stylesheet" href="/personal-native-live-effects-v1.css?v=1.0.0">'+
  '<script defer src="/personal-native-live-world-v1.js?v=1.0.0"></script>'+
  '<script defer src="/personal-native-live-effects-v1.js?v=1.0.0"></script>'+
  '<script defer src="/personal-live-default-theme-v1.js?v=1.0.0"></script>':'';
 const designHead=chosen?.design?renderPersonalDesignHead(chosen.design,themeId):'';
 const head=sceneHead+designHead;
 return head?rendered.replace('</head>',head+'</head>'):rendered;
}
export async function verifyNativeLayoutAssets(assets,origin,themeId){
 if(!nativeSet.has(themeId))throw Error('UNKNOWN_NATIVE_LAYOUT');
 const receipt=await assets.fetch(new Request(origin+'/webstudio/native-layout-contract.json'));
 if(!receipt.ok||!(receipt.headers.get('content-type')||'').includes('json'))
  throw Error('NATIVE_LAYOUT_CONTRACT_MISSING');
 const manifest=await receipt.json();
 if(manifest?.schema!=='webstudio-native-layout-contract/1'||
   manifest.version!=='1.1.0'||manifest.mode!=='native-layout'||
   manifest.shellPreserved!==true||manifest.originalPortfolioRequired!==true||
   manifest.productionApprovalSeparate!==true||manifest.legacyThemeCount!==7||
   manifest.visitorThemeCount!==17||
   JSON.stringify(manifest.themeIds)!==JSON.stringify(NATIVE_LAYOUT_IDS))
  throw Error('NATIVE_LAYOUT_CONTRACT_INVALID');
 for(const [type,expectedPath,marker,mime] of [
   ['css','/personal-native-worlds-v1.css','data-theme="'+themeId+'"','text/css'],
   ['js','/personal-native-worlds-v1.js',themeId,'javascript']
 ]){
  const part=manifest.assets?.[type];
  if(part?.path!==expectedPath||!HEX.test(part.sha256||'')||
   !validInt(part.bytes)||part.bytes>100000)
   throw Error('NATIVE_LAYOUT_ASSET_MANIFEST_INVALID');
  const response=await assets.fetch(new Request(origin+expectedPath));
  if(!response.ok||!(response.headers.get('content-type')||'').includes(mime))
   throw Error('NATIVE_LAYOUT_ASSET_MISSING');
  const bytes=await response.arrayBuffer();
  if(bytes.byteLength!==part.bytes||await digest(bytes)!==part.sha256)
   throw Error('NATIVE_LAYOUT_ASSET_HASH_MISMATCH');
  const source=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
  if(!source.includes(marker))throw Error('NATIVE_LAYOUT_ASSET_STRUCTURE_MISMATCH');
 }
 return true;
}
