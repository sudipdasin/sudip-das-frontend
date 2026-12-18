import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
const html=await read('index.html');
const css=await read('personal-enchanted-forest-live-v1.css');
const js=await read('personal-enchanted-forest-live-v1.js');
const native=await read('personal-native-worlds-v1.js');
const world=await read('personal-native-live-world-v1.js');
const effects=await read('personal-native-live-effects-v1.js');
const sourcePackage=await read('webstudio/complete-themes/enchanted-forest/index.html');

test('LIVE defaults to the owner-requested original Enchanted Forest theme',()=>{
 assert.match(html,/<body[^>]*data-theme="enchanted-forest"/);
 assert.match(html,/data-approved-theme="enchanted-forest"/);
 assert.match(html,/data-ws-live-native-approved="true"/);
 assert.match(html,/data-ws-catalog-release="enchanted-forest"/);
 assert.match(html,/data-ws-live-world="firefly-glade"/);
 assert.match(html,/personal-enchanted-forest-live-v1\.css/);
 assert.match(html,/personal-native-live-effects-v1\.css/);
 assert.match(html,/personal-native-live-world-v1\.js/);
 assert.match(html,/personal-native-live-effects-v1\.js/);
 assert.match(html,/personal-enchanted-forest-live-v1\.js/);
 assert.match(html,/<title>Enchanted Forest · Sudip Das Portfolio<\/title>/);
 assert.match(html,/project-explorer-unified-v1\.js/);
 assert.match(html,/github-hero-explorer-v324\.js/);
});

test('the native theme selector keeps the original choices and safely adds Enchanted Forest',()=>{
 assert.match(native,/const original=\['orbit','editorial','terminal','aurora-peak','neon-studio','design-2','bento'\]/);
 assert.match(native,/body\?\.dataset\.wsLiveNativeApproved==='true'/);
 assert.match(native,/option\.value=theme\.id/);
 assert.match(html,/id="theme-select"/);
 assert.match(html,/data-approved-theme="enchanted-forest"/);
});

test('the visual identity covers the live shell, portfolio data panels and project explorer',()=>{
 for(const selector of ['.topbar','.hero','.hero-art','.core','.float-card','.button.primary',
  '.ticker','.intro-grid','.proof-row','.project-grid','.project','.timeline',
  '.private-access','.vault-accordion','.capabilities','.contact-card',
  '.project-explorer-card','.project-explorer-search','.pv-hub-panel-v2'])
  assert.ok(css.includes(selector),'missing Enchanted Forest component style: '+selector);
 for(const token of ['#071c18','#133e32','#f3f5df','#b4d5c4','#bdff85','#ffce87'])
  assert.ok(css.includes(token),'missing original theme token '+token);
 assert.match(css,/Georgia/);
 assert.match(css,/border-radius:999px/);
 assert.match(css,/prefers-reduced-motion/);
 assert.match(css,/forced-colors/);
});

test('live forest ambience is lightweight, optional and respects browser motion preferences',()=>{
 assert.match(js,/location\.hostname!=='sudipdas\.is-a\.dev'/);
 assert.match(js,/prefers-reduced-motion/);
 assert.match(js,/navigator\.connection\?\.saveData/);
 assert.match(js,/requestAnimationFrame/);
 assert.match(js,/Fireflies on/);
 assert.match(js,/Forest sound off/);
 assert.match(js,/sound\.addEventListener\('click',toggleSound\)/);
 assert.doesNotMatch(js,/audio\.resume\(\).*?setInterval/s);
 assert.match(js,/pagehide/);
 assert.match(js,/AudioContext/);
});

test('the exact original first-party firefly-glade artwork is used without replacing the portfolio shell',async()=>{
 assert.match(world,/'enchanted-forest':\["moonriver","firefly-glade"/);
 assert.match(world,/body\.dataset\.wsLiveNativeApproved!=='true'/);
 assert.match(world,/native-preview-worlds\/\x27\+theme\+\x27\//);
 assert.match(effects,/body\.dataset\.wsLiveNativeApproved!=='true'/);
 assert.match(html,/data-ws-live-world="firefly-glade"/);
 const svg=await readFile(new URL('../webstudio/native-preview-worlds/enchanted-forest/firefly-glade.svg',import.meta.url),'utf8');
 assert.ok(svg.startsWith('<svg'));
 assert.match(sourcePackage,/data-forest-choice="firefly-glade"/);
 assert.match(html,/id="projects"/);
 assert.match(html,/id="experience"/);
 assert.match(html,/id="private-details"/);
 assert.match(html,/personal-quick-hub-v2\.js/);
 assert.match(html,/profile-live-content-v2\.js/);
 assert.match(html,/github-hero-explorer-v324\.js/);
 assert.match(html,/project-explorer-unified-v1\.js/);
 assert.doesNotMatch(html,/<body class="ws-portable"/);
});
