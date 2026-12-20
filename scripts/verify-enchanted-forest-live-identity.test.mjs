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

test('Enchanted Forest owl is anchored inside the same SVG coordinate system as its tree hollow',()=>{
 assert.ok(forestHeroJs.includes("class:'forest-owl-creature',transform:'translate(1345 394) scale(.68)'"));
 assert.match(forestHeroJs,/insertBefore\(owl,hollowRim\|\|null\)[\s\S]*hollow-front-lip[\s\S]*hero\.prepend\(s\);/);
 assert.match(forestHeroJs,/forest-owl-aperture/);
 assert.ok(forestHeroJs.includes("'clip-path':'url(#forest-owl-aperture)'"),'owl must be clipped to the tree hollow aperture');
 assert.doesNotMatch(forestHeroJs,/forest-owl-overlay|owlLayer/);
 assert.match(forestHeroJs,/owl-hollow-shadow/);
 assert.match(forestHeroJs,/class:'portrait-hollow-tree'/);
 assert.match(forestHeroJs,/class:'portrait-tree-bark'/);
 assert.match(forestHeroJs,/class:'portrait-hollow-inner'/);
 assert.match(interactionCss,/portrait-hollow-tree/);
 assert.match(interactionCss,/portrait-hollow-inner/);
 assert.match(interactionCss,/position:relative!important;z-index:3!important/);
 assert.match(forestHeroCss,/\.forest-scene-v4 \.forest-owl-creature/);
 assert.match(html,/enchanted-forest-hero-v1\.js\?v=7\.0\.0/);
 assert.match(html,/enchanted-forest-hero-v1\.js\?v=7\.0\.0/);
});
test('Enchanted Forest fireflies retain natural glow and reduced-motion support',()=>{
 assert.match(forestHeroJs,/chooseWaypoint/);
 assert.match(forestHeroJs,/prefers-reduced-motion/);
 assert.match(forestHeroCss,/@keyframes ef-firefly-natural/);
 assert.match(forestHeroCss,/@media\(prefers-reduced-motion:reduce\)/);
});

test('Enchanted Forest interaction refinements keep panels readable and responsive',()=>{
 assert.match(html,/enchanted-forest-interaction-fixes-v1\.css\?v=1\.6\.0/);
 for(const token of ['#ws-atmosphere-control .ws-atmo-status','data-theme="enchanted-forest"] > .gh-hero-panel','project-explorer-controls','hollow-front-lip','owl-chest-feather'])assert.ok(interactionCss.includes(token),'missing '+token);
 assert.match(interactionCss,/@media\(max-width:900px\)/);
 assert.match(interactionCss,/@media\(max-width:560px\)/);
 assert.match(forestHeroJs,/owl-chest-feather/);
 assert.match(forestHeroJs,/hollow-front-lip/);
});

test('Cinematic mode remains eligible for Enchanted Forest GPU shaders and fog',()=>{
 assert.doesNotMatch(engine,/document\.body\.dataset\.theme==='enchanted-forest'\)tier='balanced'/);
 assert.match(shaders,/u_theme==7\).*Enchanted Forest/s);
 assert.match(html,/atmosphere-shaders-v325\.js\?v=3\.62\.2/);
 assert.match(engine,/if\(tier==='cinematic'&&\(slowDevice\|\|degraded>=1\|\|!browserGPU\(\)\)\)tier='balanced'/);
 assert.match(interactionCss,/data-atmosphere-mode="cinematic".*forest-mist/s);
 assert.match(interactionCss,/@keyframes ef-bird-flap/);
 assert.match(interactionCss,/@keyframes ef-owl-blink/);
 assert.match(interactionCss,/\.pv-hub-panel-v2/);
 assert.match(forestHeroJs,/bird-wing-left/);
 assert.match(forestHeroJs,/owl-body/);
 assert.match(forestHeroJs,/owl-talons/);
 assert.ok(forestHeroJs.includes("translate(1345 394) scale(.68)"),'owl must use its recessed shared-SVG position');
 assert.ok(interactionCss.includes('carved oval portrait hollow')||interactionCss.includes('carved opening'),'portrait hollow treatment must be documented');
 assert.ok(interactionCss.includes('owl-ear-tufts'),'owl detail styles must exist');
 assert.ok(audio.includes('function cricket()'),'Enchanted Forest cricket synthesis must exist');
 assert.ok(audio.includes("dataset.theme==='enchanted-forest'&&step%2===0"),'crickets must be gated to Enchanted Forest');
 assert.match(forestHeroJs,/existingScene/);
});

test('Enchanted Forest relabelling is idempotent and cannot self-trigger a characterData observer loop',()=>{
 assert.match(forestHeroJs,/const original=node\.nodeValue;const next=original[\s\S]*if\(next!==original\)node\.nodeValue=next;/);
 assert.doesNotMatch(forestHeroJs,/node\.nodeValue=node\.nodeValue\.replace/);
 assert.match(forestHeroJs,/labelObserver=new MutationObserver\(relabel\);labelObserver\.observe\(hero,\{childList:true,subtree:true,characterData:true\}\)/);
});

test('restored forest tree composition keeps the original owl hollow and a static owl with eye-only blinking',()=>{
 assert.match(forestHeroJs,/const trees=\[\s*\{x:25,flip:1,scale:1\.22\},\{x:205,flip:1,scale:\.72\},\{x:1375,flip:-1,scale:1\.3\},\{x:1210,flip:-1,scale:\.78\}\s*\]/);
 assert.match(forestHeroJs,/portrait-hollow-tree/);
 assert.match(forestHeroJs,/translate\(1345 394\) scale\(\.68\)/);
 assert.match(forestHeroJs,/cx:1345,cy:392,rx:51,ry:63/);
 assert.match(interactionCss,/width:clamp\(142px,12vw,174px\)!important;height:clamp\(174px,14\.8vw,212px\)!important/);
 assert.match(interactionCss,/border-radius:50%!important/);
 assert.match(interactionCss,/forest-owl-creature\{\s*animation:none!important/);
 assert.match(interactionCss,/@keyframes ef-owl-eye-blink/);
});
