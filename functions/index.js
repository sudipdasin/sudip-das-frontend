/* Actual, complete theme package at the single personal preview homepage.
 * Not a stylesheet overlay. The previous personal website remains /index.html.
 * This branch is never merged into production automatically.
 */
import {readSelection,fallback,renderPackage,PREVIEW_HOST} from '../shared/complete-theme-state.mjs';
export async function onRequest({request,env}){
 const u=new URL(request.url);
 if(u.hostname!==PREVIEW_HOST||u.protocol!=='https:')return env.ASSETS.fetch(request);
 if(u.pathname!=='/')return env.ASSETS.fetch(request);
 if(request.method!=='GET'&&request.method!=='HEAD')
  return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
 if(!env?.ASSETS?.fetch)return new Response('Static package unavailable',{status:503});
 let selection;
 try{selection=await readSelection(request)}catch{selection=fallback()}
 try{return await renderPackage(env.ASSETS,request,selection,{head:request.method==='HEAD'})}
 catch{
  if(selection.source!=='fallback'){
   try{return await renderPackage(env.ASSETS,request,fallback(),{head:request.method==='HEAD'})}
   catch{}
  }
  return new Response('Theme package unavailable. Previous profile is at /index.html.',{
   status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
 }
}
