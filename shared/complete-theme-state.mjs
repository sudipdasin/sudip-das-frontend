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
export async function readSelection(request,{fetcher=fetch}={}){
 const u=new URL(request.url);
 if(u.hostname!==PREVIEW_HOST||u.protocol!=='https:')throw Error('PREVIEW_ONLY');
 const res=await fetcher(BRIDGE,{method:'GET',headers:{Origin:PREVIEW_ORIGIN,Accept:'application/json'},
   redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8000)});
 if(!res.ok||!(res.headers.get('content-type')||'').includes('application/json'))
  throw Error('BRIDGE_UNAVAILABLE');
 return normalize(await res.json());
}
export function fallback(){
 return {themeId:'velvet-singularity',revision:0,
  bundle:defaultPersonalBundle('velvet-singularity'),source:'fallback'};
}
export async function renderPackage(assets,request,state,{head=false}={}){
 const target=new URL(packagePath(state.themeId)+'index.html',request.url);
 const original=await assets.fetch(new Request(target,{method:'GET'}));
 if(!original.ok||!(original.headers.get('content-type')||'').includes('text/html'))
  throw Error('ORIGINAL_THEME_PACKAGE_MISSING');
 const html=await original.text();
 const marker='<body class="ws-portable" data-theme="'+state.themeId+'"';
 if(!html.startsWith('<!doctype html>')||!html.includes(marker)||
  !html.includes('id="ws-package-client"')||!html.includes('id="ws-hero-title"')||
  !html.includes('LinWin')||html.includes('<body class="ws-parity"'))
  throw Error('PACKAGE_STRUCTURE_INVALID');
 const p=state.bundle;
 const attrs=' data-ws-release-world="'+p.backgroundId+'"'+
  ' data-ws-release-effect="'+p.effect+'"'+
  ' data-ws-release-motion="'+p.motion+'"'+
  ' data-ws-release-shader="'+p.shaderId+'"'+
  ' data-ws-release-revision="'+(state.revision||'fallback')+'"'+
  ' data-ws-release-state="'+state.source+'"'+
  ' data-ws-release-plugins="'+p.plugins.join(',')+'"'+
  ' data-ws-release-elements="'+p.elements.join(',')+'"';
 const page=html.replace(marker,marker+attrs)
  .replace('</head>','<link rel="stylesheet" href="/webstudio/complete-theme-runtime/shader.css">'+
    '<link rel="stylesheet" href="/webstudio/complete-theme-runtime/native-plugins.css"></head>')
  .replace('</body></html>','<script defer src="/webstudio/complete-theme-runtime/shader.js"></script>'+
    '<script defer src="/webstudio/complete-theme-runtime/native-plugins.js"></script></body></html>');
 const h=new Headers({'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store, max-age=0',
  'X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff',
  'X-WebStudio-Package-Mode':'complete-original-theme','X-WebStudio-Package-ID':state.themeId,
  'X-WebStudio-Package-Revision':String(state.revision),'X-WebStudio-Package-State':state.source});
 return new Response(head?null:page,{status:200,headers:h});
}
