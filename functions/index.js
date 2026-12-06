/* Protected personal PREVIEW: original portfolio document + chosen native layout.
 * Stage never writes production. Failed D1 lookup serves original preview shell.
 * All user data, navigation, Quick Hub, contact and existing panels survive.
 */
import {readSelection,renderPackage,PREVIEW_HOST} from '../shared/complete-theme-state.mjs';
export async function onRequest({request,env}){
 const u=new URL(request.url);
 if(!env?.ASSETS?.fetch)return new Response('Preview assets unavailable',{status:503});
 if(u.hostname!==PREVIEW_HOST||u.protocol!=='https:'||u.pathname!=='/')
  return env.ASSETS.fetch(request);
 if(request.method!=='GET'&&request.method!=='HEAD')
  return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
 try{
  // Exact selected revision read locally from bound owner staging D1.
  const chosen=await readSelection(request,{db:env.WS_DB});
  return await renderPackage(env.ASSETS,request,chosen,{head:request.method==='HEAD'});
 }catch{
  // Never fall back to a different theme or fake a selected revision.
  // /index.html in Pages may redirect to /; ASSETS.fetch(request) is the
  // built-in static source bypass, not a second Pages Function subrequest.
  return env.ASSETS.fetch(request);
 }
}
