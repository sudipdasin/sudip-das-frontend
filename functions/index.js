/* Fail-safe production homepage: original site until owner explicitly publishes.
 * Every complete theme remains at its own immutable package URL.
 */
import {HOSTS,active,verifiedPackage,verifyDependencies,renderPackage} from '../shared/live-release-state.mjs';
export async function onRequest({request,env}){
 const u=new URL(request.url);
 if(!env?.ASSETS?.fetch)return new Response('Static assets unavailable',{status:503});
 if(u.protocol!=='https:'||!HOSTS.has(u.hostname)||u.pathname!=='/')
  return env.ASSETS.fetch(request);
 if(request.method!=='GET'&&request.method!=='HEAD')
  return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
 let live,original;
 try{
  live=await active(env.WS_LIVE_DB);
  if(live.original)return env.ASSETS.fetch(request);
  original=await verifiedPackage(env.ASSETS,u.origin,live);
  await verifyDependencies(env.ASSETS,u.origin,live);
 }catch{
  // Never render a broken partial theme. The existing approved homepage remains safe.
  return env.ASSETS.fetch(request);
 }
 const html=renderPackage(original,live);
 const headers=new Headers({'Content-Type':'text/html; charset=utf-8',
  'Cache-Control':'no-store, max-age=0','X-Content-Type-Options':'nosniff',
  'X-WebStudio-Live-Mode':'complete-package','X-WebStudio-Live-Release':live.releaseId,
  'X-WebStudio-Live-Theme':live.bundle.themeId,
  'X-WebStudio-Live-Generation':String(live.generation)});
 return new Response(request.method==='HEAD'?null:html,{status:200,headers});
}
