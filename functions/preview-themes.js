/* Preview-only collection of the ten exact first-party standalone WebStudio
 * packages. These are not a change to the selected D1 personal homepage theme.
 * No state mutation, arbitrary URL, import, external frame, or LIVE exposure.
 */
import {PREVIEW_HOST,selectedPreview} from '../shared/owner-host-preview-state.mjs';
export const SHOWROOM_THEMES=Object.freeze([
 ['cosmic-aurora','Cosmic Aurora','Luminous celestial layers'],
 ['noir-atelier','Noir Atelier','Editorial gallery and warm gold'],
 ['prism-tide','Prism Tide','Crystalline light and ocean glass'],
 ['kinetic-pop','Kinetic Pop','Bold movement and graphic contrasts'],
 ['emerald-sanctuary','Emerald Sanctuary','Soft natural layers and deep green'],
 ['holo-future','Holo Future','Holographic geometry and technical light'],
 ['aether-canvas','Aether Canvas','Spatial creative compositions'],
 ['enchanted-forest','Enchanted Forest','Cinematic woodland layers'],
 ['chrono-bloom','Chrono Bloom','Warm seasonal graphic art'],
 ['velvet-singularity','Velvet Singularity','Plum, pink and sculptural light']
]);
const ids=new Set(SHOWROOM_THEMES.map(([id])=>id));
const path=id=>'/webstudio/complete-themes/'+id+'/';
export async function onRequest({request,env}){
 const url=new URL(request.url);
 if(url.protocol!=='https:'||url.hostname!==PREVIEW_HOST)
  return new Response('Not found',{status:404,headers:{'Cache-Control':'no-store'}});
 if(!['GET','HEAD'].includes(request.method))
  return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
 // This WebStudio showroom is not part of the personal website. Keep it
 // unreachable from the canonical preview unless explicitly opted into.
 if(url.searchParams.get('studio-preview')!=='1')
  return new Response('Not found',{status:404,headers:{'Cache-Control':'no-store'}});
 let approved=null;
 try{approved=(await selectedPreview(env?.WS_DB))?.themeId||null}catch{}
 if(!ids.has(approved))approved=null;
 const candidate=url.searchParams.get('theme');
 const initial=ids.has(candidate)?candidate:(approved||SHOWROOM_THEMES[0][0]);
 const cards=SHOWROOM_THEMES.map(([id,title,description],i)=>{
  const chosen=id===initial?'true':'false';
  const stage=id===approved?'<span class="ws-gallery-staged">Staged on homepage</span>':'';
  return '<li><button type="button" data-theme-choice="'+id+'" aria-pressed="'+chosen+'" aria-controls="ws-showroom-frame">'+
   '<span class="ws-gallery-number">'+String(i+1).padStart(2,'0')+'</span>'+
   '<span class="ws-gallery-copy"><strong>'+title+'</strong><small>'+description+'</small></span>'+stage+'</button></li>';
 }).join('');
 const html='<!doctype html><html lang="en"><head><meta charset="utf-8">'+
  '<meta name="viewport" content="width=device-width,initial-scale=1">'+
  '<meta name="robots" content="noindex,nofollow,noarchive">'+
  '<title>10 Complete WebStudio Themes — Personal Preview Gallery</title>'+
  '<link rel="stylesheet" href="/personal-preview-theme-showroom-v1.css?v=1.0.0">'+
  '<script src="/personal-preview-theme-showroom-v1.js?v=1.0.0" defer></script>'+
  '</head><body data-ws-gallery="true" data-ws-gallery-initial="'+initial+'">'+
  '<header class="ws-gallery-header"><div class="ws-gallery-header-main">'+
  '<a class="ws-gallery-back" href="/">← Personal portfolio preview</a>'+
  '<span class="ws-gallery-eyebrow">READ-ONLY · ORIGINAL COMPLETE THEME PACKAGES</span>'+
  '<h1>Explore all 10 WebStudio themes</h1>'+
  '<p>These are the original full standalone designs. The personal homepage has one separately staged theme at a time. Browsing here never changes that selection or publishes anything live.</p>'+
  '</div><a class="ws-gallery-owner-link" href="https://webstudio-v2.webstudio-admin.pages.dev/admin/theme-workshop.html#manager-release" rel="noopener noreferrer">Owner Theme Manager</a></header>'+
  '<main class="ws-gallery-layout"><section class="ws-gallery-options" aria-label="Ten original WebStudio themes"><h2>Theme collection <span>10 original packages</span></h2>'+
  '<ol>'+cards+'</ol></section>'+
  '<section class="ws-gallery-preview" aria-labelledby="ws-gallery-preview-title">'+
  '<div class="ws-gallery-preview-top"><div><p class="ws-gallery-eyebrow">INDEPENDENT THEME PREVIEW</p><h2 id="ws-gallery-preview-title">Complete design preview</h2></div>'+
  '<div class="ws-gallery-actions"><label for="ws-gallery-device">Viewport</label>'+
  '<select id="ws-gallery-device" aria-label="Preview viewport"><option value="desktop">Desktop</option><option value="tablet">Tablet</option><option value="mobile">Mobile</option></select>'+
  '<a id="ws-gallery-full-link" href="'+path(initial)+'" target="_blank" rel="noopener noreferrer">Open full theme ↗</a></div></div>'+
  '<div class="ws-gallery-frame-wrap" data-viewport="desktop"><iframe id="ws-showroom-frame" title="Standalone WebStudio theme preview" src="'+path(initial)+'" loading="eager" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin"></iframe></div>'+
  '<p class="ws-gallery-note">This isolated first-party preview is a standalone design, not the live portfolio. If an embedded theme restricts framing, use “Open full theme.” Runtime rendering and visual quality require separate inspection.</p>'+
  '<p id="ws-gallery-status" role="status" aria-live="polite" class="ws-gallery-status">Viewing '+SHOWROOM_THEMES.find(([id])=>id===initial)[1]+'.'+(approved?' Homepage stage: '+SHOWROOM_THEMES.find(([id])=>id===approved)[1]+'.':' No verified homepage theme is staged.')+'</p>'+
  '</section></main></body></html>';
 return new Response(request.method==='HEAD'?null:html,{status:200,headers:{
  'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store, max-age=0',
  'X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'no-referrer',
  'Content-Security-Policy':"default-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; frame-ancestors 'none'; script-src 'self'; style-src 'self'; frame-src 'self'; connect-src 'none'",
  'X-WebStudio-Environment':'preview','X-WebStudio-Personal-Stage':approved||'none'
 }});
}
