/* Preview-only source-validated package selector; never publishes or edits repositories. */
import {RELEASE_THEMES,validatePersonalBundle,defaultPersonalBundle} from './personal-release-contract.mjs';
export const PREVIEW_HOST='preview-personalweb.sudip-das-frontend.pages.dev';
export const PREVIEW_ORIGIN='https://'+PREVIEW_HOST;
export const OWNER_ORIGIN='https://webstudio-v2.webstudio-admin.pages.dev';
export const BRIDGE='https://webstudio-personal-preview-state.sudipdasin.workers.dev/v1/selected';
export const PACKAGE_SCHEMA='webstudio-complete-package-status/1';
const ids=new Set(Object.keys(RELEASE_THEMES));
export function packagePath(id){
 if(!ids.has(id))throw Error('UNKNOWN_PACKAGE');
 return '/webstudio/complete-themes/'+id+'/';
}
export function normalize(raw){
 if(!raw||raw.schema!=='webstudio-personal-preview-selection/1'||
  raw.selected!==true||raw.previewOnly!==true||raw.productionChanged!==false||
  !ids.has(raw.themeId)||!Number.isSafeInteger(raw.revision)||raw.revision<=0)
  throw Error('INVALID_PREVIEW_SELECTION');
 if(!raw.release)throw Error('COMPLETE_RELEASE_REQUIRED');
 const bundle=validatePersonalBundle(raw.release);
 if(bundle.themeId!==raw.themeId)throw Error('MISMATCHED_PACKAGE_THEME');
 return {themeId:raw.themeId,revision:raw.revision,bundle,source:'verified'};
}
export async function readSelection(request,{fetcher=fetch,db=null}={}){
 const u=new URL(request.url);
 if(u.hostname!==PREVIEW_HOST||u.protocol!=='https:')throw Error('PREVIEW_ONLY');
 if(db?.prepare){
  // WebStudio preview and this protected Pages preview share the SAME
  // staging database. Query authoritative D1 directly; no same-account Worker
  // round trip, no forwarded owner cookies or copied production data.
  const scope='webstudio:owner:preview';
  const [row,selected]=await Promise.all([
   db.prepare('SELECT bundle_json,revision,approval_state FROM ws_owner_personal_release_v1 WHERE site_scope=?').bind(scope).first(),
   db.prepare('SELECT theme_id,updated_at_ms FROM ws_owner_theme_preview_selection_v2 WHERE site_scope=?').bind(scope).first()
  ]);
  if(!row||!selected||row.revision!==selected.updated_at_ms||
   !['staged','requested'].includes(row.approval_state))
   throw Error('PREVIEW_D1_SELECTION_UNVERIFIED');
  let bundle;
  try{bundle=validatePersonalBundle(JSON.parse(row.bundle_json))}
  catch{throw Error('PREVIEW_D1_BUNDLE_INVALID')}
  if(bundle.themeId!==selected.theme_id||!ids.has(bundle.themeId))
   throw Error('PREVIEW_D1_THEME_MISMATCH');
  return {themeId:bundle.themeId,revision:row.revision,bundle,source:'verified'};
 }
 // Legacy independent test injection, not the deployed route.
 const res=await fetcher(BRIDGE,{method:'GET',headers:{Origin:PREVIEW_ORIGIN,Accept:'application/json'},
   redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(8000)});
 if(!res.ok||!(res.headers.get('content-type')||'').includes('application/json'))
  throw Error('BRIDGE_UNAVAILABLE');
 return normalize(await res.json());
}
export function fallback(){
 return {themeId:'velvet-singularity',revision:0,
  bundle:defaultPersonalBundle('velvet-singularity'),source:'fallback'};
}
/* Render REAL preview portfolio unchanged; selected candidate is an available
 * theme in the existing 17-theme list, not a replacement homepage or forced default.
 * Navigation, user data, Quick Hub, contact controls and original panels persist.
 */
export async function renderPackage(assets,request,state,{head=false}={}){
 const u=new URL(request.url);
 if(u.hostname!==PREVIEW_HOST||!ids.has(state?.themeId))throw Error('PREVIEW_THEME_UNKNOWN');
 const rootResponse=await assets.fetch(new Request(PREVIEW_ORIGIN+'/',{method:'GET'}));
 if(!rootResponse.ok||!(rootResponse.headers.get('content-type')||'').includes('text/html'))
  throw Error('PREVIEW_OWNER_PORTFOLIO_MISSING');
 const source=await rootResponse.text();
 const original='<body class="ws-parity" data-theme="neon-studio" data-approved-theme="neon-studio">';
 const preserve=[
  'id="navlinks"','id="language-select"','id="theme-select"','id="projects"',
  'id="experience"','id="private-details"',
  'src="personal-native-worlds-v1.js?v=1.0.0"',
  'href="personal-native-worlds-v1.css?v=1.0.0"',
  'src="webstudio-parity.js','src="personal-quick-hub-v2.js'
 ];
 if(!source.startsWith('<!doctype html>')||!source.includes(original)||
  preserve.some(marker=>!source.includes(marker))||
  source.includes('<body class="ws-portable"'))
  throw Error('PREVIEW_SHELL_INTEGRITY_FAILED');
 // Staging adds the candidate to the already-installed native theme registry.
 // It MUST NOT auto-select it, change the owner's canonical default, remove
 // a menu/panel or overwrite any public visitor-selected preference.
 const page=source.replace(original,
  '<body class="ws-parity" data-theme="neon-studio" data-approved-theme="neon-studio"'+
  ' data-ws-preview-available-theme="'+state.themeId+'"'+
  ' data-ws-release-revision="'+state.revision+'"'+
  ' data-ws-release-state="'+state.source+'"'+
  ' data-ws-preview-only="true">');
 const headers=new Headers({'Content-Type':'text/html; charset=utf-8',
  'Cache-Control':'no-store, max-age=0',
  'X-Robots-Tag':'noindex, nofollow, noarchive',
  'X-Content-Type-Options':'nosniff',
  'X-WebStudio-Package-Mode':'native-layout-preserved',
  'X-WebStudio-Shell-Preserved':'true',
  'X-WebStudio-Package-ID':state.themeId,
  'X-WebStudio-Package-Revision':String(state.revision),
  'X-WebStudio-Package-State':state.source});
 return new Response(head?null:page,{status:200,headers});
}
