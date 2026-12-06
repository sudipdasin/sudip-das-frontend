/* Public read-only active-release readback with exact-package hash check.
 * No write operations or privileged administrative records are exposed.
 */
import {PROD_HOSTS,OWNER_ORIGIN,LIVE_STATUS,readCurrent,verifyStaticPackage}
 from '../../shared/live-release-state.mjs';
const h=origin=>{
 const headers=new Headers({'Content-Type':'application/json; charset=utf-8',
  'Cache-Control':'no-store, max-age=0','X-Content-Type-Options':'nosniff','Vary':'Origin'});
 if(origin===OWNER_ORIGIN)headers.set('Access-Control-Allow-Origin',origin);
 return headers;
};
export async function onRequest({request,env}){
 const u=new URL(request.url),origin=request.headers.get('Origin');
 const reply=(status,body)=>new Response(JSON.stringify({schema:LIVE_STATUS,...body}),
  {status,headers:h(origin)});
 if(!PROD_HOSTS.has(u.hostname)||u.protocol!=='https:')return reply(403,{error:'NOT_PRODUCTION'});
 if(origin&&origin!==OWNER_ORIGIN&&origin!==u.origin)return reply(403,{error:'ORIGIN_DENIED'});
 if(request.method==='OPTIONS'){
  const headers=h(origin);headers.set('Access-Control-Allow-Methods','GET, OPTIONS');
  headers.set('Access-Control-Max-Age','300');
  return new Response(null,{status:204,headers});
 }
 if(request.method!=='GET'||u.search)return reply(405,{error:'READ_ONLY_EXACT_PATH'});
 try{
  const release=await readCurrent(env.WS_LIVE_DB);
  if(release.original)return reply(200,{livePublished:false,active:'original',
   generation:release.generation,productionUrl:u.origin+'/',originalHomepage:true});
  const pkg=await verifyStaticPackage(env.ASSETS,u.origin,release);
  return reply(200,{livePublished:true,active:'package',completePackage:true,
   integrityVerified:true,releaseId:release.releaseId,generation:release.generation,
   revision:release.revision,themeId:release.bundle.themeId,
   packageSha256:pkg.digest,productionUrl:u.origin+'/',originalHomepage:false});
 }catch{return reply(503,{error:'RELEASE_VERIFICATION_UNAVAILABLE',livePublished:false})}
}
