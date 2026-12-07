/* One canonical renderer adapter for preview and LIVE, using the identical
 * validated, data-only design snapshot. Never inserts arbitrary HTML/JS/CSS. */
import {validatePersonalDesign} from './personal-release-contract.mjs';
export const PERSONAL_DESIGN_ASSETS=Object.freeze([
 '/personal-design-parity-v1.css',
 '/personal-design-parity-v1.js'
]);
export function renderPersonalDesignHead(raw,themeId){
 if(!raw)return '';
 const d=validatePersonalDesign(raw);
 if(!/^[a-z][a-z0-9-]{2,50}$/.test(themeId))
  throw Error('INVALID_RELEASE_THEME_ID');
 // Escaping '<' protects JSON script text from </script> or HTML injection.
 const json=JSON.stringify(d).replace(/</g,'\\u003c').replace(/>/g,'\\u003e');
 return '<script type="application/json" id="ws-personal-design-spec" '+
  'data-design-theme="'+themeId+'">'+json+'</script>'+
  '<link rel="stylesheet" href="/personal-design-parity-v1.css?v=1.0.0">'+
  '<script defer src="/personal-design-parity-v1.js?v=1.0.0"></script>';
}

/* Read actual immutable-versioned first-party adapter assets before serving
 * a custom design. A staged snapshot pins the combined exact JS/CSS SHA-256. */
export async function verifyPersonalDesignAssets(assets,origin,expectedSha){
 if(!/^[a-f0-9]{64}$/.test(expectedSha||''))throw Error('DESIGN_ADAPTER_DIGEST_INVALID');
 const [js,css]=await Promise.all(PERSONAL_DESIGN_ASSETS.map(async(path,i)=>{
  const response=await assets.fetch(new Request(origin+path,{method:'GET'}));
  if(response.status!==200)throw Error('DESIGN_ADAPTER_MISSING');
  const type=response.headers.get('content-type')||'';
  if(!type.includes(i===0?'javascript':'css'))throw Error('DESIGN_ADAPTER_CONTENT_TYPE');
  const bytes=await response.arrayBuffer();
  if(bytes.byteLength<500||bytes.byteLength>60000)throw Error('DESIGN_ADAPTER_SIZE_INVALID');
  const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
  if(!text.includes(i===0?'WebStudioPersonalDesignV1':'data-ws-personal-design-active'))
   throw Error('DESIGN_ADAPTER_STRUCTURE_INVALID');
  return text;
 }));
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(js+'\n'+css));
 const sha=[...new Uint8Array(digest)].map(v=>v.toString(16).padStart(2,'0')).join('');
 if(sha!==expectedSha)throw Error('DESIGN_ADAPTER_SHA_MISMATCH');
 return true;
}
