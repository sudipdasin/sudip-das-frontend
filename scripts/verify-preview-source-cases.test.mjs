import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext,Script} from 'node:vm';
import {CASE_SOURCE_DATE,CASE_COMMIT_PIN_DATE,CASE_STUDIES,validateCaseSource,immutableReadmeUrl,
 selectCaseStudies,buildCaseComparison,buildCaseShareText,caseAudienceLens,
 buildCaseMarkdownDossier,buildCaseComparisonCsv,buildCaseVerificationPlan,buildCaseVerificationMarkdown}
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
  assert.match(x.readmeCommit,/^[0-9a-f]{40}$/);
  assert.equal(immutableReadmeUrl(x),x.source+'/blob/'+x.readmeCommit+'/README.md');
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
  {...x,readmeCommit:'e'.repeat(40)},
  {...x,readmeCommit:'INVALID'},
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
 assert.equal(r.projects[1].snapshotGitCommit,CASE_STUDIES[1].readmeCommit);
 assert.equal(r.projects[1].immutableReadme,immutableReadmeUrl(CASE_STUDIES[1]));
 assert.match(buildCaseShareText(ids),/Known limits: /);
 for(const bad of [[],['linwin','linwin'],['linwin','ivivid','syspulse','animation-studio'],
  ['nonexistent']])assert.throws(()=>selectCaseStudies(bad));
 assert.throws(()=>buildCaseComparison(['linwin'],'unknown'));
});
const script=await readFile(new URL('../personal-preview-source-cases-v1.js',import.meta.url),'utf8');
const execution=script.slice(script.indexOf('const body=document.body;'));
new Script(execution);
function fixture({host='sudip-das-frontend.pages.dev',mode=true,
 stage=true,missingRepo=false,inquiry=false,clipboardWrite=null}={}){
 const nodes=[],added=[],clipboard=[],prints=[],downloads=[],blobs=[];
 class Element{
  constructor(tag,content=''){this.tag=tag;this.textContent=content;this.children=[];
   this.handlers={};this.attributes={};this.dataset={};this.id='';this.className='';
   this.value='';this.checked=false;this.disabled=false;this.hidden=false;this.style={}}
  append(...x){this.children.push(...x)}
  setAttribute(k,v){this.attributes[k]=v}
  addEventListener(k,f){this.handlers[k]=f}
  click(){return this.handlers.click?.()}
  dispatchEvent(e){return this.handlers[e.type]?.(e)}
  replaceChildren(...items){this.children=[...items]}
  focus(){}
  select(){}
  scrollIntoView(){}
  remove(){}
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
 const editor={open:false,scrollIntoView(){}};
 const kind={value:'hiring',options:['hiring','client','opensource'].map(value=>({value})),
  changes:0,handlers:{},dispatchEvent(e){this.changes++;this.handlers[e.type]?.()}};
 const picker={value:'',options:CASE_STUDIES.map((x,i)=>({
  value:String(i),dataset:{publicRepo:x.source}
 })),handlers:{change:()=>{}} ,dispatchEvent(e){this.handlers[e.type]?.()},focus(){}};
 const doc={
  body:{dataset:{wsPreviewOnly:stage?'true':'false',
   wsPreviewAvailableTheme:stage?'velvet-singularity':''},append:x=>downloads.push(x)},
  getElementById:id=>id==='projects'?section:
   inquiry&&id==='ws-preview-opportunity-brief'?editor:
   inquiry&&id==='ws-opportunity-kind'?kind:
   inquiry&&id==='ws-opportunity-project'?picker:
   nodes.find(x=>x.id===id)||null,
  createElement:tag=>{const e=new Element(tag);nodes.push(e);return e}
 };
 const window={PORTFOLIO_PREVIEW_MODE:mode,print:()=>{prints.push('print-click')}};
 const navigator={clipboard:{writeText:text=>{clipboard.push(text);return clipboardWrite?clipboardWrite(text):Promise.resolve()}}};
 const URL={createObjectURL:blob=>{blobs.push(blob);return 'blob:local-preview';},
  revokeObjectURL:()=>{}};
 class Blob{constructor(parts,options){this.parts=parts;this.type=options.type}}
 runInNewContext(execution,{document:doc,window,navigator,
  location:{hostname:host},Event:class{constructor(type){this.type=type}},
  CASE_STUDIES,CASE_SOURCE_DATE,CASE_COMMIT_PIN_DATE,immutableReadmeUrl,caseAudienceLens,buildCaseComparison,
  buildCaseShareText,buildCaseMarkdownDossier,buildCaseComparisonCsv,buildCaseVerificationMarkdown,Blob,URL,setTimeout:fn=>fn()});
 return {nodes,added,clipboard,prints,editor,picker,kind,repoCards,doc,downloads,blobs,
  find:id=>nodes.find(x=>x.id===id),
  role:id=>nodes.find(x=>x.dataset.audience===id)};
}
test('immutable README proof links enforce exact Git commit identities',()=>{
 const pins={linwin:'75e365d9e53da99079ef0890a3ea7cc4c4d748d2',
 ivivid:'ee73829d5c63a53dba858c5cfdfbbe793863dae2',
 syspulse:'0bdeaf375735aee5d453f46d3e1fd72371ed7619',
 'animation-studio':'e9775a63788a30531a691a2e73d12fb14a00a97d'};
 assert.equal(CASE_COMMIT_PIN_DATE,'2026-12-08');
 for(const entry of CASE_STUDIES){
  assert.equal(entry.readmeCommit,pins[entry.id]);
  assert.equal(immutableReadmeUrl(entry),
   entry.source+'/blob/'+pins[entry.id]+'/README.md');
 }
});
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
 assert.equal(f.nodes.filter(n=>n.tag==='a'&&n.textContent==='Reviewed README · immutable').length,4);
 assert.ok(f.nodes.some(n=>n.tag==='a'&&n.href===immutableReadmeUrl(CASE_STUDIES[0])));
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

test('audience switch changes real public-source evidence labels and values, not just introductory text',()=>{
 const f=fixture();
 const facts=()=>f.nodes.find(x=>x.id==='ws-source-evidence-linwin')?.children
  .find(x=>x.className==='ws-source-case-facts');
 const panel=f.find('ws-source-evidence-linwin');
 const current=()=>panel.children.find(x=>x.className==='ws-source-case-facts').children
  .map(x=>x.children.map(c=>c.textContent));
 assert.equal(current()[0][0],'Engineering approach');
 assert.match(current()[0][1],/application-level desktop shell/);
 f.role('client').click();
 assert.equal(current()[0][0],'Problem being addressed');
 assert.match(current()[0][1],/Linux desktop/);
 assert.equal(current()[2][0],'Current documented stage');
 f.role('contributor').click();
 assert.equal(current()[0][0],'Repository purpose');
 assert.equal(current()[1][0],'Technology to explore');
 assert.match(current()[3][1],/Wayland/);
 assert.equal(f.find('ws-source-evidence-linwin').dataset.audience,'contributor');
});
test('pure audience lens disallows unknown repository or visitor role and preserves source truth flags',()=>{
 for(const source of CASE_STUDIES){
  for(const role of ['hiring','client','contributor']){
   const out=caseAudienceLens(source.id,role);
   assert.equal(out.rows.length,4);
   assert.equal(out.source,source.source);
   assert.equal(out.audience,role);
   assert.equal(out.independentRuntimeCertified,false);
   assert.equal(out.livePublished,false);
   assert.ok(out.rows.some(x=>x.value===source.limitation));
  }
 }
 assert.throws(()=>caseAudienceLens('unknown','client'),/CASE_NOT_FOUND/);
 assert.throws(()=>caseAudienceLens('linwin','executive'),/CASE_AUDIENCE_INVALID/);
});
test('user-initiated case-to-inquiry handoff selects the exact public repo without submitting email',()=>{
 const f=fixture({inquiry:true});
 const actions=f.nodes.filter(x=>x.className==='ws-source-case-discuss');
 assert.equal(actions.length,4);
 assert.equal(f.editor.open,false);
 assert.equal(f.picker.value,'');
 actions[0].click();
 assert.equal(f.editor.open,true);
 assert.equal(f.picker.value,'0');
 assert.match(f.find('ws-source-case-status').textContent,/No email has been sent/);
 f.picker.value='';
 actions[2].click();
 assert.equal(f.picker.value,'2');
 const missing=fixture();
 missing.nodes.find(x=>x.className==='ws-source-case-discuss').click();
 assert.match(missing.find('ws-source-case-status').textContent,/unavailable/);
});
test('case-to-inquiry handoff carries the active review purpose without sending',()=>{
 for(const [lens,expected] of [['hiring','hiring'],['client','client'],['contributor','opensource']]){
  const f=fixture({inquiry:true});
  f.role(lens).click();
  const action=f.nodes.find(x=>x.className==='ws-source-case-discuss');
  assert.equal(f.kind.changes,0);
  action.click();
  assert.equal(f.kind.value,expected);
  assert.equal(f.kind.changes,1);
  assert.equal(f.picker.value,'0');
  assert.equal(f.editor.open,true);
 }
});
test('stale side-by-side project rows are destroyed on a lens or selection change',()=>{
 const f=fixture();
 const boxes=f.nodes.filter(x=>x.tag==='input'&&x.attributes['aria-label']?.startsWith('Compare '));
 boxes[0].checked=true;boxes[0].handlers.change();
 boxes[1].checked=true;boxes[1].handlers.change();
 f.find('ws-source-case-compare').click();
 const grid=f.nodes.find(x=>x.className==='ws-source-case-comparison-grid');
 assert.equal(grid.children.length,2);
 f.role('client').click();
 assert.equal(grid.children.length,0);
 boxes[1].checked=false;boxes[1].handlers.change();
 f.find('ws-source-case-clear').click();
 assert.equal(grid.children.length,0);
 assert.equal(f.find('ws-source-case-compare').disabled,true);
});
test('printing source dossier requires an explicit user action and does not auto-submit data',()=>{
 const f=fixture();
 assert.deepEqual(f.prints,[]);
 assert.ok(f.find('ws-source-case-print'));
 f.find('ws-source-case-print').click();
 assert.deepEqual(f.prints,['print-click']);
});


test('read-only search filters only validated public evidence and never stores the query',()=>{
 const f=fixture();
 const search=f.find('ws-source-case-search');
 assert.equal(search.type,'search');
 assert.equal(search.maxLength,80);
 assert.equal(f.find('ws-source-case-search-status').textContent.startsWith('4 of 4'),true);
 assert.equal(f.find('ws-source-case-search-reset').disabled,true);
 search.value='Wayland';search.handlers.input();
 const visible=f.nodes.filter(x=>x.className==='ws-source-case-card'&&!x.hidden);
 assert.equal(visible.length,1);
 assert.equal(visible[0].id,'ws-source-evidence-linwin');
 assert.equal(f.find('ws-source-case-search-status').textContent.startsWith('1 of 4'),true);
 assert.equal(f.find('ws-source-case-no-match').hidden,true);
 assert.equal(f.find('ws-source-case-search-reset').disabled,false);
 search.value='NoMatchingEvidence';search.handlers.input();
 assert.equal(f.nodes.filter(x=>x.className==='ws-source-case-card'&&!x.hidden).length,0);
 assert.equal(f.find('ws-source-case-search-status').textContent.startsWith('0 of 4'),true);
 assert.equal(f.find('ws-source-case-no-match').hidden,false);
 f.find('ws-source-case-search-reset').click();
 assert.equal(search.value,'');
 assert.equal(f.nodes.filter(x=>x.className==='ws-source-case-card'&&!x.hidden).length,4);
 assert.equal(f.find('ws-source-case-search-reset').disabled,true);
 assert.equal(f.find('ws-source-case-no-match').hidden,true);
});
test('search drops hidden selections and destroys stale comparison on the same interaction',()=>{
 const f=fixture();
 const boxes=f.nodes.filter(x=>x.tag==='input'&&x.attributes['aria-label']?.startsWith('Compare '));
 for(const box of boxes.slice(0,2)){box.checked=true;box.handlers.change();}
 f.find('ws-source-case-compare').click();
 const comparison=f.find('ws-source-case-comparison');
 const data=f.nodes.find(x=>x.className==='ws-source-case-comparison-grid');
 assert.equal(data.children.length,2);
 const search=f.find('ws-source-case-search');
 search.value='Wayland';search.handlers.input();
 assert.equal(comparison.hidden,true);
 assert.equal(data.children.length,0);
 assert.equal(boxes[0].checked,true);
 assert.equal(boxes[1].checked,false);
 assert.equal(f.find('ws-source-case-compare').disabled,true);
 assert.equal(f.find('ws-source-case-copy').disabled,false);
});
test('audience Markdown dossiers use immutable approved sources and reject forged selection',()=>{
 for(const audience of ['hiring','client','contributor']){
  const result=buildCaseMarkdownDossier(['linwin','ivivid'],audience);
  assert.match(result,/^# Public project evidence — /);
  assert.match(result,/README Git blob SHA:/);
  assert.match(result,/Reviewed commit SHA:/);
  assert.match(result,/Immutable README at reviewed commit:/);
  assert.ok(result.includes(immutableReadmeUrl(CASE_STUDIES[0])));
  assert.match(result,/Wayland/);
  assert.match(result,/github\.com\/sudipdasin\/LinWin/);
  assert.match(result,/2026-12-07/);
  assert.match(result,/Not a runtime test, release certification or commercial commitment/);
 }
 assert.throws(()=>buildCaseMarkdownDossier(['linwin','linwin'],'hiring'));
 assert.throws(()=>buildCaseMarkdownDossier(['linwin'],'wrong'));
 assert.throws(()=>buildCaseMarkdownDossier(['private-project'],'client'));
});
test('Markdown download requires a visitor click, respects current role and never uploads',()=>{
 const f=fixture();
 const markdown=f.find('ws-source-case-markdown');
 assert.equal(markdown.disabled,true);
 assert.equal(f.blobs.length,0);
 const box=f.nodes.find(x=>x.tag==='input'&&x.attributes['aria-label']==='Compare LinWin');
 box.checked=true;box.handlers.change();
 assert.equal(markdown.disabled,false);
 f.role('client').click();
 markdown.click();
 assert.equal(f.blobs.length,1);
 assert.equal(f.downloads.length,1);
 assert.equal(f.downloads[0].download,'public-project-evidence-client.md');
 assert.equal(f.blobs[0].type,'text/markdown;charset=utf-8');
 assert.match(f.blobs[0].parts.join(''),/Prospective client/);
 assert.match(f.blobs[0].parts.join(''),/Wayland/);
 assert.match(f.find('ws-source-case-status').textContent,/No data was uploaded or submitted/);
});


test('CSV source matrix is human-readable, fixed-schema and contains explicit noncertification',()=>{
 const csv=buildCaseComparisonCsv(['linwin','syspulse'],'hiring');
 assert.ok(csv.startsWith('"Audience","Project","Area"'));
 assert.ok(csv.includes('"README evidence"'));
 assert.ok(csv.includes('"Git blob SHA"'));
 assert.ok(csv.includes('"linwin"')===false);
 assert.ok(csv.includes('"LinWin"'));
 assert.ok(csv.includes("https://github.com/sudipdasin/tux-steward"));
 assert.ok(csv.includes('"no","no"'));
 assert.ok(csv.includes('"Immutable README"'));
 assert.ok(csv.includes('"Git commit SHA"'));
 assert.ok(csv.includes(immutableReadmeUrl(CASE_STUDIES[0])));
 assert.ok(csv.endsWith('\r\n'));
 assert.equal(csv.trimEnd().split('\r\n').length,3);
 assert.throws(()=>buildCaseComparisonCsv([]));
 assert.throws(()=>buildCaseComparisonCsv(['linwin','linwin']));
 assert.throws(()=>buildCaseComparisonCsv(['linwin'],'wrong'));
});
test('CSV download is visitor-initiated, role-specific, memory-only and includes source SHA',()=>{
 const f=fixture();
 const button=f.find('ws-source-case-csv');
 assert.equal(button.disabled,true);
 assert.equal(f.blobs.length,0);
 const box=f.nodes.find(x=>x.tag==='input'&&x.attributes['aria-label']==='Compare LinWin');
 box.checked=true;box.handlers.change();
 f.role('client').click();button.click();
 assert.equal(f.blobs.length,1);
 assert.equal(f.downloads[0].download,'public-project-source-comparison-client.csv');
 assert.equal(f.blobs[0].type,'text/csv;charset=utf-8');
 const exported=f.blobs[0].parts.join('');
 assert.ok(exported.includes('"client","LinWin"'));
 assert.ok(exported.includes(CASE_STUDIES[0].readmeBlob));
 assert.ok(exported.includes(CASE_STUDIES[0].readmeCommit));
 assert.ok(exported.includes('"no","no"'));
 assert.match(f.find('ws-source-case-status').textContent,/not a performance or release certificate/);
});
test('late clipboard grant cannot claim to copy an obsolete reader lens or selection',async()=>{
 let release;
 const f=fixture({clipboardWrite:()=>new Promise(resolve=>release=resolve)});
 const box=f.nodes.find(x=>x.tag==='input'&&x.attributes['aria-label']==='Compare LinWin');
 box.checked=true;box.handlers.change();
 const pending=f.find('ws-source-case-copy').click();
 assert.equal(typeof release,'function');
 f.role('client').click();
 release();await pending;
 assert.doesNotMatch(f.find('ws-source-case-status').textContent,/Copied public-source briefing/);
 const fallback=f.find('ws-source-case-copy-fallback');
 assert.equal(fallback.hidden,true);
 assert.equal(fallback.value,'');
});
test('late clipboard rejection cannot expose a cleared comparison fallback',async()=>{
 let reject;
 const f=fixture({clipboardWrite:()=>new Promise((res,rej)=>reject=rej)});
 const box=f.nodes.find(x=>x.tag==='input'&&x.attributes['aria-label']==='Compare LinWin');
 box.checked=true;box.handlers.change();
 const pending=f.find('ws-source-case-copy').click();
 f.find('ws-source-case-clear').click();
 reject(new Error('Denied'));await pending;
 const fallback=f.find('ws-source-case-copy-fallback');
 assert.equal(fallback.value,'');
 assert.equal(fallback.hidden,true);
 assert.equal(f.find('ws-source-case-copy').disabled,true);
});
test('current clipboard denial retains local manual-copy support',async()=>{
 const f=fixture({clipboardWrite:()=>Promise.reject(Error('Denied'))});
 const box=f.nodes.find(x=>x.tag==='input'&&x.attributes['aria-label']==='Compare LinWin');
 box.checked=true;box.handlers.change();
 await f.find('ws-source-case-copy').click();
 assert.equal(f.find('ws-source-case-copy-fallback').hidden,false);
 assert.match(f.find('ws-source-case-copy-fallback').value,/Known limits:/);
 assert.match(f.find('ws-source-case-status').textContent,/manual copy/);
});

test('production source preserved; new read-only Preview assets and accessibility support are present',async()=>{
 const [index,controller,css,gate]=await Promise.all([
  readFile(new URL('../index.html',import.meta.url),'utf8'),
  readFile(new URL('../shared/owner-host-preview-state.mjs',import.meta.url),'utf8'),
  readFile(new URL('../personal-preview-source-cases-v1.css',import.meta.url),'utf8'),
  readFile(new URL('./verify-webstudio-live-release.test.mjs',import.meta.url),'utf8')
 ]);
 assert.doesNotMatch(index,/ws-preview-case-centre|personal-preview-source-cases-v1/);
 assert.match(controller,/personal-preview-source-cases-v1\.js\?v=1\.6\.0/);
 assert.match(controller,/personal-preview-source-cases-v1\.css\?v=1\.6\.0/);
 assert.match(css,/@media\(max-width:820px\)/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
 assert.match(css,/@media\(forced-colors:active\)/);
 assert.match(css,/@media print/);
 assert.match(css,/ws-source-case-discuss/);
 assert.match(css,/\.ws-source-case-card\[hidden\]/);
 assert.match(css,/ws-case-explorer/);
 assert.match(css,/\.ws-source-case-card\[hidden\]\{\s*display:none!important/);
 assert.match(css,/\.ws-case-search-empty\[hidden\]/);
 assert.match(gate,/verify-preview-source-cases\.test\.mjs/);
 assert.doesNotMatch(script,/fetch\(|XMLHttpRequest|localStorage|sessionStorage|sendBeacon|eval\(/);
});

test('reviewer verification plan pins immutable sources and never forges test completion',()=>{
 for(const audience of ['hiring','client','contributor']){
  const plan=buildCaseVerificationPlan(['linwin','ivivid'],audience);
  assert.equal(plan.schema,'portfolio-public-verification-plan/1');
  assert.equal(plan.status,'NOT_PERFORMED');
  assert.equal(plan.projects.length,2);
  assert.equal(plan.visitorDataSaved,false);
  assert.equal(plan.independentRuntimeVerified,false);
  assert.equal(plan.ownerVisualAccepted,false);
  assert.equal(plan.releaseReadinessCertified,false);
  assert.equal(plan.commercialOutcomesVerified,false);
  for(const [i,p]of plan.projects.entries()){
   assert.equal(p.immutableReviewedReadme,immutableReadmeUrl(CASE_STUDIES[i]));
   assert.equal(p.reviewedCommit,CASE_STUDIES[i].readmeCommit);
   assert.equal(p.reviewedReadmeBlob,CASE_STUDIES[i].readmeBlob);
   assert.equal(p.verifiedCurrentMain,false);
   assert.equal(p.checks.length,6);
   assert.ok(p.checks.every(c=>c.status==='NOT_PERFORMED'));
  }
  const md=buildCaseVerificationMarkdown(['linwin','ivivid'],audience);
  assert.match(md,/Immutable reviewed README:/);
  assert.match(md,/NOT PERFORMED/);
  assert.match(md,/\- \[ \] Independently build or run the project/);
  assert.match(md,/\- \[ \] Check keyboard access/);
  assert.ok(md.includes(CASE_STUDIES[0].readmeCommit));
 }
 for(const bad of [[],['linwin','linwin'],['nonexistent'],
 ['linwin','ivivid','syspulse','animation-studio']])
  assert.throws(()=>buildCaseVerificationPlan(bad,'hiring'));
 assert.throws(()=>buildCaseVerificationMarkdown(['linwin'],'unknown'));
});
test('verification checklist UI remains source-only, role-aware and requires visitor selection/click',()=>{
 const f=fixture();
 const button=f.find('ws-source-case-verification-plan');
 assert.ok(button);assert.equal(button.disabled,true);
 const box=f.nodes.find(x=>x.tag==='input'&&x.attributes['aria-label']==='Compare LinWin');
 box.checked=true;box.handlers.change();
 assert.equal(button.disabled,false);
 f.role('client').click();button.click();
 assert.equal(f.downloads.length,1);
 assert.equal(f.downloads[0].download,'public-project-verification-checklist-client.md');
 const content=f.blobs[0].parts.join('');
 assert.match(content,/NOT PERFORMED/);
 assert.ok(content.includes(CASE_STUDIES[0].readmeCommit));
 f.find('ws-source-case-clear').click();
 assert.equal(button.disabled,true);
});
