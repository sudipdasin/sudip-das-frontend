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

test('Enchanted Forest restores the original open woodland scene without added branches, portrait frame or tree hollow',()=>{
 assert.match(forestHeroJs,/const canopy=\[/);
 assert.match(forestHeroJs,/const trunks=\[/);
 assert.match(forestHeroJs,/const vines=\[/);
 assert.match(forestHeroJs,/forest-leaf/);
 assert.match(forestHeroJs,/forest-firefly/);
 assert.doesNotMatch(forestHeroJs,/forest-owl|owl-hollow|portrait-hollow|portrait-tree-bark|branch-highlight|class:'branch'/);
 assert.doesNotMatch(forestHeroCss,/\.branch\{|\.portrait-hollow|\.forest-scene-v4/);
 assert.doesNotMatch(interactionCss,/forest-scene|portrait-hollow|\.hero-art \.core/);
 assert.match(html,/enchanted-forest-hero-v1\.js\?v=7\.1\.0/);
});

test('Enchanted Forest fireflies retain subtle motion and reduced-motion support',()=>{
 assert.match(forestHeroJs,/forest-firefly/);
 assert.match(forestHeroCss,/@keyframes forest-drift/);
 assert.match(forestHeroCss,/@media\(prefers-reduced-motion:reduce\)/);
});

test('Enchanted Forest visitor panels remain readable and responsive',()=>{
 assert.match(html,/enchanted-forest-interaction-fixes-v1\.css\?v=1\.7\.0/);
 for(const token of ['#ws-atmosphere-control .ws-atmo-status','data-theme="enchanted-forest"] > .gh-hero-panel','project-explorer-controls','.pv-hub-panel-v2'])assert.ok(interactionCss.includes(token),'missing '+token);
 assert.match(interactionCss,/@media\(max-width:900px\)/);
 assert.match(interactionCss,/@media\(max-width:560px\)/);
 assert.doesNotMatch(interactionCss,/portrait-hollow|forest-scene|forest-owl|\.hero-art/);
});

test('Cinematic atmosphere remains available without adding tree or portrait decorations',()=>{
 assert.doesNotMatch(engine,/document\.body\.dataset\.theme==='enchanted-forest'\)tier='balanced'/);
 assert.match(shaders,/u_theme==7\).*Enchanted Forest/s);
 assert.match(html,/atmosphere-shaders-v325\.js\?v=3\.62\.2/);
 assert.match(engine,/if\(tier==='cinematic'&&\(slowDevice\|\|degraded>=1\|\|!browserGPU\(\)\)\)tier='balanced'/);
 assert.match(audio,/function cricket\(\)/);
 assert.doesNotMatch(forestHeroJs,/forest-owl|portrait-hollow|branch-highlight/);
});

test('Enchanted Forest scene sync is repeatable and removes old scene elements before rebuilding',()=>{
 assert.match(forestHeroJs,/const sync=\(\)=>/);
 assert.match(forestHeroJs,/art\.querySelectorAll\('\.forest-leaf,\.forest-firefly,\.forest-scene'\)\.forEach\(n=>n\.remove\(\)\)/);
 assert.match(forestHeroJs,/picker\.addEventListener\('change',sync\)/);
});

