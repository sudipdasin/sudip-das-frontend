import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext,Script} from 'node:vm';
const source=await readFile(new URL('../personal-preview-viewport-matrix-v1.js',import.meta.url),'utf8');
new Script(source);
function fixture({host='sudip-das-frontend.pages.dev',preview=true,stage=true,
 failOn=null}={}){
 const objects=[],listeners={},ctx={};
 class Node{
  constructor(tag){this.tag=tag;this.id='';this.textContent='';this.dataset={};
   this.disabled=false;this.children=[];this.handlers={};this.attributes={}}
  append(...items){this.children.push(...items)}
  replaceChildren(...items){this.children=[...items]}
  setAttribute(k,v){this.attributes[k]=v}
  addEventListener(k,fn){this.handlers[k]=fn}
  click(){this.handlers.click?.()}
 }
 const details=new Node('details'),picker=new Node('select');
 picker.value='velvet-singularity';
 let failures=0,passes=20,warnings=1;
 const body={dataset:{wsPreviewOnly:'true',
  wsPreviewAvailableTheme:'velvet-singularity',wsReleaseRevision:'1796627325289',
  theme:stage?'velvet-singularity':'neon-studio'}};
 const doc={body,documentElement:{clientWidth:390},
  querySelector:s=>s==='details.ws-preview-diagnostics'?details:null,
  getElementById:id=>id==='theme-select'?picker:objects.find(x=>x.id===id)||null,
  createElement:tag=>{const node=new Node(tag);objects.push(node);return node}};
 let runs=0;
 const win={PORTFOLIO_PREVIEW_MODE:preview,addEventListener:(k,fn)=>listeners[k]=fn,
  WebStudioPreviewRuntimeAcceptance:{run:()=>{
   runs++;
   if(failOn===doc.documentElement.clientWidth)failures=2;
   else failures=0;
   return {failures,passes,warnings};
  }}};
 runInNewContext(source,{document:doc,window:win,location:{hostname:host}});
 return {doc,body,objects,details,picker,win,listeners,
  get:id=>objects.find(x=>x.id===id),get runs(){return runs}};
}
test('responsive recorder is inert outside the true native owner Preview',()=>{
 for(const options of [{host:'sudipdas.is-a.dev'}, {host:'attacker.invalid'},
  {preview:false},{stage:false,preview:false}]){
  const f=fixture(options);
  assert.equal(f.win.WebStudioPreviewResponsiveDOM,undefined);
  assert.equal(f.details.children.length,0);
 }
});
test('owner checks actual 390/820/1280px viewport widths without resizing or spoofing the page',()=>{
 const f=fixture();
 assert.equal(f.details.children.length,1);
 for(const [width,bucket] of [[390,'mobile'],[820,'tablet'],[1280,'desktop']]){
  f.doc.documentElement.clientWidth=width;
  f.get('ws-preview-viewport-record').click();
  const data=f.win.WebStudioPreviewResponsiveDOM.getReceipt();
  assert.ok(data.categories.some(x=>x.viewportCssPx===width&&x.bucket===bucket));
 }
 const data=f.win.WebStudioPreviewResponsiveDOM.getReceipt();
 assert.equal(data.schema,'webstudio-preview-responsive-dom-matrix/1');
 assert.equal(data.covered,3);
 assert.equal(data.passed,true);
 assert.equal(data.sourceOnly,true);
 assert.equal(data.screenshotCertified,false);
 assert.equal(data.ownerInteractionCertified,false);
 assert.equal(data.livePublished,false);
 assert.equal(data.revision,'1796627325289');
 assert.equal(f.runs,3);
 assert.equal(f.get('ws-preview-viewport-export').disabled,false);
 assert.match(f.get('ws-preview-viewport-status').textContent,/3\/3 viewport/);
});
test('failing mobile DOM readiness never counts as fully accepted',()=>{
 const f=fixture({failOn:390});
 for(const width of [390,760,1240]){
  f.doc.documentElement.clientWidth=width;
  f.get('ws-preview-viewport-record').click();
 }
 const r=f.win.WebStudioPreviewResponsiveDOM.getReceipt();
 assert.equal(r.covered,3);
 assert.equal(r.passed,false);
 assert.equal(r.categories.find(x=>x.bucket==='mobile').failures,2);
 assert.match(f.get('ws-preview-viewport-status').textContent,/2\/3 viewport/);
});
test('same viewport bucket replaces old evidence instead of inflating coverage',()=>{
 const f=fixture();
 f.doc.documentElement.clientWidth=390;
 f.get('ws-preview-viewport-record').click();
 f.doc.documentElement.clientWidth=610;
 f.get('ws-preview-viewport-record').click();
 const r=f.win.WebStudioPreviewResponsiveDOM.getReceipt();
 assert.equal(r.covered,1);
 assert.equal(r.categories[0].viewportCssPx,610);
});
test('real theme changes invalidate matrix, and unknown viewport sizes are rejected',()=>{
 const f=fixture();
 f.doc.documentElement.clientWidth=390;
 f.get('ws-preview-viewport-record').click();
 assert.equal(f.win.WebStudioPreviewResponsiveDOM.getReceipt().covered,1);
 f.picker.handlers.change();
 assert.equal(f.win.WebStudioPreviewResponsiveDOM.getReceipt().covered,0);
 assert.equal(f.get('ws-preview-viewport-export').disabled,true);
 f.doc.documentElement.clientWidth=0;
 f.get('ws-preview-viewport-record').click();
 assert.equal(f.win.WebStudioPreviewResponsiveDOM.getReceipt().covered,0);
 assert.match(f.get('ws-preview-viewport-status').textContent,/width unavailable/);
 f.body.dataset.theme='orbit';
 f.doc.documentElement.clientWidth=390;
 f.get('ws-preview-viewport-record').click();
 assert.equal(f.win.WebStudioPreviewResponsiveDOM.getReceipt().covered,0);
 assert.match(f.get('ws-preview-viewport-status').textContent,/not selected/);
});
test('session-only matrix does not POST, store credentials or assert fake screenshot quality',async()=>{
 const [state,style,index]=await Promise.all([
  readFile(new URL('../shared/owner-host-preview-state.mjs',import.meta.url),'utf8'),
  readFile(new URL('../personal-preview-gallery-link-v1.css',import.meta.url),'utf8'),
  readFile(new URL('../index.html',import.meta.url),'utf8')
 ]);
 assert.match(state,/personal-preview-viewport-matrix-v1\.js\?v=1\.0\.0/);
 assert.match(state,/personal-preview-gallery-link-v1\.css\?v=1\.3\.0/);
 assert.match(style,/#ws-preview-viewport-matrix/);
 assert.match(style,/@media\(forced-colors:active\)/);
 assert.match(source,/sourceOnly:true,screenshotCertified:false/);
 assert.doesNotMatch(source,/fetch\(|localStorage|sessionStorage|XMLHttpRequest|navigator\.sendBeacon|action:'publish'|method:'POST'/);
 assert.doesNotMatch(index,/personal-preview-viewport-matrix-v1\.js|ws-preview-viewport-matrix/);
});
