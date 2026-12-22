import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Script} from 'node:vm';
import {SHOWROOM_THEMES,onRequest as gallery} from '../functions/preview-themes.js';
import {renderOwnerPreview} from '../shared/owner-host-preview-state.mjs';
import {defaultPersonalBundle} from '../shared/personal-release-contract.mjs';

const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
const REV=1796627325289;
const stageDb=()=>({prepare(sql){return{bind(scope){
 assert.equal(scope,'webstudio:owner:preview');
 return {first:async()=>sql.includes('ws_owner_personal_release_v1')
  ?{bundle_json:JSON.stringify(defaultPersonalBundle('velvet-singularity')),revision:REV,approval_state:'staged'}
  :{theme_id:'velvet-singularity',updated_at_ms:REV}};
}}}});
const req=(path='/preview-themes',host='sudip-das-preview.pages.dev',method='GET')=>{
 const target=path+(path.includes('?')?'&':'?')+'studio-preview=1';
 return new Request('https://'+host+target,{method});
};

test('WebStudio showroom is hidden from the canonical personal preview unless explicitly opted in',async()=>{
 const hidden=await gallery({request:new Request('https://sudip-das-preview.pages.dev/preview-themes'),
  env:{WS_DB:{prepare(){throw Error('DEFAULT_ROUTE_MUST_NOT_READ_D1')}}}});
 assert.equal(hidden.status,404);
});

test('gallery exposes all ten original checked-in standalone packages, not ten D1 stages',async()=>{
 const catalog=JSON.parse(await read('webstudio/complete-themes/catalog.json'));
 const ids=SHOWROOM_THEMES.map(x=>x[0]);
 assert.equal(catalog.schema,'webstudio-native-complete-catalog/1');
 assert.equal(catalog.count,10);
 assert.deepEqual(ids,catalog.packages.map(x=>x.id));
 for(const item of catalog.packages){
  assert.match(item.sha256,/^[a-f0-9]{64}$/);
  assert.ok(item.bytes>100000);
  const manifest=JSON.parse(await read('webstudio/complete-themes/'+item.id+'/package.json'));
  assert.equal(item.sha256,manifest.htmlSha256);
 }
});

