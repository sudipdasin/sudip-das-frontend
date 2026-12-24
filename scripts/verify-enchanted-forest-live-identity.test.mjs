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
 assert.match(forestCss,/hd-edition-index\{display:none!important\}/);
 assert.match(forestJs,/ENCHANTED FOREST · CINEMATIC WOODLAND/);
 assert.match(html,/personal-enchanted-forest-live-v1\.css\?v=1\.1\.0/);
 assert.match(html,/personal-enchanted-forest-live-v1\.js\?v=2\.1\.0/);
 assert.match(html,/hero-display-engine-v327\.js\?v=3\.62\.1/);
 assert.match(forestHero,/forest-scene-v4/);
 assert.match(forestHero,/forest-hanging-leaf/);
 assert.match(forestHero,/forest-moon/);
 assert.match(forestHero,/forest-owl-overlay/);
 assert.match(forestHeroCss,/forest-scene-v4/);
 assert.match(forestHeroCss,/\.forest-leaf/);
 assert.match(forestHeroCss,/cute-owl-hollow/);
 assert.match(forestHeroCss,/ef-owl-blink/);
 assert.match(html,/enchanted-forest-hero-v1\.css\?v=5\.23\.0/);
  assert.match(forestHeroCss,/@media\(min-width:1521px\)/);
  assert.match(forestHeroCss,/width:min\(1715px,calc\(100% - 112px\)\)!important/);
  assert.match(forestHeroCss,/@media\(min-width:1100px\) and \(max-width:1520px\)/);
  assert.match(forestHeroCss,/width:calc\(100% - 64px\)!important/);
 assert.match(githubPortal,/data-gh-theme="enchanted-forest"/);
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


test('Forest particle motion is visibility-aware, layout-stable and cleaned up',()=>{
 const start=forestHero.indexOf('  // Firefly fields cache their geometry and animate only while near the viewport.');
 const end=forestHero.indexOf('  // Forest identity copy belongs',start);
 assert.ok(start>=0&&end>start,'visibility-aware motion controller must exist');
 const motion=forestHero.slice(start,end);
 const frameStart=motion.indexOf('const flyFrame=now=>{');
 const frameEnd=motion.indexOf('const onOrientation=',frameStart);
 assert.ok(frameStart>=0&&frameEnd>frameStart,'animation frame callback must be isolated');
 const frame=motion.slice(frameStart,frameEnd);
 assert.doesNotMatch(frame,/getBoundingClientRect|getComputedStyle/,'animation frames must not trigger layout measurements');
 assert.match(motion,/new IntersectionObserver/,'offscreen sections must be observed');
 assert.match(motion,/body\.dataset\.forestHeroVisible/,'hero CSS effects follow hero visibility');
 assert.match(motion,/body\.dataset\.forestPageVisible/,'CSS effects pause while the document is hidden');
 assert.match(forestHeroCss,/data-forest-hero-visible="false"/);
 assert.match(forestHeroCss,/data-forest-page-visible="false"/);
 assert.match(forestHeroCss,/\.forest-firefly-field \.forest-firefly\{animation:none!important\}/);
 assert.match(motion,/entry\.isIntersecting/,'only intersecting sections may animate');
 assert.match(motion,/new ResizeObserver/,'geometry must update through resize notifications');
 assert.match(motion,/contentRect\.width/);
 assert.match(motion,/contentRect\.height/);
 assert.match(motion,/document\.addEventListener\('visibilitychange',onVisibility\)/);
 assert.match(motion,/if\(document\.hidden\)stopFrame\(\)/);
 assert.match(motion,/else\{last=performance\.now\(\);scheduleFrame\(\)\}/);
 assert.match(motion,/fields\.some\(group=>group\.visible\)/,'no RAF should run when every section is outside the viewport');
 assert.match(motion,/intersectionObserver\?\.disconnect\(\);resizeObserver\?\.disconnect\(\)/);
 assert.match(motion,/document\.removeEventListener\('visibilitychange',onVisibility\)/);
 assert.match(motion,/if\(!motionAllowed\)\{fields\.forEach\(group=>group\.field\.remove\(\)\);return\}/);
 assert.match(motion,/const amount=index===0\?\(cinematic\?34:eco\?10:22\):\(eco\?2:cinematic\?5:3\)/);
 assert.match(motion,/timer=setTimeout\(\(\)=>\{/,'animation work is throttled between visible frames');
 assert.match(motion,/\},32\)/,'animation cadence is capped at roughly 30fps');
 assert.doesNotMatch(motion,/setInterval\(|setTimeout\([^,]+,\s*0\)/);
});
