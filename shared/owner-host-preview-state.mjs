/* Owner-authoritative environment map.
 * The Pages root hostname is PREVIEW. Only sudipdas.is-a.dev is LIVE.
 * Hostname-specific Pages Functions share immutable static assets, not
 * release authorization or database state. No D1 writes, no preview
 * auto-publish and no separate invented preview-personalweb hostname.
 */
import {validatePersonalBundle} from './personal-release-contract.mjs';
import {assertNativeShell,NATIVE_LAYOUT_IDS} from './live-release-state.mjs';
export const PREVIEW_HOST='sudip-das-frontend.pages.dev';
export const LIVE_HOST='sudipdas.is-a.dev';
export const PREVIEW_SCOPE='webstudio:owner:preview';
const original='<body class="ws-parity" data-theme="neon-studio" data-approved-theme="neon-studio">';
const validThemes=new Set(NATIVE_LAYOUT_IDS);
export async function selectedPreview(db){
 if(!db?.prepare)return null;
 const [staged,selected]=await Promise.all([
  db.prepare('SELECT bundle_json,revision,approval_state FROM ws_owner_personal_release_v1 WHERE site_scope=?')
   .bind(PREVIEW_SCOPE).first(),
  db.prepare('SELECT theme_id,updated_at_ms FROM ws_owner_theme_preview_selection_v2 WHERE site_scope=?')
   .bind(PREVIEW_SCOPE).first()
 ]);
 if(!staged||!selected||staged.revision!==selected.updated_at_ms||
  !Number.isSafeInteger(staged.revision)||staged.revision<1||
  !['staged','requested'].includes(staged.approval_state))return null;
 let bundle;try{bundle=validatePersonalBundle(JSON.parse(staged.bundle_json))}
 catch{return null}
 if(!validThemes.has(bundle.themeId)||bundle.themeId!==selected.theme_id)return null;
 return {themeId:bundle.themeId,revision:staged.revision};
}
export function renderOwnerPreview(html,chosen=null){
 assertNativeShell(html);
 if(typeof html!=='string'||!html.includes('</head>')||
  html.includes('data-ws-live-native-approved=')||
  html.includes('data-ws-catalog-release=')||
  html.includes('data-ws-preview-only='))
  throw Error('PREVIEW_SHELL_NOT_PRISTINE');
 let attrs=' data-ws-preview-only="true"';
 if(chosen!==null){
  if(!validThemes.has(chosen.themeId)||!Number.isSafeInteger(chosen.revision)||chosen.revision<1)
   throw Error('PREVIEW_STAGE_NOT_VERIFIED');
  attrs+=' data-ws-preview-available-theme="'+chosen.themeId+'"'+
   ' data-ws-release-revision="'+chosen.revision+'"'+
   ' data-ws-release-state="verified"';
 }
 // Register this environment BEFORE the original deferred native theme JS.
 // It prevents visitor/request forms from dispatching production requests.
 return html.replace('</head>',
  '<script>window.PORTFOLIO_PREVIEW_MODE=true;</script></head>')
  .replace(original,original.slice(0,-1)+attrs+'>');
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
