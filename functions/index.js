/* Production release selector. No live D1 pointer => unchanged original website.
 * This route is ONLY deployed on the public main branch. Other theme packages
 * remain in their own immutable folders for side-by-side review/rollback.
 */
import {PROD_HOSTS,readCurrent,verifyStaticPackage,renderLivePackage} from '../shared/live-release-state.mjs';
export async function onRequest({request,env}){
 const url=new URL(request.url);
 if(url.protocol!=='https:'||!PROD_HOSTS.has(url.hostname)||url.pathname!=='/')
  return env.ASSETS.fetch(request);
 if(request.method!=='GET'&&request.method!=='HEAD')
  return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
 let live,packageData;
 try{
  live=await readCurrent(env.WS_LIVE_DB);
  if(live.original)return env.ASSETS.fetch(request);
  packageData=await verifyStaticPackage(env.ASSETS,url.origin,live);
 }catch{
  // Registry unavailable, bad release or missing file: serve the original
  // production homepage, never a partial or unreviewed theme.
  return env.ASSETS.fetch(request);
 }
 const html=renderLivePackage(packageData,live);
 const headers=new Headers({'Content-Type':'text/html; charset=utf-8',
  'Cache-Control':'no-store, max-age=0','X-Content-Type-Options':'nosniff',
  'X-WebStudio-Live-Mode':'complete-package','X-WebStudio-Live-Release':live.releaseId,
  'X-WebStudio-Live-Generation':String(live.generation),
  'X-WebStudio-Live-Theme':live.bundle.themeId});
 return new Response(request.method==='HEAD'?null:html,{status:200,headers});
}
