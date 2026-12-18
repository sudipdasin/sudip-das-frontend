import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
const html=await read('index.html');
const css=await read('personal-enchanted-forest-live-v1.css');
const js=await read('personal-enchanted-forest-live-v1.js');
const sourcePackage=await read('webstudio/complete-themes/enchanted-forest/index.html');
const parity=await read('webstudio-parity.js');

test('LIVE activates Enchanted Forest through the existing theme selector',()=>{
 assert.match(html,/<body class="ws-parity" data-theme="neon-studio" data-approved-theme="neon-studio">/);
 assert.match(html,/<option value="enchanted-forest" selected>Enchanted Forest<\/option>/);
 assert.match(html,/<title>Enchanted Forest · Sudip Das Portfolio<\/title>/);
 assert.match(html,/personal-enchanted-forest-live-v1\.css/);
 assert.match(html,/personal-enchanted-forest-live-v1\.js/);
 assert.match(js,/picker\.value='enchanted-forest'/);
 assert.match(js,/dispatchEvent\(new Event\('change'/);
 assert.match(html,/project-explorer-unified-v1\.js/);
 assert.match(html,/github-hero-explorer-v324\.js/);
 assert.doesNotMatch(html,/data-ws-live-native-approved="true"/);
});

test('the visual identity covers the native portfolio, panels and Project Explorer',()=>{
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
 assert.match(css,/\.ws29-hero-dossier\{display:none!important\}/);
 assert.match(css,/--ws-accent:#bdff85/);
 assert.match(css,/\.ws-visitor-quick-panel/);
 assert.doesNotMatch(parity,/INTERACTIVE PORTFOLIO|Verified requests available/);
});

test('forest ambience is lightweight, optional and respects browser motion preferences',()=>{
 assert.match(js,/location\.hostname!=='sudipdas\.is-a\.dev'/);
 assert.match(js,/prefers-reduced-motion/);
 assert.match(js,/navigator\.connection\?\.saveData/);
 assert.match(js,/requestAnimationFrame/);
 assert.match(js,/Fireflies on/);
 assert.match(js,/Forest sound off/);
 assert.match(js,/sound\.addEventListener\('click',toggleSound\)/);
 assert.match(js,/pagehide/);
 assert.match(js,/AudioContext/);
 assert.match(js,/firefly-glade\.svg/);
});

test('the original first-party Firefly Glade art is reused without replacing portfolio data',async()=>{
 const svg=await readFile(new URL('../webstudio/native-preview-worlds/enchanted-forest/firefly-glade.svg',import.meta.url),'utf8');
 assert.ok(svg.startsWith('<svg'));
 assert.match(sourcePackage,/data-forest-choice="firefly-glade"/);
 for(const marker of ['id="projects"','id="experience"','id="private-details"',
  'personal-quick-hub-v2.js','profile-live-content-v2.js',
  'github-hero-explorer-v324.js','project-explorer-unified-v1.js'])
  assert.ok(html.includes(marker),'native feature missing: '+marker);
 assert.doesNotMatch(html,/<body class="ws-portable"/);
});
