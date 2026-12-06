import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {dirname,resolve,join} from 'node:path';
import {RELEASE_THEMES} from '../shared/personal-release-contract.mjs';
const here=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFile(join(here,p),'utf8');
const hash=x=>createHash('sha256').update(x).digest('hex');
const ids=Object.keys(RELEASE_THEMES);
test('exactly ten complete, distinct original WebStudio theme documents with native dependencies',async()=>{
 assert.equal(ids.length,10);
 const designs=[];
 for(const id of ids){
  const p='webstudio/complete-themes/'+id+'/index.html';
  const html=await read(p),m=JSON.parse(await read('webstudio/complete-themes/'+id+'/package.json'));
  assert.match(html,/^<!doctype html>/);
  assert.ok(html.includes('<body class="ws-portable" data-theme="'+id+'"'));
  assert.doesNotMatch(html,/<body class="ws-parity"/);
  const design=html.match(/data-design="([^"]+)"/)?.[1];
  assert.ok(design);designs.push(design);
  for(const marker of ['id="ws-hero-title"','id="ws-native-scene"','id="ws-forest-plugin"',
   'id="ws-motion-toggle"','id="ws-sound-toggle"','id="ws-package-client"',
   '<style>','<script>','LinWin','Tux Steward','iVivid','sudip-das-portrait.jpg',
   'https://github.com/sudipdasin/LinWin']){
    assert.ok(html.includes(marker),id+' missing '+marker);
  }
  assert.equal(m.schema,'webstudio-embedded-complete-theme/1');
  assert.equal(m.themeId,id);assert.equal(m.assetsEmbedded,true);
  assert.equal(m.standaloneNative,true);assert.equal(m.production,false);
  assert.equal(m.htmlSha256,hash(html));
  assert.equal(m.htmlBytes,(await stat(join(here,p))).size);
  for(const background of RELEASE_THEMES[id]){
   assert.ok(html.includes('data-forest-choice="'+background+'"'),id+' missing '+background);
  }
 }
 assert.equal(new Set(designs).size,10,'every theme must retain its original distinct design');
});
test('unified package manifest accurately hashes every complete independent artifact',async()=>{
 const m=JSON.parse(await read('webstudio/complete-themes/catalog.json'));
 assert.equal(m.schema,'webstudio-native-complete-catalog/1');
 assert.equal(m.count,10);assert.equal(m.production,false);
 assert.deepEqual(m.packages.map(x=>x.id),ids);
 for(const x of m.packages){
  const html=await read('webstudio/complete-themes/'+x.id+'/index.html');
  assert.equal(hash(html),x.sha256);
  assert.equal(Buffer.byteLength(html),x.bytes);
  assert.equal(x.dependenciesEmbedded,true);
 }
});
test('the preview root and independent confirmation use exact complete package assets, not the Neon CSS overlay',async()=>{
 const [root,state,status,original]=await Promise.all([
  read('functions/index.js'),read('shared/complete-theme-state.mjs'),
  read('functions/api/webstudio-package-status.js'),read('index.html')]);
 assert.ok(root.includes('renderPackage('));
 assert.ok(state.includes("+'index.html'"),'must resolve exact static HTML document');
 assert.ok(state.includes('COMPLETE_RELEASE_REQUIRED'));
 assert.ok(state.includes('class="ws-portable"'));
 assert.ok(state.includes("'X-WebStudio-Package-Mode':'complete-original-theme'"));
 assert.ok(status.includes('integrityVerified:true'));
 assert.ok(status.includes("crypto.subtle.digest('SHA-256'"));
 assert.ok(status.includes('PACKAGE_DIGEST_MISMATCH'));
 assert.ok(original.includes('<body class="ws-parity"'),'old site remains available as comparison and rollback');
});
test('production remains independently gated and preview scripts contain no auto-production publication',async()=>{
 const [root,contract,shader]=await Promise.all([
  read('functions/index.js'),read('shared/personal-release-contract.mjs'),
  read('webstudio/complete-theme-runtime/shader.js')]);
 assert.ok(root.includes("u.hostname!==PREVIEW_HOST"));
 assert.ok(contract.includes('webstudio-personal-bundle/1'));
 assert.doesNotMatch(shader,/github\.com\/(?:api|repos)|api\.cloudflare\.com|eval\s*\(/);
 assert.doesNotMatch(root,/git push|github\.com|deployments\/create/);
});