test('preview-only gallery reflects D1 selected candidate without changing stage',async()=>{
 const result=await gallery({request:req('/preview-themes'),env:{WS_DB:stageDb()}});
 assert.equal(result.status,200);
 assert.equal(result.headers.get('x-webstudio-environment'),'preview');
 assert.equal(result.headers.get('x-webstudio-personal-stage'),'velvet-singularity');
 assert.match(result.headers.get('content-security-policy'),/frame-src 'self'/);
 assert.match(result.headers.get('x-robots-tag'),/noindex/);
 const html=await result.text();
 assert.equal((html.match(/data-theme-choice="/g)||[]).length,10);
 assert.equal((html.match(/Staged on homepage/g)||[]).length,1);
 assert.match(html,/data-ws-gallery-initial="velvet-singularity"/);
 assert.match(html,/src="\/webstudio\/complete-themes\/velvet-singularity\/"/);
 assert.match(html,/sandbox="allow-scripts allow-same-origin"/);
 assert.match(html,/Browse|Explore all 10 WebStudio themes/);
 for(const id of SHOWROOM_THEMES.map(x=>x[0]))
  assert.ok(html.includes('data-theme-choice="'+id+'"'),id+' missing from ten-theme showcase');
 assert.doesNotMatch(html,/data-ws-live-native-approved|data-ws-catalog-release/);
});

test('gallery cannot be served on LIVE and accepts no mutating requests',async()=>{
 const blocked=await gallery({request:req('/preview-themes','sudipdas.is-a.dev'),env:{WS_DB:stageDb()}});
 assert.equal(blocked.status,404);
 const post=await gallery({request:req('/preview-themes',undefined,'POST'),env:{WS_DB:stageDb()}});
 assert.equal(post.status,405);
 const head=await gallery({request:req('/preview-themes',undefined,'HEAD'),env:{WS_DB:stageDb()}});
 assert.equal(head.status,200);assert.equal(await head.text(),'');
});

test('gallery arbitrary theme query fails closed, legit selection stays read-only',async()=>{
 const invalid=await gallery({request:req('/preview-themes?theme=javascript%3Aalert(1)'),env:{WS_DB:stageDb()}});
 const safe=await invalid.text();
 assert.doesNotMatch(safe,/javascript:alert|javascript%3A/);
 assert.match(safe,/data-ws-gallery-initial="velvet-singularity"/);
 const alternate=await gallery({request:req('/preview-themes?theme=prism-tide'),env:{WS_DB:stageDb()}});
 assert.match(await alternate.text(),/data-ws-gallery-initial="prism-tide"/);
 const noStage=await gallery({request:req('/preview-themes'),env:{}});
 assert.equal(noStage.status,200);
 assert.equal(noStage.headers.get('x-webstudio-personal-stage'),'none');
 assert.match(await noStage.text(),/data-ws-gallery-initial="cosmic-aurora"/);
});

test('gallery navigation runs only on official preview, uses one iframe and only pinned IDs',async()=>{
 const js=await read('personal-preview-theme-showroom-v1.js');
 new Script(js);
 for(const id of SHOWROOM_THEMES.map(x=>x[0]))
  assert.ok(js.includes("'"+id+"'"));
 assert.match(js,/location.hostname!=='sudip-das-preview.pages.dev'/);
 assert.match(js,/frame\.setAttribute\('src',destination\)/);
 assert.match(js,/approved\.has\(id\)/);
 assert.doesNotMatch(js,/\beval\s*\(|new Function\s*\(|fetch\(|localStorage|XMLHttpRequest/);
 const css=await read('personal-preview-theme-showroom-v1.css');
 assert.match(css,/@media\(max-width:550px\)/);
 assert.match(css,/\[data-viewport="mobile"\]/);
});

test('owner preview footer/sidebar links to ten full themes, LIVE source untouched',async()=>{
 const index=await read('index.html');
 const staged=renderOwnerPreview(index,{themeId:'velvet-singularity',revision:REV,
  bundle:defaultPersonalBundle('velvet-singularity')});
 const unselected=renderOwnerPreview(index,null);
 for(const html of [staged,unselected]){
  assert.match(html,/View all 10 original themes/);
  assert.match(html,/href="\/preview-themes"/);
  assert.match(html,/personal-preview-gallery-link-v1\.css\?v=1\.4\.0/);
 }
 assert.match(staged,/Homepage stage: Velvet Singularity/);
 assert.match(unselected,/No homepage theme staged/);
 assert.doesNotMatch(index,/personal-preview-gallery-link-v1|View all 10 original themes/);
});

test('preview-only project filter cleanup retains native functional search and accessible status',async()=>{
 const css=await read('personal-preview-gallery-link-v1.css');
 assert.match(css,/data-ws-preview-only="true"\] #projects \.ws29-project-summary/);
 assert.match(css,/data-ws-preview-only="true"\] #projects \.ws30-project-pathways/);
 assert.match(css,/display:none!important/);
 const search=await read('portfolio-discovery-v328.js');
 assert.match(search,/id='portfolio-project-search'/);
 assert.match(search,/getStatus:/);
 assert.match(search,/setFocus:kind=>/);
 assert.match(search,/const status=el\('p','project-discovery-status'\)/);
 for(const id of ['webstudio-five-engine-v329.js','webstudio-experience-v330.js']){
  const s=await read(id);
  assert.ok(s.includes(id.includes('five')?'ws29-project-summary':'ws30-project-pathways'),
   'original live engine must remain unmodified');
 }
 assert.doesNotMatch(await read('index.html'),/personal-preview-gallery-link-v1/);
});
