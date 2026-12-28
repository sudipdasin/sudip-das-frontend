import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext, Script} from 'node:vm';
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
const html=await read('index.html'),consistency=await read('webstudio-live-theme-consistency-v1.css');
const forestCss=await read('personal-enchanted-forest-live-v1.css');
const forestHeroCss=await read('enchanted-forest-hero-v1.css');
const forestHero=await read('enchanted-forest-hero-v1.js');
const forestJs=await read('personal-enchanted-forest-live-v1.js');
const heroDisplay=await read('hero-display-engine-v327.js');
const githubPortal=await read('github-hero-portal-v3312.css');
const githubExplorerCss=await read('github-hero-explorer-v324.css');
const approval=await read('webstudio-live-theme-approval-v1.js');
const audio=await read('atmosphere-audio-v328.js'),engine=await read('atmosphere-engine-v328.js');
const library=await read('personal-theme-library.js'),registry=await read('personal-native-worlds-v1.js');
const liveWorld=await read('personal-native-live-world-v1.js'),liveEffects=await read('personal-native-live-effects-v1.js');
const parity=await read('webstudio-parity.js'),svg=await read('webstudio/native-preview-worlds/enchanted-forest/firefly-glade.svg');

test('LIVE keeps Neon Studio as default and adds Enchanted Forest as an extra selectable theme',()=>{
 assert.match(html,/data-theme="neon-studio" data-approved-theme="neon-studio"/);
 assert.match(html,/<option value="neon-studio" selected>Neon Studio<\/option>/);
 assert.match(html,/<option value="enchanted-forest">Enchanted Forest<\/option>/);
 assert.doesNotMatch(html,/<option value="enchanted-forest" selected>/);
 assert.match(html,/<title>Professional portfolio<\/title>/);
 assert.match(html,/name="description" content="Professional portfolio of Sudip Das\."/);
 assert.match(html,/setTheme\(document\.body\.dataset\.approvedTheme\|\|'neon-studio'\)/);
 assert.doesNotMatch(html,/setTheme\('enchanted-forest'\)/);
 assert.doesNotMatch(html,/data-ws-live-native-approved="true"/);
 assert.match(html,/name="portfolio-visual-build" content="(?:production|preview)-v[0-9]+[.][0-9]+[.][0-9]+"/);
 for(const file of ['personal-enchanted-forest-live-v1.css','personal-enchanted-forest-live-v1.js',
  'webstudio-live-theme-approval-v1.js','webstudio-live-theme-consistency-v1.css'])assert.ok(html.includes(file),'missing '+file);
 assert.doesNotMatch(html,/personal-native-live-world-v1\.js|personal-native-live-effects-v1\.js|personal-native-live-effects-v1\.css/);
 const a=html.indexOf('webstudio-live-theme-approval-v1.js'),b=html.indexOf('personal-native-worlds-v1.js'),c=html.indexOf('personal-theme-library.js');
 assert.ok(a>=0&&a<b&&b<c,'approval must precede native registry and theme gallery');
});
function runApproval(host,initial={},preview=false){
 const assets=[];
 const body={classList:{contains:value=>value==='ws-parity'},dataset:{approvedTheme:'neon-studio',theme:'neon-studio',...initial}};
 const document={body,head:{append:node=>assets.push(node)},querySelector:()=>null,
  createElement:tag=>({tag,dataset:{},setAttribute(key,value){this[key]=value}})};
 const window={PORTFOLIO_PREVIEW_MODE:preview,PORTFOLIO_VISITOR_FEATURES:true};
 runInNewContext(approval,{document,location:{hostname:host},window});
 return {body,window,assets};
}
test('live allowlist adds Enchanted Forest, loads existing live renderers and never changes default',()=>{
 const live=runApproval('sudipdas.is-a.dev');
 assert.equal(live.body.dataset.wsLiveNativeApproved,'true');assert.equal(live.body.dataset.wsCatalogRelease,'enchanted-forest');
 assert.equal(live.body.dataset.wsLiveWorld,'firefly-glade');assert.equal(live.body.dataset.wsLiveEffect,'glow');
 assert.equal(live.body.dataset.wsLiveShader,'none');assert.equal(live.body.dataset.wsLiveMotion,'system');
 assert.equal(live.body.dataset.theme,'neon-studio');assert.equal(live.window.WebStudioLiveThemeApproval.defaultTheme,'neon-studio');
 assert.deepEqual(live.assets.map(x=>x.tag),['link','script','script']);
 assert.equal(live.assets[0].href,'/personal-native-live-effects-v1.css?v=1.0.1');
 assert.equal(live.assets[1].src,'/personal-native-live-world-v1.js?v=1.0.0');
 assert.equal(live.assets[2].src,'/personal-native-live-effects-v1.js?v=1.0.0');
 assert.equal(live.assets[1].async,false);assert.equal(live.assets[2].async,false);
 assert.doesNotMatch(approval,/personal-live-default-theme-v1\.js/);
});
test('live allowlist is production-only and never overwrites an existing D1 release',()=>{
 assert.equal(runApproval('sudip-das-preview.pages.dev').assets.length,0);
 assert.equal(runApproval('sudipdas.is-a.dev',{},true).assets.length,0);
 const old=runApproval('sudipdas.is-a.dev',{wsLiveNativeApproved:'true',wsCatalogRelease:'velvet-singularity',wsLiveWorld:'obsidian-pulse'});
 assert.equal(old.body.dataset.wsCatalogRelease,'velvet-singularity');assert.equal(old.body.dataset.wsLiveWorld,'obsidian-pulse');
 assert.equal(old.assets.length,0);assert.equal(old.window.WebStudioLiveThemeApproval,undefined);
});
test('native registry feeds the approved theme into the visitor gallery and shares the action rail',()=>{
 assert.match(registry,/wsLiveNativeApproved==='true'/);assert.match(registry,/wsCatalogRelease/);
 assert.match(registry,/enchanted-forest/);assert.match(library,/window\.WebStudioNativeWorlds\?\.themes\|\|\[\]/);
 assert.match(library,/const IDS=\[/);assert.match(library,/IDS\.length/);
 assert.match(library,/\.topbar \.nav-actions/);assert.match(engine,/\.topbar \.nav-actions/);
});
test('forest visuals follow shared Atmosphere without independent sound/effect controls',()=>{
 assert.match(forestJs,/__wsAtmosphere328/);
 assert.match(forestJs,/sudip-das-preview\.pages\.dev/);
 assert.match(forestJs,/approvedLive/);
 assert.match(forestJs,/ws-enchanted-fog/);
 assert.match(forestJs,/chooseDirection/);
 assert.doesNotMatch(forestJs,/p\.y-=p\.speed/);
 assert.doesNotMatch(forestJs,/p\.x\+=Math\.sin/);
 assert.match(forestCss,/ef-fog-low/);assert.match(forestCss,/ef-fog-mid/);assert.match(forestCss,/ef-fog-beam/);
 assert.match(forestCss,/\.hd-edition-index\{display:none!important\}/);
 assert.doesNotMatch(forestCss,/\.hd-edition\{display:none!important\}/);
 assert.match(forestCss,/\.ws29-hero-dossier\{display:none!important\}/);
 assert.match(forestJs,/ENCHANTED FOREST · CINEMATIC WOODLAND/);
 assert.match(html,/personal-enchanted-forest-live-v1\.css\?v=1\.2\.0/);
 assert.match(html,/personal-enchanted-forest-live-v1\.js\?v=2\.1\.0/);
 assert.match(html,/hero-display-engine-v327\.js\?v=3\.62\.1/);
 assert.match(forestHero,/forest-scene-v4/);
 assert.match(forestHero,/const items=\[\['SYSTEMS','Built to connect'\],\['LINUX','Open-source tools'\],\['AUTOMATION','Less repeat work'\],\['CRM & SQL','Structured data'\]/);
 assert.match(forestHero,/forest-hanging-leaf/);
 assert.match(forestHero,/forest-moon/);
 assert.match(forestHero,/forest-owl-overlay/);
 assert.match(forestHeroCss,/forest-scene-v4/);
 assert.match(forestHeroCss,/\.forest-leaf/);
 assert.match(forestHeroCss,/cute-owl-hollow/);
 assert.match(forestHeroCss,/ef-owl-blink/);
 assert.match(html,/enchanted-forest-hero-v1\.css\?v=5\.23\.2&forestfix=3/);
  assert.match(forestHeroCss,/@media\(min-width:1521px\)/);
  assert.match(forestHeroCss,/width:min\(1715px,calc\(100% - 112px\)\)!important/);
  assert.match(forestHeroCss,/@media\(min-width:1100px\) and \(max-width:1520px\)/);
  assert.match(forestHeroCss,/width:calc\(100% - 64px\)!important/);
 assert.match(githubPortal,/data-gh-theme="enchanted-forest"/);
 assert.match(githubExplorerCss,/--gh-bg:#0e3040/);
 assert.doesNotMatch(githubExplorerCss,/data-theme="enchanted-forest"/);
 assert.match(githubPortal,/--gh-surface:#493a2a/);
 assert.match(html,/github-hero-portal-v3312\.css\?v=3\.31\.3/);
assert.match(forestJs,/data-atmosphere-mode/);
 assert.match(forestJs,/prefers-reduced-motion/);assert.match(forestJs,/navigator\.connection/);assert.match(forestJs,/MutationObserver/);
 assert.doesNotMatch(forestJs,/picker\.value\s*=\s*['"]enchanted-forest/);
 assert.doesNotMatch(forestJs,/Fireflies on|Forest sound|AudioContext|createElement\(['"]button/);
 assert.match(audio,/ws-atmo-audio-enabled/);assert.doesNotMatch(audio,/ws-audio-ui-sounds|ws-audio-soundscape|Interface sounds|Ambient music/);
 assert.match(audio,/['"]enchanted-forest['"]:\{base:/);assert.match(audio,/One switch enables this theme/);
 assert.match(audio,/MutationObserver/);assert.match(audio,/data-atmosphere-mode/);
});
test('theme palette is coherent across signature, journey, GitHub and Atmosphere modules',()=>{
 for(const token of ['--sig-panel:#0d2b21','--pj-bg:#0b281f','--gh-bg:#0b281f','--atmo-accent:#bdff85','--wsx-accent:#bdff85','#bdff85','#133e32'])assert.ok(consistency.includes(token),'missing '+token);
 for(const selector of ['.pj-launch','.gh-hero-panel','#ws-atmosphere-control','.ws-atmo-audio','.nav-actions'])assert.ok(consistency.includes(selector),'missing '+selector);
 assert.match(consistency,/@media\(max-width:1300px\)/);assert.match(consistency,/@media\(max-width:920px\)/);
 assert.match(consistency,/grid-template-columns:minmax\(0,1fr\) minmax\(0,1fr\) 36px/);
 assert.match(html,/class="nav-actions"/);assert.match(consistency,/\.ws-forest-controls\{display:none!important\}/);
});
test('live browser scripts parse without syntax errors',()=>{
 assert.doesNotThrow(()=>new Script(approval));
 assert.doesNotThrow(()=>new Script(forestJs));
 assert.doesNotThrow(()=>new Script(forestHero));
 assert.doesNotThrow(()=>new Script(heroDisplay));
 assert.doesNotThrow(()=>new Script(audio));
});
test('native Firefly Glade world and glow use the live-only first-party renderers',()=>{
 assert.match(liveWorld,/location\.hostname!=='sudipdas\.is-a\.dev'/);assert.match(liveWorld,/firefly-glade/);
 assert.match(liveEffects,/wsLiveNativeApproved/);assert.match(liveEffects,/shaderId/);
 assert.match(approval,/personal-native-live-world-v1\.js\?v=1\.0\.0/);
 assert.match(approval,/personal-native-live-effects-v1\.js\?v=1\.0\.0/);
 assert.match(approval,/personal-native-live-effects-v1\.css\?v=1\.0\.1/);
 assert.ok(svg.startsWith('<svg'));assert.doesNotMatch(html,/personal-native-live-world-v1\.js|personal-native-live-effects-v1\.js/);
 for(const marker of ['id="projects"','id="experience"','id="private-details"','personal-quick-hub-v2.js','profile-live-content-v2.js','github-hero-explorer-v324.js','project-explorer-unified-v1.js'])assert.ok(html.includes(marker),'missing '+marker);
 assert.doesNotMatch(html,/<body class="ws-portable"/);assert.doesNotMatch(parity,/INTERACTIVE PORTFOLIO|Verified requests available/);
});


test('Forest activation is idempotent across picker, body observer, atmosphere and pageshow notifications',()=>{
 const syncStart=forestHero.indexOf('function sync(event){');
 const syncEnd=forestHero.indexOf('// Forest identity copy',syncStart);
 assert.ok(syncStart>=0&&syncEnd>syncStart,'Forest sync lifecycle must exist');
 const sync=forestHero.slice(syncStart,syncEnd);
 const guard=sync.indexOf("hero.dataset.forestSignature===signature");
 const cancel=sync.indexOf("if(hero.__forestFrame){cancelAnimationFrame");
 assert.ok(guard>=0&&cancel>guard,'duplicate state must return before cancelling or restarting the animation');
 assert.match(sync,/const signature=\[mode,tier,reducedMotion\?'reduced':'motion'\]\.join\('\|'\)/);
 assert.match(sync,/hero\.dataset\.forestMounted='true'/);
 assert.match(sync,/hero\.dataset\.forestSignature=signature/);
 assert.match(sync,/delete hero\.dataset\.forestMounted/);
 assert.match(sync,/delete hero\.dataset\.forestSignature/);
 assert.match(forestHero,/picker\.addEventListener\('change',sync\)/);
 assert.match(forestHero,/new MutationObserver\(sync\)\.observe\(body/);
 assert.match(forestHero,/ws-atmosphere-change/);
});


test('Forest particle workload follows effective Atmosphere tier and respects Eco/mobile caps',()=>{
 const syncStart=forestHero.indexOf('function sync(event){');
 const syncEnd=forestHero.indexOf('// Forest identity copy',syncStart);
 const sync=forestHero.slice(syncStart,syncEnd);
 assert.match(sync,/const cinematic=tier==='cinematic'/,'requested Cinematic mode must not override a safety downgrade');
 assert.match(sync,/const eco=tier==='eco'\|\|tier==='off'/);
 assert.match(sync,/const compact=matchMedia\('\(max-width: 600px\)'\)\.matches/);
 assert.match(sync,/const effectsDisabled=mode==='off'\|\|tier==='off'\|\|eco\|\|reducedMotion/);
 assert.match(sync,/const amount=effectsDisabled\?0:index===0\?\(cinematic\?34:compact\?8:12\):\(cinematic\?5:compact\?0:1\)/);
 assert.match(sync,/const frameInterval=cinematic\?32:50/);
 assert.match(sync,/if\(!effectsDisabled\)/);
 assert.match(sync,/data-atmosphere-tier="cinematic"/);
 assert.match(sync,/drop-shadow\(0 0 2px #baff72\).*drop-shadow\(0 0 5px #63f58a\)/);
});
