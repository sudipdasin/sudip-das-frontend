import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFile(join(root,p),'utf8');
test('DayWrap leads the public featured project hierarchy in the exact requested order',async()=>{
 const html=await read('index.html');
 const start=html.indexOf('<div class="project-grid" data-github-project-list="featured">');
 const end=html.indexOf('<p class="project-note">',start);
 assert.ok(start>=0&&end>start,'featured project grid is present');
 const grid=html.slice(start,end);
 const names=[...grid.matchAll(/data-repo="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(names,['DayWrap','SysPulse','LinWin','animation-studio']);
 assert.match(html,/02 \/ REAL PROJECTS \/ LIVE EXPERIENCES/);
 assert.match(html,/id="projects"/);
 assert.match(html,/profile-live-content-v2\.js/);
 assert.match(html,/profile-live-content-v2\.css/);
 const hero=await read('github-hero-explorer-v324.js');
 assert.match(hero,/favNames=\['daywrap','syspulse','linwin','animation-studio'\]/);
 const discovery=await read('portfolio-discovery-v328.js');
 assert.doesNotMatch(discovery,/Name A–Z/);
});
test('the original Neon Studio marquee stays in its original hero-to-about position',async()=>{
 const html=await read('index.html');
 const ticker=html.indexOf('<div class="ticker" role="region" aria-label="Areas of experience">');
 const about=html.indexOf('<section id="about">');
 const projects=html.indexOf('<section class="projects" id="projects">');
 assert.ok(ticker>html.indexOf('<div class="hero"'));
 assert.ok(ticker<about&&about<projects);
 const css=await read('profile-live-content-v2.css');
 for(const selector of ['body[data-theme="neon-studio"] .ticker','body[data-theme="neon-studio"] .ticker-window','body[data-theme="neon-studio"] .ticker-in','body[data-theme="neon-studio"] .ticker-group','prefers-reduced-motion']){
  assert.ok(css.includes(selector),'missing marquee restoration rule '+selector);
 }
 assert.match(css,/animation:marquee 36s linear infinite/);
});
test('featured GitHub metadata refresh is public, read-only and does not replace authored project content',async()=>{
 const js=await read('profile-live-content-v2.js');
 assert.match(js,/ORDER=\['daywrap','syspulse','linwin','animation-studio'\]/);
 assert.match(js,/credentials:'omit'/);
 assert.match(js,/profile-featured-projects-updated/);
 assert.match(js,/Keeping reviewed featured-project content/);
 assert.doesNotMatch(js,/localStorage|document\.cookie|Authorization:/);
});
