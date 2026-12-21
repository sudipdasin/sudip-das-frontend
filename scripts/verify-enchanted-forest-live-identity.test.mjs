import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext, Script} from 'node:vm';
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
const html=await read('index.html'),consistency=await read('webstudio-live-theme-consistency-v1.css');
const forestJs=await read('personal-enchanted-forest-live-v1.js');
const forestHeroJs=await read('enchanted-forest-hero-v1.js');
const forestHeroCss=await read('enchanted-forest-hero-v1.css');
const interactionCss=await read('enchanted-forest-interaction-fixes-v1.css');
const approval=await read('webstudio-live-theme-approval-v1.js');
const audio=await read('atmosphere-audio-v328.js'),engine=await read('atmosphere-engine-v328.js');
const shaders=await read('atmosphere-shaders-v325.js');
const library=await read('personal-theme-library.js'),registry=await read('personal-native-worlds-v1.js');
const liveWorld=await read('personal-native-live-world-v1.js'),liveEffects=await read('personal-native-live-effects-v1.js');
const parity=await read('webstudio-parity.js');
const githubHero=await read('github-hero-explorer-v324.js'),githubCss=await read('github-hero-explorer-v324.css'),githubPortal=await read('github-hero-portal-v3312.css'),githubOpaque=await read('github-hero-opaque-v3313.css');
const svg=await read('webstudio/native-preview-worlds/enchanted-forest/firefly-glade.svg');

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
 assert.match(html,/production-v3\.75\.0/);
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
 assert.match(forestJs,/__wsAtmosphere328/);assert.match(forestJs,/data-atmosphere-mode/);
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

