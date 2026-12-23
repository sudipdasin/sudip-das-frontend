import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const [html,css1,css2,css3,js1,js2]=await Promise.all([
  readFile(new URL('../index.html',import.meta.url),'utf8'),
  readFile(new URL('../living-woodland-theme-v1.css',import.meta.url),'utf8'),
  readFile(new URL('../living-woodland-theme-v2.css',import.meta.url),'utf8'),
  readFile(new URL('../living-woodland-theme-v3.css',import.meta.url),'utf8'),
  readFile(new URL('../living-woodland-theme-v1.js',import.meta.url),'utf8'),
  readFile(new URL('../living-woodland-theme-v2.js',import.meta.url),'utf8')
]);

test('Living Woodland is an optional theme and Neon Studio remains the untouched default',()=>{
  assert.match(html,/<body class="ws-parity" data-theme="neon-studio" data-approved-theme="neon-studio">/);
  assert.match(html,/<option value="living-woodland">Living Woodland · New<\/option>/);
  assert.match(html,/const setTheme=\(theme\)=>\{const value=\[[^\]]*'living-woodland'/);
  assert.match(html,/living-woodland-theme-v1\.css\?v=1\.0\.0/);
  assert.match(html,/living-woodland-theme-v2\.css\?v=2\.1\.0/);
  assert.match(html,/living-woodland-theme-v3\.css\?v=3\.3\.0/);
  assert.match(html,/living-woodland-theme-v1\.js\?v=1\.0\.0/);
  assert.match(html,/living-woodland-theme-v2\.js\?v=2\.1\.0/);
});

test('all Living Woodland styles are isolated to the selected theme and support reduced motion',()=>{
  for(const css of [css1,css2,css3]){
    assert.match(css,/body\[data-theme="living-woodland"\]/);
    assert.match(css,/@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  }
  assert.match(css1,/\.living-woodland-scene/);
  assert.match(css2,/\.living-section-mark/);
  assert.match(css2,/\.living-forest-firefly/);
  assert.match(css3,/\.foundation-summary/);
  assert.match(css3,/\.pv-connect-card/);
});

test('section ecology targets real portfolio sections and the real experience/contact components',()=>{
  for(const id of ['about','projects','experience','capabilities','contact']){
    assert.match(html,new RegExp('id="'+id+'"'));
    assert.match(css3,new RegExp('#'+id+'\\b'));
  }
  for(const selector of ['foundation-summary','foundation-pillar-list','foundation-location',
    'pv-connect-card','pv-connect-primary-link','pv-connect-accordion']){
    assert.ok(html.includes('class="'+selector), 'missing source component '+selector);
    assert.ok(css3.includes('.'+selector), 'missing woodland styling for '+selector);
  }
  assert.doesNotMatch(css3,/body\[data-theme="living-woodland"\] \.timeline\{/,
    'obsolete timeline selector must not be used for the current experience markup');
});

test('SVG scene, leaf navigation, section markers and interaction hooks are theme-gated',()=>{
  assert.ok(js1.includes("body.dataset.theme==='living-woodland'"));
  assert.ok(js1.includes('living-woodland-scene'));
  assert.ok(js1.includes('living-leaf-nav'));
  assert.ok(js2.includes("body.dataset.theme==='living-woodland'"));
  assert.ok(js2.includes('living-section-mark'));
  assert.ok(js2.includes('living-world-label'));
  assert.ok(js2.includes('const sceneArt='));
  assert.equal((js2.match(/<svg class="living-section-art/g)||[]).length,5);
  assert.ok(css3.includes('.living-section-art'));
  assert.ok(css3.includes('.lw-art-root'));
  assert.ok(js2.includes('prefers-reduced-motion: reduce'));
});

test('v3.3 fixes navigation control layout, mobile menu flow and connected project trail',()=>{
  assert.ok(css3.includes('.nav-actions{display:flex'));
  assert.ok(css3.includes('.navlinks.open~.nav-actions'));
  assert.ok(css3.includes('.project-grid:before'));
  assert.ok(css3.includes('.project:nth-child(even)'));
  assert.ok(css3.includes('@media(max-width:600px)'));
  assert.ok(css3.includes('.hero{min-height:540px'));
});
