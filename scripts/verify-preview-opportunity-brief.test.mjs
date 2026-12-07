import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext,Script} from 'node:vm';
import {validatePublicProject,validatePublicContact,buildPublicOpportunityBrief}
 from '../shared/visitor-opportunity-brief.mjs';
const valid={name:'Tux Steward',type:'Linux · System tools',status:'Open source',
 summary:'A focused public systems-management project for Linux workflows.',
 href:'https://github.com/sudipdasin/tux-steward'};
const contact='mailto:sudipdasin@gmail.com';
test('brief builds locally from a verified public repository and keeps accurate project status',()=>{
 const p=buildPublicOpportunityBrief({kind:'client',name:'Example Client',
  context:'I would like to discuss a clear Linux tooling interface.',
  project:valid,contact});
 assert.equal(p.schema,'portfolio-public-opportunity-brief/1');
 assert.equal(p.recipient,'sudipdasin@gmail.com');
 assert.equal(p.projectName,'Tux Steward');
 assert.match(p.subject,/Project collaboration/);
 assert.match(p.text,/Open source/);
 assert.match(p.text,/github.com\/sudipdasin\/tux-steward/);
 assert.match(p.text,/verify current project features/);
 assert.ok(p.mailto.startsWith('mailto:sudipdasin@gmail.com?subject='));
 assert.equal(p.submitted,false);
 assert.equal(p.localOnly,true);
 assert.equal(p.liveMutation,false);
 assert.equal(p.profileClaimVerified,false);
});
test('all inquiry intents and optional fields create bounded mailto only on request',()=>{
 for(const kind of ['hiring','client','opensource']){
  const p=buildPublicOpportunityBrief({kind,name:'',context:'',
   project:null,contact});
  assert.equal(p.projectName,null);
  assert.ok(p.mailto.length<4500);
  assert.match(p.text,/Hello,/);
 }
});
test('do not trust off-origin, credentialed, unapproved or malformed project URLs',()=>{
 for(const href of [
  'https://attacker.example/sudipdasin/tux-steward',
  'http://github.com/sudipdasin/tux-steward',
  'https://github.com/sudipdasin/tux-steward?token=bad',
  'https://github.com/elsewhere/tux-steward',
  'https://github.com/sudipdasin/../admin',
  'https://user:pass@github.com/sudipdasin/tux-steward',
  'javascript:alert(1)'
 ])assert.throws(()=>validatePublicProject({...valid,href}),/PROJECT_LINK/);
 assert.throws(()=>validatePublicProject({...valid,secret:'private'}),/INVALID_PROJECT/);
});
test('malformed mailto, HTML and oversized user input are rejected before a draft is offered',()=>{
 for(const href of ['mailto:bad?subject=x','mailto:a@example.org?cc=other',
  'mailto:attacker@invalid.com\nBcc:x','https://example.com']){
  assert.throws(()=>validatePublicContact(href));
 }
 for(const context of ['<script>alert(1)</script>','x'.repeat(321)]){
  assert.throws(()=>buildPublicOpportunityBrief({kind:'client',name:'',
   context,project:null,contact}));
 }
 assert.throws(()=>buildPublicOpportunityBrief({kind:'publish',name:'',
  context:'',project:null,contact}),/INVALID_INQUIRY_TYPE/);
});
const raw=await readFile(new URL('../personal-preview-opportunity-brief-v1.js',import.meta.url),'utf8');
const executable=raw.slice(raw.indexOf('const body=document.body;'));
new Script(executable);
function uiFixture({host='sudip-das-frontend.pages.dev',preview=true,
 verified=true,contactHref=contact,projects=true,clipboardWrite=null}={}){
 const nodes=[],navigation=[];
 class Node{
  constructor(tag,text=''){this.tag=tag;this.textContent=text;this.value='';
   this.id='';this.children=[];this.handlers={};this.dataset={};
   this.disabled=false;this.hidden=false;this.attributes={};
   this.className='';this.style={};this.files=[]}
  append(...items){this.children.push(...items)}
  setAttribute(k,v){this.attributes[k]=v}
  addEventListener(k,fn){this.handlers[k]=fn}
  click(){return this.handlers.click?.()}
  focus(){}
  select(){}
 }
 const mail={getAttribute:()=>contactHref};
 const contactNode=new Node('section');
 contactNode.querySelector=selector=>selector==='a[href^="mailto:"]'?mail:null;
 const projectNode={querySelector:sel=>{
  const x={
   h3:{textContent:valid.name},
   '.project-type':{textContent:valid.type},
   '.project-state':{textContent:valid.status},
   'p:not(.project-note)':{textContent:valid.summary},
   '.project-link[href]':{getAttribute:()=>valid.href}
  };
  return x[sel]||null;
 }};
 const doc={
  body:{dataset:{wsPreviewOnly:verified?'true':'false',
   wsPreviewAvailableTheme:verified?'velvet-singularity':''}},
  getElementById:id=>id==='contact'?contactNode:nodes.find(x=>x.id===id)||null,
  querySelectorAll:sel=>sel==='#projects article.project'&&projects?[projectNode]:[],
  createElement:tag=>{const node=new Node(tag);nodes.push(node);return node}
 };
 const win={PORTFOLIO_PREVIEW_MODE:preview,location:{assign:x=>navigation.push(x)}};
 runInNewContext(executable,{document:doc,window:win,location:{hostname:host},
  navigator:clipboardWrite?{clipboard:{writeText:clipboardWrite}}:{},
  validatePublicContact,validatePublicProject,buildPublicOpportunityBrief});
 return {doc,win,contactNode,nodes,navigation,
  get:id=>nodes.find(x=>x.id===id)};
}
test('new opportunity composer is never loaded on LIVE, foreign host or without staged Preview',()=>{
 for(const opts of [{host:'sudipdas.is-a.dev'},{host:'example.com'},
  {preview:false},{verified:false},{contactHref:'mailto:not-valid'}]){
  const f=uiFixture(opts);
  assert.equal(f.contactNode.children.length,0);
  assert.equal(f.get('ws-preview-opportunity-brief'),undefined);
 }
});
test('visitor can preview an accurate inquiry and explicitly open email; never auto-submit',()=>{
 const f=uiFixture();
 const root=f.get('ws-preview-opportunity-brief');
 assert.ok(root);
 assert.equal(root.tag,'details');
 assert.equal(f.contactNode.children.includes(root),true);
 const kind=f.get('ws-opportunity-kind'),context=f.get('ws-opportunity-context');
 kind.value='client';
 context.value='A clear collaboration for Linux support tools.';
 f.get('ws-opportunity-project').value='0';
 f.get('ws-opportunity-build').click();
 assert.equal(f.navigation.length,0,'draft build never opens or sends email');
 assert.equal(f.get('ws-opportunity-email').disabled,false);
 assert.match(f.get('ws-opportunity-preview').value,/Tux Steward/);
 assert.match(f.get('ws-opportunity-preview').value,/A clear collaboration/);
 f.get('ws-opportunity-email').click();
 assert.equal(f.navigation.length,1);
 assert.ok(f.navigation[0].startsWith('mailto:sudipdasin@gmail.com?subject='));
 context.value='Changed purpose';
 context.handlers.input();
 assert.equal(f.get('ws-opportunity-email').disabled,true);
 assert.equal(f.get('ws-opportunity-preview').hidden,true);
});
test('client brief reset and no-project option retain source-based, non-tracking behavior',()=>{
 const f=uiFixture({projects:false});
 f.get('ws-opportunity-kind').value='hiring';
 f.get('ws-opportunity-build').click();
 assert.match(f.get('ws-opportunity-preview').value,/Professional opportunity/);
 f.get('ws-opportunity-reset').click();
 assert.equal(f.get('ws-opportunity-email').disabled,true);
 assert.equal(f.navigation.length,0);
 assert.match(raw,/type='module'|import \{/);
 assert.doesNotMatch(raw,/fetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage/);
});
test('late successful clipboard completion cannot certify a changed or cleared visitor draft',async()=>{
 let resolveWrite;const written=[];
 const f=uiFixture({clipboardWrite:text=>{
  written.push(text);
  return new Promise(resolve=>{resolveWrite=resolve;});
 }});
 f.get('ws-opportunity-kind').value='hiring';
 f.get('ws-opportunity-context').value='First proposal';
 f.get('ws-opportunity-build').click();
 const copied=f.get('ws-opportunity-copy').click();
 assert.equal(written.length,1);
 f.get('ws-opportunity-context').value='New proposal';
 f.get('ws-opportunity-context').handlers.input();
 assert.equal(f.get('ws-opportunity-preview').hidden,true);
 resolveWrite();await copied;
 assert.equal(f.get('ws-opportunity-preview').hidden,true);
 assert.equal(f.get('ws-opportunity-copy').disabled,true);
 assert.match(f.get('ws-opportunity-status').textContent,/Draft changed/);
});
test('late clipboard permission denial cannot resurrect a cleared private proposal',async()=>{
 let rejectWrite;
 const f=uiFixture({clipboardWrite:()=>new Promise((resolve,reject)=>{rejectWrite=reject;})});
 f.get('ws-opportunity-kind').value='hiring';
 f.get('ws-opportunity-context').value='Sensitive draft details';
 f.get('ws-opportunity-build').click();
 const pending=f.get('ws-opportunity-copy').click();
 f.get('ws-opportunity-reset').click();
 rejectWrite(new Error('Clipboard permission denied'));await pending;
 assert.equal(f.get('ws-opportunity-preview').value,'');
 assert.equal(f.get('ws-opportunity-preview').hidden,true);
 assert.equal(f.get('ws-opportunity-email').disabled,true);
 assert.match(f.get('ws-opportunity-status').textContent,/Cleared the local inquiry/);
});
test('current clipboard denial still enables manual local copy without opening email',async()=>{
 const f=uiFixture({clipboardWrite:()=>Promise.reject(Error('No permission'))});
 f.get('ws-opportunity-kind').value='hiring';
 f.get('ws-opportunity-build').click();
 await f.get('ws-opportunity-copy').click();
 assert.equal(f.get('ws-opportunity-preview').hidden,false);
 assert.match(f.get('ws-opportunity-status').textContent,/manual/);
 assert.equal(f.navigation.length,0);
});
test('original LIVE HTML is not edited and Preview styling is versioned, responsive, accessible',async()=>{
 const [html,state,css,runner]=await Promise.all([
  readFile(new URL('../index.html',import.meta.url),'utf8'),
  readFile(new URL('../shared/owner-host-preview-state.mjs',import.meta.url),'utf8'),
  readFile(new URL('../personal-preview-gallery-link-v1.css',import.meta.url),'utf8'),
  readFile(new URL('./verify-webstudio-live-release.test.mjs',import.meta.url),'utf8')
 ]);
 assert.doesNotMatch(html,/ws-preview-opportunity-brief/);
 assert.match(state,/personal-preview-opportunity-brief-v1\.js\?v=1\.2\.0/);
 assert.match(state,/personal-preview-gallery-link-v1\.css\?v=1\.4\.0/);
 assert.match(css,/#contact \.ws-opportunity-brief/);
 assert.match(css,/@media\(max-width:700px\)/);
 assert.match(css,/@media\(forced-colors:active\)/);
 assert.match(runner,/verify-preview-opportunity-brief\.test\.mjs/);
});
