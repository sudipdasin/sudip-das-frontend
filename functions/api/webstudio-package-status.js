/* Confirms the actual compiled portable document and exact staged D1 release.
 * Owner UI may not claim success from database-only theme selection.
 */
import {readSelection,packagePath,renderPackage,PREVIEW_HOST,PREVIEW_ORIGIN,OWNER_ORIGIN,PACKAGE_SCHEMA}
 from '../../shared/complete-theme-state.mjs';
const approved=new Set([PREVIEW_ORIGIN,OWNER_ORIGIN]);
function headers(origin){
 const h=new Headers({'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',
  'X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow','Vary':'Origin'});
 if(origin&&approved.has(origin))h.set('Access-Control-Allow-Origin',origin);
 return h;
}
export async function onRequest({request,env}){
 const u=new URL(request.url),origin=request.headers.get('Origin');
 const reply=(status,payload)=>new Response(JSON.stringify({schema:PACKAGE_SCHEMA,...payload}),
  {status,headers:headers(origin)});
 if(u.hostname!==PREVIEW_HOST||u.protocol!=='https:')return reply(403,{completePackage:false,error:'PREVIEW_ONLY'});
 if(origin&&!approved.has(origin))return reply(403,{completePackage:false,error:'BAD_ORIGIN'});
 if(request.method==='OPTIONS'){
  const h=headers(origin);h.set('Access-Control-Allow-Methods','GET, OPTIONS');
  h.set('Access-Control-Max-Age','300');
  return new Response(null,{status:204,headers:h});
 }
 if(request.method!=='GET')return reply(405,{completePackage:false,error:'READ_ONLY'});
 if(u.search)return reply(400,{completePackage:false,error:'UNKNOWN_QUERY'});
 if(!env?.ASSETS?.fetch)return reply(503,{completePackage:false,error:'STATIC_STORAGE_MISSING'});
 try{
  const active=await readSelection(request,{db:env.WS_DB});
  const rootRequest=new Request(PREVIEW_ORIGIN+'/');
  const page=await renderPackage(env.ASSETS,rootRequest,active);
  if(!page.ok||page.headers.get('X-WebStudio-Package-Mode')!=='native-layout-preserved'||
   page.headers.get('X-WebStudio-Shell-Preserved')!=='true')
   throw Error('NATIVE_SITE_SHELL_MISSING');
  const actualPage=await page.text();
  for(const needed of ['id="navlinks"','id="theme-select"','id="language-select"',
   'id="projects"','id="experience"','id="private-details"',
   'personal-native-worlds-v1.js','personal-quick-hub-v2.js']){
   if(!actualPage.includes(needed))throw Error('NATIVE_PANEL_MISSING');
  }
  const manifest=await env.ASSETS.fetch(new Request(PREVIEW_ORIGIN+packagePath(active.themeId)+'package.json'));
  if(!manifest.ok||!(manifest.headers.get('content-type')||'').includes('json'))throw Error('PACKAGE_MANIFEST_MISSING');
  const info=await manifest.json();
  if(info.schema!=='webstudio-embedded-complete-theme/1'||info.themeId!==active.themeId||
   info.standaloneNative!==true||info.assetsEmbedded!==true||info.production!==false||
   !/^[a-f0-9]{64}$/.test(info.htmlSha256||'')||
   !Number.isSafeInteger(info.htmlBytes)||info.htmlBytes<10000||info.htmlBytes>2000000)
   throw Error('PACKAGE_MANIFEST_INVALID');
  const source=await env.ASSETS.fetch(
   new Request(PREVIEW_ORIGIN+packagePath(active.themeId)));
  if(!source.ok||!(source.headers.get('content-type')||'').includes('text/html'))
   throw Error('PACKAGE_SOURCE_MISSING');
  const bytes=await source.arrayBuffer();
  if(bytes.byteLength!==info.htmlBytes)throw Error('PACKAGE_SIZE_MISMATCH');
  const hash=await crypto.subtle.digest('SHA-256',bytes);
  const digest=[...new Uint8Array(hash)].map(v=>v.toString(16).padStart(2,'0')).join('');
  if(digest!==info.htmlSha256)throw Error('PACKAGE_DIGEST_MISMATCH');
  const dependencies=[
   ['/webstudio/complete-theme-runtime/shader.js','ws-release-shader'],
   ['/webstudio/complete-theme-runtime/shader.css','#ws-release-shader'],
   ['/webstudio/complete-theme-runtime/native-plugins.js','WebStudioNativeModules'],
   ['/webstudio/complete-theme-runtime/native-plugins.css','ws-native-shortcuts'],
   ['/webstudio/v4-stage-shaders.json','webstudio-compiled-preview-shaders/1']
  ];
  for(const [path,marker] of dependencies){
   const d=await env.ASSETS.fetch(new Request(PREVIEW_ORIGIN+path));
   if(!d.ok)throw Error('PACKAGE_DEPENDENCY_MISSING');
   const source=await d.text();
   if(source.length<100||source.length>80000||!source.includes(marker)||
     (d.headers.get('content-type')||'').includes('text/html'))
    throw Error('PACKAGE_DEPENDENCY_INVALID');
  }
  // Live/preview apply a native layout on the preserved portfolio, NOT the
  // standalone package's HTML. Verify that the layout's CSS/JS are installed.
  for(const [path,marker] of [
   ['/personal-native-worlds-v1.css','data-theme="'+active.themeId+'"'],
   ['/personal-native-worlds-v1.js',active.themeId]
  ]){
   const a=await env.ASSETS.fetch(new Request(PREVIEW_ORIGIN+path));
   if(!a.ok||!(await a.text()).includes(marker))
    throw Error('NATIVE_LAYOUT_ADAPTER_MISSING');
  }
  return reply(200,{completePackage:true,mode:'native-layout',shellPreserved:true,integrityVerified:true,
   dependenciesVerified:true,dependencyCount:dependencies.length,
   htmlSha256:digest,themeId:active.themeId,
   revision:active.revision,release:active.bundle,packagePath:packagePath(active.themeId),
   productionChanged:false,productionWritable:false,livePublished:false});
 }catch{return reply(503,{completePackage:false,error:'PACKAGE_NOT_VERIFIED'})}
}
