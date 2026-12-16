import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFile(join(root,p),'utf8');
test('Selected Work contains one clean featured GitHub project grid only',async()=>{
 const html=await read('index.html');
 const section=html.slice(html.indexOf('<section class="projects" id="projects">'),html.indexOf('<section id="experience">'));
 assert.ok(section.length>0);
 const expected=['DayWrap','SysPulse','LinWin','animation-studio'];
 const names=[...section.matchAll(/data-repo="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(names,expected);
 for(const legacy of ['iVivid','Tux Steward'])assert.doesNotMatch(section,new RegExp(legacy));
 for(const repo of ['daywrap','syspulse','linwin','animation-studio']){
  const links=[...section.matchAll(new RegExp('href="https://github\\.com/sudipdasin/'+repo+'"','gi'))];
  assert.equal(links.length,1,'one project link for '+repo);
 }
 assert.equal((section.match(/Build a focused project shortlist/g)||[]).length,0);
 for(const script of ['portfolio-shortlist-v317.js','webstudio-portfolio-gallery.js','webstudio-visitor-hub.js'])
  assert.equal(html.includes(script),false,'duplicate project UI script still loaded: '+script);
 assert.equal((html.match(/data-github-project-list="featured"/g)||[]).length,1);
});
test('Neon Studio marquee is restored at its original hero-following position',async()=>{
 const html=await read('index.html');
 const hero=html.indexOf('<div class="hero');
 const ticker=html.indexOf('<div class="ticker" role="region" aria-label="Areas of experience">');
 const about=html.indexOf('<section id="about">');
 assert.ok(hero>=0&&ticker>hero&&ticker<about);
 assert.equal((html.match(/class="ticker" role="region"/g)||[]).length,1);
 const css=await read('profile-live-content-v2.css');
 assert.match(css,/body\.ws-parity\[data-theme="neon-studio"\] main>\.ticker\{[\s\S]*?display:block!important/);
 assert.match(css,/\.ticker-in\{[\s\S]*?animation:marquee 36s linear infinite!important/);
 assert.match(css,/prefers-reduced-motion:reduce/);
});
