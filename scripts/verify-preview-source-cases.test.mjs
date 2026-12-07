import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext,Script} from 'node:vm';
import {CASE_SOURCE_DATE,CASE_STUDIES,validateCaseSource,
 selectCaseStudies,buildCaseComparison,buildCaseShareText}
 from '../shared/public-case-study-evidence.mjs';

test('four public README snapshot dossiers have strict provenance and honest limits',()=>{
 assert.equal(CASE_STUDIES.length,4);
 assert.equal(new Set(CASE_STUDIES.map(x=>x.id)).size,4);
 assert.equal(CASE_SOURCE_DATE,'2026-12-07');
 for(const x of CASE_STUDIES){
  assert.equal(validateCaseSource(x).id,x.id);
  assert.match(x.source,/^https:\/\/github\.com\/sudipdasin\//);
  assert.match(x.readme,/\/blob\/main\/README\.md$/);
  assert.match(x.readmeBlob,/^[0-9a-f]{40}$/);
  assert.ok(x.limitation.length>30);
  assert.ok(x.evidence.length>40);
  assert.ok(x.approach.length>40);
  assert.ok(x.audiences.includes('hiring'));
  assert.ok(x.audiences.includes('client'));
  assert.ok(x.audiences.includes('contributor'));
 }
 assert.ok(CASE_STUDIES.find(x=>x.id==='linwin').limitation.includes('Wayland'));
 assert.ok(CASE_STUDIES.find(x=>x.id==='animation-studio').limitation.includes('beta'));
});
test('case-source validator rejects off-origin, forged, credentialed, mismatched and executable facts',()=>{
 const x=CASE_STUDIES[0];
 for(const data of [
  {...x,source:'https://unknown.example/sudipdasin/LinWin'},
  {...x,source:'https://github.com/other/LinWin'},
  {...x,source:'https://user:secret@github.com/sudipdasin/LinWin'},
  {...x,readme:'https://github.com/sudipdasin/LinWin/blob/other/README.md'},
  {...x,release:'https://attacker.example/files.zip'},
  {...x,name:'<script>alert(1)</script>'},
  {...x,phase:'OK\nINJECTED'},
  {...x,readmeBlob:'f'.repeat(63)},
  {...x,trackingKey:'private'},
  {...x,audiences:['hiring','client','client']}
 ])assert.throws(()=>validateCaseSource(data));
});
test('at most three unique public projects can be compared without inventing acceptance evidence',()=>{
 const ids=['linwin','ivivid','syspulse'];
 const r=buildCaseComparison(ids,'client');
 assert.equal(r.schema,'portfolio-public-source-comparison/1');
 assert.equal(r.audience,'client');
 assert.equal(r.projectCount,3);
 assert.equal(r.sourceCheckedAt,CASE_SOURCE_DATE);
 assert.equal(r.sourceOnly,true);
 assert.equal(r.visitorStored,false);
 assert.equal(r.independentRuntimeCertified,false);
 assert.equal(r.liveReleaseCertified,false);
 assert.equal(r.projects[0].name,'LinWin');
 assert.ok(r.projects[1].repo.includes('sudipdasin/ivivid'));
 assert.match(buildCaseShareText(ids),/Known limits: /);
 for(const bad of [[],['linwin','linwin'],['linwin','ivivid','syspulse','animation-studio'],
  ['nonexistent']])assert.throws(()=>selectCaseStudies(bad));
 assert.throws(()=>buildCaseComparison(['linwin'],'unknown'));
});
const script=await readFile(new URL('../personal-preview-source-cases-v1.js',import.meta.url),'utf8');
const execution=script.slice(script.indexOf('const body=document.body;'));
new Script(execution);
function fixture({host='sudip-das-frontend.pages.dev',mode=true,
 stage=true,missingRepo=false}={}){
 const nodes=[],added=[],clipboard=[];
 class Element{
  constructor(tag,content=''){this.tag=tag;this.textContent=content;this.children=[];
   this.handlers={};this.attributes={};this.dataset={};this.id='';this.className='';
   this.value='';this.checked=false;this.disabled=false;this.hidden=false;this.style={}}
  append(...x){this.children.push(...x)}
  setAttribute(k,v){this.attributes[k]=v}
  addEventListener(k,f){this.handlers[k]=f}
  click(){return this.handlers.click?.()}
  replaceChildren(...items){this.children=[...items]}
  focus(){}
  select(){}
  after(x){added.push(x)}
 }
 const repoCards=CASE_STUDIES.filter(x=>!(missingRepo&&x.id==='ivivid')).map(x=>{
  const card=new Element('article');
  card.querySelector=sel=>sel==='.project-link[href]'?
   {getAttribute:()=>x.source}:null;
  return card;
 });
 const grid={querySelectorAll:q=>q==='article.project'?repoCards:[],after:x=>added.push(x)};
 const note=new Element('p');
 const section={querySelector:q=>q==='.project-grid'?grid:q==='.project-note'?note:null};
 const doc={
  body:{dataset:{wsPreviewOnly:stage?'true':'false',
   wsPreviewAvailableTheme:stage?'velvet-singularity':''}},
  getElementById:id=>id==='projects'?section:nodes.find(x=>x.id===id)||null,
  createElement:tag=>{const e=new Element(tag);nodes.push(e);return e}
 };
 const window={PORTFOLIO_PREVIEW_MODE:mode};
 const navigator={clipboard:{writeText:text=>{clipboard.push(text);return Promise.resolve()}}};
 runInNewContext(execution,{document:doc,window,navigator,
  location:{hostname:host},CASE_STUDIES,CASE_SOURCE_DATE,buildCaseComparison,buildCaseShareText});
 return {nodes,added,clipboard,repoCards,doc,
  find:id=>nodes.find(x=>x.id===id),
  role:id=>nodes.find(x=>x.dataset.audience===id)};
}
test('source evidence centre is strictly absent from LIVE, foreign hosts, or unstaged Preview',()=>{
 for(const opts of [
  {host:'sudipdas.is-a.dev'},{host:'attacker.invalid'},
  {mode:false},{stage:false}
 ]){
  const f=fixture(opts);
  assert.equal(f.find('ws-preview-case-centre'),undefined);
  assert.equal(f.added.length,0);
 }
});
test('public case cards appear only for actual published project links and include source proof',()=>{
 const f=fixture();
 const panel=f.find('ws-preview-case-centre');
 assert.ok(panel);
 assert.equal(f.added.length,1);
 assert.equal(f.repoCards.length,4);
 assert.equal(f.nodes.filter(n=>n.id.startsWith('ws-source-evidence-')).length,4);
 assert.equal(f.nodes.filter(n=>n.className==='ws-source-case-jump').length,4);
 assert.equal(f.nodes.filter(n=>n.className==='ws-source-case-provenance').length,4);
 assert.equal(f.nodes.filter(n=>n.className==='ws-source-case-fact').length,16);
 const missing=fixture({missingRepo:true});
 assert.equal(missing.nodes.filter(n=>n.id.startsWith('ws-source-evidence-')).length,3);
 assert.equal(missing.nodes.filter(n=>n.className==='ws-source-case-jump').length,3);
});
test('recruiter/client/contributor reading paths, selection limits and real A/B comparisons work',()=>{
 const f=fixture();
 assert.equal(f.role('hiring').attributes['aria-pressed'],'true');
 f.role('client').click();
 assert.equal(f.role('client').attributes['aria-pressed'],'true');
 assert.equal(f.role('hiring').attributes['aria-pressed'],'false');
 const boxes=f.nodes.filter(n=>n.tag==='input'&&n.attributes['aria-label']?.startsWith('Compare '));
 assert.equal(boxes.length,4);
 for(const box of boxes.slice(0,3)){box.checked=true;box.handlers.change()}
 assert.equal(f.find('ws-source-case-compare').disabled,false);
 assert.equal(boxes[3].disabled,true);
 f.find('ws-source-case-compare').click();
 const comp=f.find('ws-source-case-comparison');
 assert.equal(comp.hidden,false);
 const grid=f.nodes.find(n=>n.className==='ws-source-case-comparison-grid');
 assert.equal(grid.children.length,3);
 assert.match(f.find('ws-source-case-status').textContent,/Compared 3 projects/);
 boxes[1].checked=false;boxes[1].handlers.change();
 assert.equal(comp.hidden,true);
 assert.equal(boxes[3].disabled,false);
 f.find('ws-source-case-clear').click();
 assert.equal(f.find('ws-source-case-compare').disabled,true);
 assert.equal(f.find('ws-source-case-copy').disabled,true);
});
test('copy public evidence uses explicit intent and never requests or stores private content',async()=>{
 const f=fixture();
 const first=f.nodes.find(n=>n.tag==='input'&&n.attributes['aria-label']==='Compare LinWin');
 first.checked=true;first.handlers.change();
 assert.equal(f.clipboard.length,0);
 await f.find('ws-source-case-copy').click();
 assert.equal(f.clipboard.length,1);
 assert.match(f.clipboard[0],/README sources checked: 2026-12-07/);
 assert.match(f.clipboard[0],/independent runtime verification/);
 assert.match(f.clipboard[0],/github\.com\/sudipdasin\/LinWin/);
});
test('production source preserved; new read-only Preview assets and accessibility support are present',async()=>{
 const [index,controller,css,gate]=await Promise.all([
  readFile(new URL('../index.html',import.meta.url),'utf8'),
  readFile(new URL('../shared/owner-host-preview-state.mjs',import.meta.url),'utf8'),
  readFile(new URL('../personal-preview-source-cases-v1.css',import.meta.url),'utf8'),
  readFile(new URL('./verify-webstudio-live-release.test.mjs',import.meta.url),'utf8')
 ]);
 assert.doesNotMatch(index,/ws-preview-case-centre|personal-preview-source-cases-v1/);
 assert.match(controller,/personal-preview-source-cases-v1\.js\?v=1\.0\.0/);
 assert.match(controller,/personal-preview-source-cases-v1\.css\?v=1\.0\.0/);
 assert.match(css,/@media\(max-width:820px\)/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
 assert.match(css,/@media\(forced-colors:active\)/);
 assert.match(gate,/verify-preview-source-cases\.test\.mjs/);
 assert.doesNotMatch(script,/fetch\(|XMLHttpRequest|localStorage|sessionStorage|sendBeacon|eval\(/);
});
