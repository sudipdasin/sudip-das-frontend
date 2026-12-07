/* Verified public readback: current live package ID, generation and SHA-256.
 * Used by the protected owner release console; no public mutations.
 */
import {HOSTS,OWNER_ORIGIN,STATUS_SCHEMA,active,verifiedPackage,verifyDependencies,renderNativePortfolio,verifyNativeLayoutAssets}
 from '../../shared/live-release-state.mjs';
import {verifyPersonalDesignAssets} from '../../shared/personal-design-bridge.mjs';
import {verifyPersonalPresentationAssets} from '../../shared/personal-presentation-runtime.mjs';
const headers=origin=>{
 const h=new Headers({'Content-Type':'application/json; charset=utf-8',
  'Cache-Control':'no-store, max-age=0','Vary':'Origin',
  'X-Content-Type-Options':'nosniff'});
 if(origin===OWNER_ORIGIN)h.set('Access-Control-Allow-Origin',origin);
 return h;
};
export async function onRequest({request,env}){
 const u=new URL(request.url),origin=request.headers.get('Origin');
 const respond=(status,body)=>new Response(JSON.stringify({schema:STATUS_SCHEMA,...body}),
  {status,headers:headers(origin)});
 if(u.protocol!=='https:'||!HOSTS.has(u.hostname))return respond(403,{error:'NOT_LIVE'});
 if(origin&&origin!==OWNER_ORIGIN&&origin!==u.origin)return respond(403,{error:'BAD_ORIGIN'});
 if(request.method==='OPTIONS'){
  const h=headers(origin);h.set('Access-Control-Allow-Methods','GET, OPTIONS');
  return new Response(null,{status:204,headers:h});
 }
 if(request.method!=='GET'||u.search)return respond(405,{error:'READ_ONLY'});
 try{
  const x=await active(env.WS_LIVE_DB);
  if(x.original)return respond(200,{livePublished:false,active:'original',
   releaseId:'original',generation:x.generation,originalHomepage:true});
  const pkg=await verifiedPackage(env.ASSETS,u.origin,x);
  const dependencies=await verifyDependencies(env.ASSETS,u.origin,x);
  await verifyNativeLayoutAssets(env.ASSETS,u.origin,x.bundle.themeId);
  if(x.bundle.design)await verifyPersonalDesignAssets(env.ASSETS,u.origin,x.bundle.design.runtimeSha256);
  if(x.bundle.presentationRuntimeSha256)
   await verifyPersonalPresentationAssets(env.ASSETS,u.origin,x.bundle.presentationRuntimeSha256);
  const source=await env.ASSETS.fetch(new Request(u.origin+'/'));
  if(!source.ok||!(source.headers.get('content-type')||'').includes('text/html'))throw Error('ORIGINAL_SITE_UNAVAILABLE');
  renderNativePortfolio(await source.text(),x.bundle.themeId,x.bundle);
  return respond(200,{livePublished:true,active:'package',renderMode:'native-layout',shellPreserved:true,completePackage:true,
   integrityVerified:true,dependenciesVerified:dependencies===5,dependencyCount:dependencies,
   releaseId:x.releaseId,generation:x.generation,
   revision:x.revision,themeId:x.bundle.themeId,packageSha256:pkg.sha,
   runtimeSha256:x.runtimeSha256,
   originalHomepage:false,
   designRuntimeSha256:x.bundle.design?.runtimeSha256||null,
   designParityVerified:x.bundle.design?true:null,
   presentationRuntimeSha256:x.bundle.presentationRuntimeSha256||null,
   presentationParityVerified:x.bundle.presentationRuntimeSha256?true:null,
   appearance:{
    world:x.bundle.backgroundId,effect:x.bundle.effect,
    shader:x.bundle.shaderId,motion:x.bundle.motion,
    designId:x.bundle.design?.id||null
   }});
 }catch{return respond(503,{livePublished:false,error:'LIVE_VERIFY_UNAVAILABLE'})}
}
