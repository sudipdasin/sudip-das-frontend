/* Immutable-release presentation proof. Both the staged preview and LIVE
 * use the identical first-party original world, shader and effects sources.
 * Exact asset bytes are included in the approved release fingerprint.
 * No external code, user-controlled URLs or backend writes. */
export const PRESENTATION_PATHS=Object.freeze([
 '/personal-native-preview-world-v1.js',
 '/personal-native-preview-effects-v1.js',
 '/personal-native-preview-effects-v1.css',
 '/personal-native-live-world-v1.js',
 '/personal-native-live-effects-v1.js',
 '/personal-native-live-effects-v1.css',
 '/personal-live-default-theme-v1.js',
 '/webstudio/v4-stage-shaders.json'
]);
const MARKERS=[
 'WebStudioNativePreviewWorld','WebStudioNativePreviewEffects',
 'data-ws-preview-only="true"','WebStudioNativeLiveWorld',
 'WebStudioNativeLiveEffects','data-ws-live-native-approved="true"',
 'wsLiveOpenedTheme','webstudio-compiled-preview-shaders/1'
];
export async function verifyPersonalPresentationAssets(assets,origin,expectedSha){
 if(!/^[a-f0-9]{64}$/.test(expectedSha||''))
  throw Error('PRESENTATION_DIGEST_INVALID');
 if(!['https://sudip-das-frontend.pages.dev','https://sudipdas.is-a.dev'].includes(origin))
  throw Error('PRESENTATION_HOST_NOT_ALLOWED');
 const sources=await Promise.all(PRESENTATION_PATHS.map(async(path,i)=>{
  const r=await assets.fetch(new Request(origin+path,{method:'GET'}));
  if(r.status!==200)throw Error('PRESENTATION_RUNTIME_MISSING');
  const type=r.headers.get('content-type')||'';
  const expected=path.endsWith('.js')?'javascript':path.endsWith('.css')?'css':'json';
  if(!type.includes(expected))throw Error('PRESENTATION_RUNTIME_MIME');
  const bytes=await r.arrayBuffer();
  if(bytes.byteLength<100||bytes.byteLength>100000)
   throw Error('PRESENTATION_RUNTIME_SIZE');
  const source=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
  if(!source.includes(MARKERS[i]))throw Error('PRESENTATION_RUNTIME_STRUCTURE');
  return source;
 }));
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(sources.join('\n')));
 const got=[...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('');
 if(got!==expectedSha)throw Error('PRESENTATION_SHA_CHANGED');
 return true;
}
