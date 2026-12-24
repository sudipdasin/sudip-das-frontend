import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Script,runInNewContext} from 'node:vm';
import {RELEASE_THEMES,RELEASE_PLUGINS,RELEASE_ELEMENTS,defaultPersonalBundle,validatePersonalBundle}
 from '../shared/personal-release-contract.mjs';
import {renderOwnerPreview,selectedPreview} from '../shared/owner-host-preview-state.mjs';
import {NATIVE_LAYOUT_IDS,assertNativeShell} from '../shared/live-release-state.mjs';

const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
const original=await read('index.html');
const ids=Object.keys(RELEASE_THEMES);
const REV=1796627325289;
const mustKeep=['id="navlinks"','id="language-select"','id="theme-select"',
 'id="projects"','id="experience"','id="private-details"',
 'sudip-das-portrait.jpg','DayWrap','SysPulse','LinWin','animation-studio',
 'portfolio-discovery-v328.js','personal-quick-hub-v2.js',
 'personal-theme-library.js','webstudio-parity.js'];
const packageCatalog=JSON.parse(await read('webstudio/complete-themes/catalog.json'));
function memoryDb(bundle,revision=REV){
 return {prepare(sql){return {bind(scope){
  assert.equal(scope,'webstudio:owner:preview');
  if(sql.includes('ws_owner_theme_preview_catalog_v1'))return {all:async()=>({
   results:packageCatalog.packages.map(item=>({theme_id:item.id,package_sha256:item.sha256,
    approval_state:'preview-approved'}))
  })};
  return {first:async()=>sql.includes('ws_owner_personal_release_v1')?
   {bundle_json:JSON.stringify(bundle),revision,approval_state:'staged'}:
   {theme_id:bundle.themeId,updated_at_ms:revision}};
 }}}};
}
test('TRIPLE CHECK 1: every approved theme, all 33 original backgrounds and source copies are consistent',async()=>{
 assert.deepEqual(ids,NATIVE_LAYOUT_IDS);
 const catalog=JSON.parse(await read('webstudio/native-preview-worlds/catalog.json'));
 assert.equal(catalog.total,33);
 assert.deepEqual(catalog.declaredWorlds,RELEASE_THEMES);
 for(const id of ids){
  const scene=await read('webstudio/complete-themes/'+id+'/index.html');
  const entries=[...scene.matchAll(/<button[^>]+data-forest-choice="([^"]+)"[\s\S]{0,1500}?<img[^>]+src="(data:image\/svg\+xml[^"]+)"/g)];
  assert.equal(entries.length,RELEASE_THEMES[id].length,id+' has incomplete source worlds');
  for(const [i,world] of RELEASE_THEMES[id].entries()){
   const x=entries[i];
   assert.equal(x[1],i===0?'original':world,id+' / '+world);
   const svg=decodeURIComponent(x[2].slice(x[2].indexOf(',')+1));
   const copy=await read('webstudio/native-preview-worlds/'+id+'/'+world+'.svg');
   assert.equal(copy,svg,'modified original source world '+id+'/'+world);
   assert.ok(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'));
   assert.ok(svg.endsWith('</svg>'));
   assert.doesNotMatch(svg.replace('xmlns="http://www.w3.org/2000/svg"',''),
    /<script|<foreignObject|onload\s*=|javascript:|https?:\/\/|<image\b/i);
  }
 }
});
test('TRIPLE CHECK 2: all 10 D1-staged bundles select exactly one native theme and preserve user data/panels',async()=>{
 assert.equal(assertNativeShell(original),true);
 assert.equal(ids.length,10);
 for(const id of ids){
  for(const world of ['scene',RELEASE_THEMES[id][0],RELEASE_THEMES[id].at(-1)]){
   const bundle=validatePersonalBundle({...defaultPersonalBundle(id),
    backgroundId:world,effect:'glow',shaderId:'orbit-rings',motion:'on'});
   const chosen=await selectedPreview(memoryDb(bundle));
   assert.equal(chosen.themeId,id);
   assert.equal(chosen.revision,REV);
    assert.deepEqual(chosen.approvedThemes,NATIVE_LAYOUT_IDS);
   const rendered=renderOwnerPreview(original,chosen);
   assert.match(rendered,new RegExp('data-ws-preview-available-theme="'+id+'"'));
    assert.match(rendered,/data-ws-preview-available-themes="cosmic-aurora,noir-atelier,prism-tide,kinetic-pop,emerald-sanctuary,holo-future,aether-canvas,enchanted-forest,chrono-bloom,velvet-singularity"/);
   assert.match(rendered,new RegExp('data-ws-preview-world="'+world+'"'));
   assert.match(rendered,/data-ws-preview-plugins="atmosphere,hero,portfolio,quick-menu,theme"/);
   assert.match(rendered,/data-ws-preview-elements="image,background,button,smart-button,smart-panel,header,footer,navigation,typography,icon,card,form,badge,divider,link"/);
   assert.match(rendered,/personal-native-preview-world-v1.js\?v=1\.0\.0/);
   for(const marker of mustKeep)
    assert.ok(rendered.includes(marker),id+' '+world+' lost native user data/panel '+marker);
   assert.doesNotMatch(rendered,/<body class="ws-portable"/);
   assert.doesNotMatch(rendered,/data-ws-live-native-approved="true"/);
  }
 }
 assert.equal(RELEASE_PLUGINS.length,5);
 assert.equal(RELEASE_ELEMENTS.length,15);
 // Quick-menu elements are inserted at runtime; static source must preserve
 // their real first-party modules rather than asserting dynamic DOM IDs exist.
 for(const module of ['plugins/modules/theme-v331.js','plugins/modules/hero-v331.js',
  'plugins/modules/atmosphere-v331.js','plugins/modules/quick-menu-v331.js',
  'plugins/modules/portfolio-v331.js'])
  assert.ok(original.includes(module),'missing shipped plugin module '+module);
 assert.ok(!original.includes('personal-native-preview-world-v1.js'));
});
test('TRIPLE CHECK 3: world renderer loads the staged exact background and removes it on theme switch',async()=>{
 const source=await read('personal-native-preview-world-v1.js');
 new Script(source);
 for(const id of ids){
  const variants=['scene',RELEASE_THEMES[id].at(-1)];
  for(const world of variants){
   const listeners={},created=[];
   const body={dataset:{wsPreviewOnly:'true',wsPreviewAvailableTheme:id,
    wsPreviewAvailableThemes:ids.join(','),wsPreviewWorld:world,theme:id},classList:{contains:()=>true}};
   const picker={value:id,addEventListener:(type,fn)=>listeners[type]=fn};
   const hero={firstChild:null,insertBefore(el){created.push(el)},};
   const document={body,getElementById:k=>k==='theme-select'?picker:null,
    querySelector:k=>k==='main>.hero'?hero:null,
    createElement:k=>({id:'',style:{},setAttribute(){},remove(){this.removed=true}})};
   class ImageMock{
    set src(value){this._src=value;this.onload?.()}
   }
   const window={PORTFOLIO_PREVIEW_MODE:true,addEventListener(){}};
   runInNewContext(source,{window,document,location:{hostname:'sudip-das-frontend.pages.dev'},
    Image:ImageMock,queueMicrotask:fn=>fn()});
   const actual=world==='scene'?RELEASE_THEMES[id][0]:world;
   assert.equal(created.length,1,id+' '+world+' missing world artwork');
   assert.match(created[0].style.backgroundImage,
    new RegExp('/webstudio/native-preview-worlds/'+id+'/'+actual+'.svg'));
   assert.equal(body.dataset.wsPreviewWorldStatus,'applied');
   picker.value='orbit';body.dataset.theme='orbit';listeners.change();
   assert.equal(created[0].removed,true,id+' world not cleared on switch');
   assert.equal(body.dataset.wsPreviewWorldStatus,'inactive');
  }
 }
 assert.doesNotMatch(source,/XMLHttpRequest|localStorage|fetch\(|\beval\(|new Function\(/);
});
test('preview-only world/shader layering cannot cover original interactive portfolio panels',async()=>{
 const css=await read('personal-native-preview-effects-v1.css');
 assert.match(css,/\.hero > #ws-native-preview-world/);
 assert.match(css,/pointer-events:none!important/);
 assert.match(css,/z-index:0!important/);
 assert.match(css,/\.hero > :not\(#ws-native-preview-shader\):not\(#ws-native-preview-world\)/);
 assert.match(css,/position:relative;z-index:2/);
 const live=await read('index.html');
 assert.equal(live,original);
 assert.doesNotMatch(live,/personal-native-preview-world-v1.js/);
});

test('ten native themes restyle the actual portfolio hero and all major content areas',async()=>{
 const css=await read('personal-theme-library.css');
 const portal=await read('github-hero-portal-v3312.css');
 for(const id of NATIVE_LAYOUT_IDS)assert.ok(css.includes(`data-theme="${id}"`),`missing theme style: ${id}`);
 for(const selector of ['#experience .work-grid','#projects .project-discovery',
  '#projects .ws30-project-pathways','#contact .pv-connect-primary-link','.ticker-in',
  '.cap','.project','.contact-card'])assert.ok(css.includes(selector),`missing actual component style: ${selector}`);
 assert.ok(portal.includes('.gh-hero-panel-portal'),'GitHub popup theme styling must target the body-portal component stylesheet');
 assert.ok(portal.includes('data-gh-theme='),'GitHub popup theme styling must use its active portal theme');
 assert.doesNotMatch(css,/#gh-hero-panel/,'theme gallery must not reintroduce legacy ID-based popup overrides');
 assert.ok(css.includes('prefers-reduced-motion'),'theme motion must respect reduced-motion');
 assert.ok(css.includes('background:linear-gradient(145deg,var(--panel),var(--bg))!important;'),
  'project discovery surface must use the active theme palette');
});