test('Enchanted Forest restores the portfolio CTA and GitHub explorer initializes its interactions',()=>{
 assert.match(parity,/Explore selected projects and experience\./);
 assert.match(parity,/Practical software, systems, service and creative technology\./);
 for(const href of ["#projects","#experience","#contact"])assert.ok(parity.includes(href),'missing restored CTA destination '+href);
 assert.ok(parity.includes("themeSelect.addEventListener('change', syncForestCta)"));
 assert.match(forestHeroCss,/\.ws-forest-cta-actions a\.ws-forest-cta-primary/);
 assert.match(githubHero,/const brief=CREATE\('small','gh-hero-profile-brief'/);
 assert.doesNotMatch(githubHero,/words\.querySelector/);
 assert.match(githubHero,/trigger\.addEventListener\('click'/);
 assert.match(githubHero,/refresh\.addEventListener\('click'/);
 assert.match(html,/github-hero-explorer-v324\.js\?v=3\.27\.0/);
 assert.match(html,/webstudio-parity\.js\?v=3\.72\.1/);
 assert.match(html,/enchanted-forest-hero-v1\.css\?v=5\.19\.0/);
});
test('Enchanted Forest preserves the forest hollow while removing the large portrait card',()=>{
 for(const token of ['enchanted-forest-hero-v1.js?v=5.13.0','enchanted-forest-hero-v1.css?v=5.19.0'])assert.ok(html.includes(token),'missing '+token);
 assert.ok(!html.includes('enchanted-forest-interaction-fixes-v1.css'),'later visual overrides must not load');
 assert.ok(!forestHeroJs.includes("class:'forest-owl'"),'old owl renderer must be removed');
 for(const token of ['forest-scene-v4','const trees=[','class:\'profile-hollow-shadow\'','class:\'cute-owl-head\'','class:\'cute-owl-hollow\'','sudip-das-portrait.jpg','forest-leaf','forest-firefly'])assert.ok(forestHeroJs.includes(token),'missing '+token);
 assert.match(forestHeroJs,/owl-neighbor-tree-detail/);assert.match(forestHeroJs,/scale\(\.72\)/);assert.match(forestHeroJs,/cute-owl-chest-feather/);assert.match(forestHeroJs,/translate\(1210 0\) scale\(-\.78 \.78\)/);
 assert.doesNotMatch(forestHeroJs,/const leftHole=/,'owl must not be placed in the far-left tree');
 for(const token of ['.forest-scene .branch{','.forest-scene .forest-owl','.hero-art .forest-leaf','.hero-art .forest-firefly','.profile-hollow-shadow','.cute-owl-head','.cute-owl-blink','ef-cute-owl-blink','Focused live refinement: remove the large framed portrait card','.hero-art .core{display:none!important}','@keyframes forest-firefly-natural'])assert.ok(forestHeroCss.includes(token),'missing '+token);
  assert.match(forestJs,/cinematic'\?12/);assert.match(forestJs,/eco'\?8:18/);
  assert.match(forestJs,/Math\.pow\(wave,2\.6\)/);assert.match(forestJs,/Math\.cos\(t\*\.31\+p\.phase\)/);
  assert.match(forestHeroJs,/cinematic\?8/);assert.match(forestHeroJs,/tier==='eco'\?8:16/);
});
test('Enchanted Forest owl stays fixed in its hollow while only its eyes blink and glow',()=>{
 assert.match(forestHeroJs,/ef-cute-owl-opening-clip/);
 assert.ok(forestHeroJs.includes("'clip-path':'url(#ef-cute-owl-opening-clip)'"),'owl head must be clipped to the hollow opening');
 assert.ok(forestHeroCss.includes('.forest-scene-v4 :is(.owl-neighbor-tree-detail,.cute-owl-head')&&forestHeroCss.includes('animation:none!important;'),'owl body and non-eye elements must remain static');
 assert.ok(forestHeroCss.includes('animation:ef-owl-eye-glow 4.8s ease-in-out infinite alternate!important;'),'eye glow is the only allowed light animation');
 assert.ok(forestHeroCss.includes('animation:ef-cute-owl-blink 12s linear infinite!important;'),'owl blink must have a long pause between blinks');
 assert.ok(forestHeroCss.includes('@keyframes ef-cute-owl-blink{0%,94%{transform:scaleY(0)}96.5%,98%{transform:scaleY(7)}100%{transform:scaleY(0)}}'),'owl eyelids should close briefly near the end of the long cycle');
 assert.ok(forestHeroCss.includes('animation:ef-owl-eye-glow 4.8s ease-in-out infinite alternate!important;'),'eyes should glow softly throughout the open-eye pause');
  assert.match(forestHeroJs,/translate\(7 356\) scale\(\.72\)/,'owl must remain anchored to the opening');
 assert.match(forestHeroJs,/M-26 9C-26 -6 -15 -16 -2 -18C12 -20 24 -10 27 3C30 18 19 31 4 34C-11 37 -24 25 -26 9Z/,'owl clip must match the opening in head-local coordinates');
 assert.match(forestHeroJs,/if\(!hero\.querySelector\('\.forest-scene-v4'\)\)scene\(\)/,'atmosphere updates must not rebuild and jump the owl');
 assert.doesNotMatch(forestHeroJs,/hero\.querySelectorAll\('\.forest-scene,\.forest-firefly,\.forest-owl-overlay'\)\.forEach\(n=>n\.remove\(\)\);art\.querySelectorAll/,'active sync must not remove the whole forest scene');
  assert.match(forestHeroCss,/owl-neighbor-tree-detail\s*\{/);
 assert.ok(forestHeroCss.includes('transition:none!important;'),'owl must not transition or drift');
 assert.match(forestHeroCss,/\.cute-owl-head\{transform-box:view-box!important;transform-origin:0 0!important/,'owl transform origin must use the SVG viewBox origin');
 assert.doesNotMatch(forestHeroCss,/\.cute-owl-head\{transform-box:fill-box;transform-origin:center/,'center transform origin must not shift the owl');
 assert.match(forestHeroCss,/\.forest-owl,\.owl-body,\.owl-face,\.owl-wing,\.owl-claws,\.owl-perch,\.owl-blink\)\s*\{\s*animation:none!important/,'legacy owl animation classes must be disabled');
});
test('Enchanted Forest uses its own hero identity label and restores other themes',()=>{
 assert.match(parity,/heroEyebrow\.textContent!==label/);
 assert.match(parity,/label=forest\?'Enchanted Forest':originalHeroEyebrow/);
 assert.match(parity,/removeForestBrandStrip/);
 assert.match(parity,/creative direction/);
 assert.match(forestHeroCss,/\.actions>\.gh-hero-shell\s*\{\s*display:flex!important/,'GitHub action must be visible in Enchanted Forest');
 assert.match(parity,/digital atelier/);
 assert.ok(parity.includes('digital atelier')&&parity.includes('0?1'),'top Digital Atelier / 01 label should be matched as a unit');
 assert.match(parity,/obsoleteLabels\.has\(textOf\(el\)\)/);
 assert.match(parity,/creative direction/);
 assert.match(parity,/identityObserver\.observe\(document\.body/);
 assert.match(parity,/themeSelect\.addEventListener\('change',syncThemeIdentity\)/);
 assert.match(html,/webstudio-parity\.js\?v=3\.72\.1/);
});
test('Enchanted Forest removes both obsolete atelier labels and restores a themed GitHub popup',()=>{
 assert.match(githubHero,/if\(!original&&actions/,'GitHub action should be restored if another adapter removed it');
 assert.match(githubHero,/GitHub/,'GitHub control should retain the live button label');
 assert.match(githubHero,/Explore public work/,'GitHub control should match the live button subtitle');
 assert.match(githubHero,/gh-hero-icon/,'GitHub control should retain the live icon');
 assert.match(githubHero,/knownThemes=new Set\(\[[^\]]*'enchanted-forest'/,'GitHub popup must recognize the forest theme');
 assert.match(githubPortal,/data-gh-theme="enchanted-forest"/,'portaled GitHub popup needs woodland palette tokens');
 assert.match(githubPortal,/#0b1d14/,'forest popup must use the revised deep-woodland surface');
 assert.match(githubOpaque,/data-gh-theme="enchanted-forest"/,'portaled GitHub popup needs an opaque woodland surface');
 assert.match(githubOpaque,/#0b1d14/,'opaque forest popup must use the revised woodland surface');
 assert.match(html,/github-hero-explorer-v324\.js\?v=3\.27\.0/);
 assert.match(html,/github-hero-portal-v3312\.css\?v=3\.31\.7/);
 assert.match(html,/github-hero-opaque-v3313\.css\?v=3\.31\.6/);
});
test('Enchanted Forest renderer preserves the original video-reference scene lifecycle',()=>{
 for(const token of ["picker.addEventListener('change',sync)","ws-atmosphere-change","new MutationObserver(sync)","hero.prepend(s)"])assert.ok(forestHeroJs.includes(token),'missing '+token);
});

test('Enchanted Forest preserves native hero actions and scopes the owl animation',()=>{
 assert.doesNotMatch(forestHeroCss,/\.hero-text>\.actions>\*\{display:none!important\}/);
 assert.match(forestHeroCss,/\.hero-text>\.actions>a\.button\{\s*display:inline-flex!important/);
 assert.match(forestHeroCss,/\.cute-owl-blink\{\s*transform-box:fill-box!important;transform-origin:center!important;/);
 assert.match(html,/enchanted-forest-hero-v1\.css\?v=5\.19\.0/);
});


test('Enchanted Forest label cleanup cannot remove hero actions and GitHub trigger uses woodland tokens',()=>{
 assert.match(parity,/el\.children\.length===0&&obsoleteLabels\.has\(textOf\(el\)\)/);
 assert.doesNotMatch(parity,/lowerDossier\.remove\(\)|for\(const el of paired\)el\.remove\(\)/);
 assert.match(githubCss,/body\.ws-parity \.hero \.actions \.gh-hero-shell/);
 assert.match(consistency,/body\.ws-parity\[data-theme="enchanted-forest"\] \.gh-hero-shell\{--gh-bg:#0b281f;--gh-surface:#133e32/);
 assert.match(consistency,/--gh-accent:#bdff85/);
});
