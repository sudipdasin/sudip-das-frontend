import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const file=p=>readFile(join(root,p),'utf8');
const ids=['cosmic-aurora','noir-atelier','prism-tide','kinetic-pop','emerald-sanctuary',
 'holo-future','aether-canvas','enchanted-forest','chrono-bloom','velvet-singularity'];
test('preview visual repair is loaded only in the owner preview after the existing theme layers',async()=>{
 const [state,index,css,loader]=await Promise.all([
  file('shared/owner-host-preview-state.mjs'),file('index.html'),file('personal-preview-visual-repair-v1.css'),file('personal-preview-visual-repair-loader-v1.js')]);
 const start=state.indexOf('const previewHead='),end=state.indexOf("+'</head>'",start);
 const previewHead=state.slice(start,end);
 assert.ok(previewHead.includes('/personal-preview-mobile-quick-hub-v1.js?v=1.0.0'));
 assert.ok(previewHead.includes('/personal-preview-visual-repair-loader-v1.js?v=1.0.0'));
 assert.ok(previewHead.indexOf('personal-preview-mobile-quick-hub-v1.js')<previewHead.indexOf('personal-preview-visual-repair-loader-v1.js'));
 assert.ok(loader.includes("link.href='/personal-preview-visual-repair-v1.css?v=1.0.3'"));
 assert.ok(loader.includes("window.addEventListener('load',append"));
 assert.ok(loader.includes('new MutationObserver'),'final palette must be reapplied after theme selection');
 assert.ok(loader.includes('setTimeout(append,900)'),'final palette must wait for legacy theme CSS to settle');
 assert.ok(loader.includes("attributeFilter:['data-theme']"));
 assert.ok(!index.includes('personal-preview-visual-repair-v1.css'),'preview repair must never be linked by the shared production HTML');
 assert.ok(!state.includes('personal-preview-visual-repair-v1.css')||previewHead.includes('personal-preview-visual-repair-v1.css'));
});
test('all ten themes receive a final shared component palette and responsive layout repair',async()=>{
 const css=await file('personal-preview-visual-repair-v1.css');
 for(const id of ids)assert.ok(css.includes('[data-theme="'+id+'"]'),'missing theme selector '+id);
 for(const selector of ['.hero{','.hero-art','.projects,.capabilities','.project,','.cap,',
  '.work-aside','.foundation-summary','.private-access','.contact-card',
  '.project-discovery','.human-ci-panel','#project-shortlist','.pv-theme-panel',
  '--sig-accent:var(--pv-accent)','--gh-accent:var(--pv-accent)',
  '--ws-accent:var(--pv-accent)!important','--xf-border:var(--pv-edge)!important',
  '--hd-accent:var(--pv-accent)','--wsx-accent:var(--pv-accent)',
  '--ws29-accent:var(--pv-accent)','--ws30-accent:var(--pv-accent)',
  '.actions.ws-signature-actions','.gh-hero-trigger','.pv-intro-hero-cta',
  'main>.hero.hd-hero .hero-text.ws-signature-host','--ci-edge:var(--line)',
  '--pj-accent:var(--pv-accent)','--atmo-accent:var(--pv-accent)',
  '--pv-accent:var(--lime)','--pv-radius:var(--xf-radius,16px)','--pv-shadow:0 16px 40px #0003',
  '#projects .project{border-color:var(--line)!important;}',
  '#capabilities .cap{border-color:var(--line)!important;}',
  '#projects .project{border:1px solid var(--line)!important;box-shadow:var(--pv-shadow)!important;}',
  '--wsx-edge:var(--pv-edge)!important;','--ci-edge:var(--pv-edge)!important;',
  '--pv-accent:#d36bff!important','--pv-accent:#e9c078!important',
  'body.ws-parity[data-theme="cosmic-aurora"] #projects .project{--pv-accent:#d36bff!important;',
  'body.ws-parity[data-theme="cosmic-aurora"] .pv-intro-hero-cta{--pv-accent:#d36bff!important;',
  '.hero .pv-intro-expand','.ws-utility','.pv-mobile-tools-docked','.pv-mobile-tools-launch','grid-template-columns:repeat(2,minmax(0,1fr))!important',
  '@media(max-width:920px)','@media(max-width:600px)','prefers-reduced-motion']){
  assert.ok(css.includes(selector),'missing shared component or viewport rule '+selector);
 }
 let depth=0;
 for(const ch of css){if(ch==='{')depth++;if(ch==='}')depth--;assert.ok(depth>=0,'CSS has an unmatched closing brace');}
 assert.equal(depth,0,'CSS has unclosed blocks');
 assert.ok(!css.includes('[data-theme="aether-canvas]'),'malformed theme selector');
 assert.ok(!css.includes('--ci-shadow:var(--pv-shadow)'),'theme shadow aliases must not be circular');
 assert.ok(!css.includes('--ci-round:var(--pv-radius)'),'theme radius aliases must not be circular');
 assert.ok(!css.includes('--pv-accent:var(--ws-accent'),'theme accent aliases must not be circular');
});
