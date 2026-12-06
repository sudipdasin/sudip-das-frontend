/* Public homepage always retains the owner's complete native portfolio shell.
 * A live release selects a VERIFIED layout, never a replacement document.
 * No preview write can activate production: owner-approved pointer stays D1-only.
 */
import {HOSTS,active,verifiedPackage,verifyDependencies,renderNativePortfolio,
 verifyNativeLayoutAssets} from '../shared/live-release-state.mjs';
export async function onRequest({request,env}){
 const url=new URL(request.url);
 if(!env?.ASSETS?.fetch)return new Response('Static assets unavailable',{status:503});
 if(url.protocol!=='https:'||!HOSTS.has(url.hostname)||url.pathname!=='/')
  return env.ASSETS.fetch(request);
 if(request.method!=='GET'&&request.method!=='HEAD')
  return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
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
  const html=renderNativePortfolio(await original.text(),activeVersion.bundle.themeId);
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
