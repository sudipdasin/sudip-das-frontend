/* Owner-authoritative environment map.
 * The Pages root hostname is PREVIEW. Only sudipdas.is-a.dev is LIVE.
 * Hostname-specific Pages Functions share immutable static assets, not
 * release authorization or database state. The read-only D1 preview catalog
 * allows ten native themes; one D1 bundle remains the active staged default.
 * No preview-to-LIVE publication or separate preview-personalweb hostname.
 */
import {validatePersonalBundle,defaultPersonalBundle} from './personal-release-contract.mjs';
import {assertNativeShell,NATIVE_LAYOUT_IDS} from './live-release-state.mjs';
import {renderPersonalDesignHead} from './personal-design-bridge.mjs';
export const PREVIEW_HOST='sudip-das-frontend.pages.dev';
export const LIVE_HOST='sudipdas.is-a.dev';
export const PREVIEW_SCOPE='webstudio:owner:preview';
const original='<body class="ws-parity" data-theme="neon-studio" data-approved-theme="neon-studio">';
const sourcePreviewAssignment='window.PORTFOLIO_PREVIEW_MODE=false;';
const previewAssignment='window.PORTFOLIO_PREVIEW_MODE=true;';
const validThemes=new Set(NATIVE_LAYOUT_IDS);
const THEME_PACKAGE_SHA256=Object.freeze({
 'cosmic-aurora':'2878dac789a112de8af3402f61f80ed6ccd590c80df2af8d1040a3ba48ef10d9',
 'noir-atelier':'afbd4ff9855a28e9fd642735a8dd9b0afdab88c8d2b63b3f66834ce1ec97e47a',
 'prism-tide':'8859eae3b0e3955e0906cf6771660ca10ecc1423b7ce93d20658f7da8410b48b',
 'kinetic-pop':'70048b3e96245a9f20a6c176e264d046b8e2b6bc80c54f11400063e6a109b150',
 'emerald-sanctuary':'100d900b596fb39149fe3bce58398f364d7046d73753b0819937c7bdd7f02577',
 'holo-future':'b6c5e88c21584300ba1f8442b127f11cf85d6c28436083bf2b4291515f052bc5',
 'aether-canvas':'3891fc7d2632e421cb4634078fa6a591d4143c977f4f233dbbb263b16dd7cc2d',
 'enchanted-forest':'7d839b631c6c08eba052218406b4e55df6f5a0d0c299dfb39a52e87e3795b5fc',
 'chrono-bloom':'1cb1c6a2c9d58f6f351592194572b3a6021f0280b9ffc8fb29fbad63cf799ae2',
 'velvet-singularity':'73ca55306743d469d733f8f13415300f51f8bd32e324f511cd4164f4c29e4eaa'
});
export async function selectedPreview(db){
 if(!db?.prepare)return null;
 let staged,selected;
 try{
  [staged,selected]=await Promise.all([
   db.prepare('SELECT bundle_json,revision,approval_state FROM ws_owner_personal_release_v1 WHERE site_scope=?')
    .bind(PREVIEW_SCOPE).first(),
   db.prepare('SELECT theme_id,updated_at_ms FROM ws_owner_theme_preview_selection_v2 WHERE site_scope=?')
    .bind(PREVIEW_SCOPE).first()
  ]);
 }catch{return null;}
 if(!staged||!selected||staged.revision!==selected.updated_at_ms||
  !Number.isSafeInteger(staged.revision)||staged.revision<1||
  !['staged','requested'].includes(staged.approval_state)||!validThemes.has(selected.theme_id))return null;
 // If the catalog is unavailable or incomplete, fail closed to the existing
 // single D1-staged theme. Only an exact ten-package hash match unlocks all ten.
 let approvedThemes=[selected.theme_id];
 try{
  const catalog=await db.prepare('SELECT theme_id,package_sha256,approval_state FROM ws_owner_theme_preview_catalog_v1 WHERE site_scope=? ORDER BY theme_id')
   .bind(PREVIEW_SCOPE).all();
  const rows=Array.isArray(catalog?.results)?catalog.results:[];
  const complete=rows.filter(row=>row?.approval_state==='preview-approved'&&
   validThemes.has(row.theme_id)&&row.package_sha256===THEME_PACKAGE_SHA256[row.theme_id])
   .map(row=>row.theme_id);
  if(complete.length===NATIVE_LAYOUT_IDS.length&&
   NATIVE_LAYOUT_IDS.every(id=>complete.includes(id))&&
   new Set(complete).size===NATIVE_LAYOUT_IDS.length)approvedThemes=NATIVE_LAYOUT_IDS;
 }catch{}
 let bundle;try{bundle=validatePersonalBundle(JSON.parse(staged.bundle_json))}
 catch{return null}
 if(!validThemes.has(bundle.themeId)||bundle.themeId!==selected.theme_id)return null;
 return {themeId:bundle.themeId,revision:staged.revision,bundle,approvedThemes};
}
export function renderOwnerPreview(html,chosen=null,requestedThemeId=null){
 assertNativeShell(html);
 if(typeof html!=='string'||!html.includes('</head>')||
  html.includes('data-ws-live-native-approved=')||
  html.includes('data-ws-catalog-release=')||
  html.includes('data-ws-preview-only='))
  throw Error('PREVIEW_SHELL_NOT_PRISTINE');
 // The original portfolio has one late inline bootstrap script which runs
 // while parsing, AFTER the head injection but BEFORE deferred native-worlds
 // registry evaluation. Leaving its PREVIEW_MODE=false resets the preview
 // flag and silently hides the D1-staged theme from the visitor's selector.
 // Preserve production source bytes; override ONLY the preview HTML copy.
 if(html.split(sourcePreviewAssignment).length!==2)
  throw Error('PREVIEW_BOOTSTRAP_SOURCE_DRIFT');
 let attrs=' data-ws-preview-only="true"';
 if(chosen!==null){
  if(!validThemes.has(chosen.themeId)||!Number.isSafeInteger(chosen.revision)||chosen.revision<1)
   throw Error('PREVIEW_STAGE_NOT_VERIFIED');
  const bundle=chosen.bundle?validatePersonalBundle(chosen.bundle):
   defaultPersonalBundle(chosen.themeId);
  if(bundle.themeId!==chosen.themeId)throw Error('PREVIEW_STAGE_NOT_VERIFIED');
  if(requestedThemeId!==null&&requestedThemeId!==chosen.themeId)throw Error('PREVIEW_LINK_STAGE_MISMATCH');
  if(requestedThemeId===chosen.themeId)attrs+=' data-ws-preview-open-theme="'+chosen.themeId+'"';
  const approvedThemes=Array.isArray(chosen.approvedThemes)?
   chosen.approvedThemes.filter(id=>validThemes.has(id)):[chosen.themeId];
  const fullCatalog=approvedThemes.length===NATIVE_LAYOUT_IDS.length&&
   NATIVE_LAYOUT_IDS.every(id=>approvedThemes.includes(id))&&
   new Set(approvedThemes).size===NATIVE_LAYOUT_IDS.length;
  const singleStage=approvedThemes.length===1&&approvedThemes[0]===chosen.themeId;
  if(!fullCatalog&&!singleStage)throw Error('PREVIEW_THEME_CATALOG_NOT_VERIFIED');
  attrs+=' data-ws-preview-available-theme="'+chosen.themeId+'"'+
   ' data-ws-preview-available-themes="'+approvedThemes.join(',')+'"'+
   ' data-ws-release-revision="'+chosen.revision+'"'+
   ' data-ws-release-state="verified"'+
   ' data-ws-preview-effect="'+bundle.effect+'"'+
   ' data-ws-preview-shader="'+bundle.shaderId+'"'+
   ' data-ws-preview-motion="'+bundle.motion+'"'+
   ' data-ws-preview-world="'+bundle.backgroundId+'"'+
   ' data-ws-preview-plugins="'+bundle.plugins.join(',')+'"'+
   ' data-ws-preview-elements="'+bundle.elements.join(',')+'"';
 }
 // A separate preview-host-only showroom exposes all ten original complete
 // packages for read-only inspection. It does NOT create extra D1 staged
 // releases or grant any of them LIVE publication authority.
 const galleryStatus=chosen===null?'No homepage theme staged':
  'Homepage stage: '+chosen.themeId.split('-').map(x=>
   x.charAt(0).toUpperCase()+x.slice(1)).join(' ');
 const stagedPath=chosen?'/?theme='+encodeURIComponent(chosen.themeId):null;
 const galleryBanner='<nav class="ws-preview-gallery-banner" aria-label="Original WebStudio theme previews">'+
  '<span class="ws-preview-gallery-copy"><strong>10 complete WebStudio designs</strong>'+
  '<small>Original standalone previews · '+galleryStatus+'</small></span>'+
  (stagedPath?'<a href="'+stagedPath+'" aria-label="Activate the selected staged theme on the personal preview">Show staged design ↗</a>':'')+
  '<a href="/preview-themes">View all 10 original themes ↗</a>'+
  // Never show a dead project-evidence or inquiry link when no D1 theme is staged.
  (chosen?'<a href="#ws-source-cases-heading" aria-label="Review public README-backed engineering evidence">Engineering evidence ↗</a>'+
   '<a href="#ws-preview-opportunity-brief" aria-label="Prepare a private local project inquiry">Discuss a project ↗</a>':'')+
  (chosen?'<details class="ws-preview-diagnostics"><summary>Preview health</summary>'+
   '<output id="ws-preview-health-report" aria-live="polite">Checking native panels and runtime layers…</output>'+
   '<small>Shows local browser diagnostics; visual inspection is still required.</small></details>':'')+
  '</nav>';
 // Register this environment BEFORE the original deferred native theme JS.
 // It prevents visitor/request forms from dispatching production requests.
 const designHead=chosen?.bundle?.design?renderPersonalDesignHead(chosen.bundle.design,chosen.themeId):'';
 const previewHead=designHead+'<script>'+previewAssignment+'</script>'+
  '<link rel="stylesheet" href="/personal-preview-gallery-link-v1.css?v=1.4.0">'+
  (chosen===null?'':'<link rel="stylesheet" href="/personal-preview-source-cases-v1.css?v=1.6.0">'+
   '<link rel="stylesheet" href="/personal-native-preview-effects-v1.css?v=1.3.0">'+
    '<script defer src="/personal-native-preview-world-v1.js?v=1.0.0"></script>'+
   '<script defer src="/personal-native-preview-effects-v1.js"></script>'+
   '<script defer src="/personal-preview-health-v1.js?v=1.0.0"></script>'+ 
   '<script defer src="/personal-preview-browser-checks-v1.js?v=1.3.0"></script>'+
   '<script defer src="/personal-preview-viewport-matrix-v1.js?v=1.0.0"></script>'+
   '<script defer src="/personal-preview-mobile-quick-hub-v1.js?v=1.0.0"></script>'+
   '<script defer src="/personal-preview-visual-repair-loader-v1.js?v=1.0.0"></script>'+
   '<script type="module" src="/personal-preview-opportunity-brief-v1.js?v=1.2.0"></script>'+
   '<script type="module" src="/personal-preview-source-cases-v1.js?v=1.6.0"></script>'+
   (requestedThemeId===chosen.themeId?'<script defer src="/personal-preview-staged-open-v1.js?v=1.0.0"></script>':''))+'</head>';
 // Only the verified staged preview HTML selects the updated first-party
 // theme identity engines. New version parameters prevent visitors from
 // running old cached Neon-fallback scripts after a Cloudflare Pages deploy.
 // The production index and approved homepage are not modified.
 const nativeScriptRefs=[
  ['personal-native-worlds-v1.js?v=1.1.0','personal-native-preview-registry-v1.js?v=1.0.0'],
  ['webstudio-engine-mesh-v328.js?v=3.62.1','webstudio-engine-mesh-v328.js?v=3.75.0'],
  ['hero-display-engine-v327.js?v=3.62.1','hero-display-engine-v327.js?v=3.75.0'],
  ['webstudio-five-engine-v329.js?v=3.62.1','webstudio-five-engine-v329.js?v=3.75.0'],
  ['webstudio-experience-v330.js?v=3.62.1','webstudio-experience-v330.js?v=3.75.0']
 ];
 if(chosen!==null&&nativeScriptRefs.some(([oldName])=>!html.includes(oldName)))
  throw Error('NATIVE_PREVIEW_SCRIPT_REFERENCE_DRIFT');
 let previewHtml=html.replace('</head>',previewHead)
  .replace(original,original.slice(0,-1)+attrs+'>')
  .replace(sourcePreviewAssignment,previewAssignment)
  .replace('<main id="top">','<main id="top">'+galleryBanner);
 if(chosen!==null){
  for(const [before,after] of nativeScriptRefs)
   previewHtml=previewHtml.replace(before,after);
 }
 if(previewHtml.includes(sourcePreviewAssignment)||
    previewHtml.split(previewAssignment).length!==3)
  throw Error('PREVIEW_BOOTSTRAP_NOT_ACTIVE');
 return previewHtml;
}
export function previewHeaders(chosen=null){
 return new Headers({
  'Content-Type':'text/html; charset=utf-8',
  'Cache-Control':'no-store, max-age=0',
  'X-Robots-Tag':'noindex, nofollow, noarchive',
  'X-Content-Type-Options':'nosniff',
  'X-WebStudio-Environment':'preview',
  'X-WebStudio-Preview-Host':PREVIEW_HOST,
  'X-WebStudio-Preview-Theme':chosen?.themeId||'original',
  'X-WebStudio-Preview-Revision':String(chosen?.revision||0)
 });
}
