/* Public homepage always retains the owner's complete native portfolio shell.
 * A live release selects a VERIFIED layout, never a replacement document.
 * No preview write can activate production: owner-approved pointer stays D1-only.
 */
import {HOSTS,active,verifiedPackage,verifyDependencies,renderNativePortfolio,
 verifyNativeLayoutAssets} from '../shared/live-release-state.mjs';
import {PREVIEW_HOST,LIVE_HOST,selectedPreview,renderOwnerPreview,previewHeaders}
 from '../shared/owner-host-preview-state.mjs';
import {verifyPersonalDesignAssets} from '../shared/personal-design-bridge.mjs';
import {verifyPersonalPresentationAssets} from '../shared/personal-presentation-runtime.mjs';
export async function onRequest({request,env}){
 const url=new URL(request.url);
 if(!env?.ASSETS?.fetch)return new Response('Static assets unavailable',{status:503});
 if(url.protocol!=='https:'||url.pathname!=='/'||
  (url.hostname!==LIVE_HOST&&url.hostname!==PREVIEW_HOST))
  return env.ASSETS.fetch(request);
 if(request.method!=='GET'&&request.method!=='HEAD')
  return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
 // The canonical personal preview is a production-faithful staging copy.
 // Serve the exact checked-in website by default; WebStudio's optional
 // diagnostic/theme-preview overlay requires an explicit owner opt-in.
 if(url.hostname===PREVIEW_HOST&&url.searchParams.get('studio-preview')!=='1')
  return env.ASSETS.fetch(request);
 if(url.hostname===PREVIEW_HOST){
  // The Pages root is the owner's designated PREVIEW, regardless of
  // Cloudflare's internal production-branch assignment for static assets.
  // This path never references WS_LIVE_DB or a live publication pointer.
  const source=await env.ASSETS.fetch(new Request(url.origin+'/',{method:'GET'}));
  if(!source.ok||!(source.headers.get('content-type')||'').includes('text/html'))
   return new Response('Preview source unavailable',{status:503});
  let chosen=null;
  try{
   chosen=await selectedPreview(env.WS_DB);
   if(chosen?.bundle?.design)
    await verifyPersonalDesignAssets(env.ASSETS,url.origin,chosen.bundle.design.runtimeSha256);
   if(chosen?.bundle?.presentationRuntimeSha256)
    await verifyPersonalPresentationAssets(env.ASSETS,url.origin,chosen.bundle.presentationRuntimeSha256);
  }catch{return new Response('Preview design integrity unavailable',{status:503,
   headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}})}
  try{
   // A deep link may auto-select ONLY the currently D1-verified staged ID.
   // Unrecognized/stale query values never override a visitor selection.
   const submittedThemes=url.searchParams.getAll('theme');
   const requested=submittedThemes.length===1?submittedThemes[0]:null;
   const selected=chosen&&requested===chosen.themeId?chosen.themeId:null;
   const html=renderOwnerPreview(await source.text(),chosen,selected);
   return new Response(request.method==='HEAD'?null:html,
    {status:200,headers:previewHeaders(chosen)});
  }catch{
   // Never present a corrupted/standalone document as the owner's preview.
   return new Response('Preview integrity unavailable',{status:503,
    headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
  }
 }
 if(!HOSTS.has(url.hostname))return env.ASSETS.fetch(request);
 // Static source is always the original owner website, never an imported
 // standalone WebStudio package. Keep scripts, user data and all panels intact.
 let original=await env.ASSETS.fetch(new Request(url.origin+'/',{method:'GET'}));
 if(!original.ok)return original;
 let activeVersion;
 try{
  activeVersion=await active(env.WS_LIVE_DB);
  if(activeVersion.original)return request.method==='HEAD'?
   new Response(null,{status:200,headers:original.headers}):original;
  await verifiedPackage(env.ASSETS,url.origin,activeVersion);
  await verifyDependencies(env.ASSETS,url.origin,activeVersion);
  await verifyNativeLayoutAssets(env.ASSETS,url.origin,activeVersion.bundle.themeId);
  if(activeVersion.bundle.design)
   await verifyPersonalDesignAssets(env.ASSETS,url.origin,activeVersion.bundle.design.runtimeSha256);
  if(activeVersion.bundle.presentationRuntimeSha256)
   await verifyPersonalPresentationAssets(env.ASSETS,url.origin,activeVersion.bundle.presentationRuntimeSha256);
  const html=renderNativePortfolio(await original.text(),activeVersion.bundle.themeId,activeVersion.bundle);
  return new Response(request.method==='HEAD'?null:html,{status:200,headers:{
   'Content-Type':'text/html; charset=utf-8',
   'Cache-Control':'no-store, max-age=0',
   'X-Content-Type-Options':'nosniff',
   'X-WebStudio-Live-Mode':'native-layout',
   'X-WebStudio-Shell-Preserved':'true',
   'X-WebStudio-Live-Release':activeVersion.releaseId,
   'X-WebStudio-Live-Theme':activeVersion.bundle.themeId,
   'X-WebStudio-Live-Generation':String(activeVersion.generation)
  }});
 }catch{
  // No partial theme and no replacement HTML, even for broken historical
  // package rollback targets. The intact original homepage always wins.
  return env.ASSETS.fetch(request);
 }
}
