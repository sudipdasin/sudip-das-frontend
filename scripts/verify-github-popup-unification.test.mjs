import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=path=>readFile(resolve(root,path),'utf8');

test('GitHub profile popup has one script owner and one ordered CSS pair',async()=>{
 const html=await read('index.html');
 const scripts=[...html.matchAll(/<script[^>]+src="([^"]*github-hero-explorer-v324\.js[^"]*)"/g)];
 const styles=[...html.matchAll(/<link[^>]+href="([^"]*github-hero-(?:explorer-v324|portal-v3312|opaque-v3313)\.css[^"]*)"/g)];
 assert.equal(scripts.length,1,'exactly one GitHub profile popup initializer must be loaded');
 assert.equal(styles.length,2,'only the base Explorer and portal stylesheets may be loaded');
 assert.match(html,/github-hero-explorer-v324\.css\?v=3\.25\.1/);
 assert.match(html,/github-hero-portal-v3312\.css\?v=3\.32\.1/);
 assert.doesNotMatch(html,/github-hero-opaque-v3313\.css/,'retired opaque override must not be loaded');
 assert.ok(html.indexOf('github-hero-explorer-v324.css')<html.indexOf('github-hero-portal-v3312.css'),
  'portal mechanics must load after base Explorer styles');
});

test('GitHub profile popup uses one below-trigger positioning path and active body theme',async()=>{
 const js=await read('github-hero-explorer-v324.js');
 assert.match(js,/if\s*\(window\.__wsGithubHero324\)\s*return/,'initializer must be idempotent');
 assert.match(js,/Match the live disclosure direction: the popup always opens below/);
 assert.doesNotMatch(js,/const\s+up\s*=|classList\.toggle\(['"]gh-open-up/,'automatic upward placement must not return');
 assert.match(js,/panel\.style\.top=panelTop\+'px'/);
 assert.match(js,/panel\.style\.bottom='auto'/);
 const applied=js.indexOf('const applied=document.body?.dataset.theme');
 const selected=js.indexOf('const selected=themePicker?.value');
 assert.ok(applied>=0&&selected>applied,'body data-theme must be authoritative over a potentially stale picker value');
 assert.match(js,/visualViewport\?\.addEventListener\(['"]resize['"],positionPanel/);
 assert.match(js,/visualViewport\?\.addEventListener\(['"]scroll['"],positionPanel/);
});

test('portal geometry, stacking, scroll and Forest skin have one authoritative rule set',async()=>{
 const css=await read('github-hero-portal-v3312.css');
 const consistency=await read('webstudio-live-theme-consistency-v1.css');
 const themeLibrary=await read('personal-theme-library.css');
 assert.match(css,/z-index:2700!important/);
 assert.match(css,/box-sizing:border-box/);
 assert.match(css,/overflow:auto/);
 assert.match(css,/overflow-x:hidden/);
 assert.match(css,/opacity:1!important/);
 assert.match(css,/animation:none!important/);
 assert.equal((css.match(/data-theme="enchanted-forest"\] > \.gh-hero-panel\.gh-hero-panel-portal \{/g)||[]).length,1,
  'Forest portal root skin must be declared once');
 assert.doesNotMatch(css,/data-gh-theme="enchanted-forest"/,
  'do not keep a second theme-attribute-based Forest skin');
 assert.doesNotMatch(css,/gh-open-up/,'legacy upward-placement selector must be retired');
 assert.doesNotMatch(consistency,/\.gh-hero-panel\.gh-hero-panel-portal/,
  'theme-wide consistency sheet must not override popup presentation');
 assert.doesNotMatch(themeLibrary,/#gh-hero-panel|\.gh-profile-link|\.gh-browse/,
  'legacy theme-gallery rules must not override the portaled popup geometry, overflow, or link presentation');
});

test('full Project Explorer remains a separate action, not a second popup initializer',async()=>{
 const html=await read('index.html');
 assert.equal((html.match(/id="project-explorer-open"/g)||[]).length,1);
 assert.match(html,/<script type="module" src="project-explorer-unified-v1\.js/);
 assert.equal((html.match(/id="gh-hero-trigger"/g)||[]).length,0,
  'the profile popup trigger is created once by its idempotent initializer, not duplicated in static HTML');
});
