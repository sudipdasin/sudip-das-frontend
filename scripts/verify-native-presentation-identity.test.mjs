import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext,Script} from 'node:vm';
import {renderOwnerPreview} from '../shared/owner-host-preview-state.mjs';
import {defaultPersonalBundle} from '../shared/personal-release-contract.mjs';

const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
const native={id:'velvet-singularity',label:'Velvet Singularity',
 colors:['#1b061f','#ff6a9a'],
 description:'Plum-violet editorial cosmos, soft pink light and sophisticated curves.'};
const sandbox=theme=>({window:{WebStudioNativeWorlds:{themes:theme?[native]:[]}}});
const extract=(source,begin,end)=>{
 const start=source.indexOf(begin);
 if(start<0)throw Error('Missing registry '+begin);
 const stop=source.indexOf(end,start);
 if(stop<0)throw Error('Missing end '+end);
 return source.slice(start,stop+end.length);
};
test('five-engine identity follows the one approved native theme, never Neon fallback',async()=>{
 const source=await read('webstudio-five-engine-v329.js');
 new Script(source);
 const block=extract(source,' const THEMES=Object.freeze({','\n });');
 const profile=runInNewContext('(()=>{'+block+' return THEMES;})()',sandbox(true));
 assert.equal(Object.keys(profile).length,8,'original seven + one owner-staged theme');
 assert.equal(profile['velvet-singularity'].name,'Velvet Singularity');
 assert.equal(profile['velvet-singularity'].palette[0],'#ff6a9a');
 assert.equal(profile['velvet-singularity'].palette[1],'#1b061f');
 assert.equal(profile['velvet-singularity'].palette[2],'#fff2e9');
 assert.notEqual(profile['velvet-singularity'].motif,profile['neon-studio'].motif);
 assert.equal(Object.hasOwn(profile,'chrono-bloom'),false);
 assert.equal(Object.keys(runInNewContext('(()=>{'+block+' return THEMES;})()',sandbox(false))).length,7);
 assert.match(source,/kicker\.textContent=tr\('direction'\)\+' · '\+profile\.name/);
});
test('central engine mesh accepts only the single owner-approved native theme',async()=>{
 const source=await read('webstudio-engine-mesh-v328.js');
 new Script(source);
 const registry=extract(source,' const THEMES=Object.freeze({','\n });');
 const staged=runInNewContext('(()=>{'+registry+' return THEMES;})()',sandbox(true));
 assert.equal(Object.keys(staged).length,8);
 assert.equal(staged['velvet-singularity'].id,'velvet-singularity');
 assert.equal(staged['velvet-singularity'].layout,'native');
 assert.equal(staged['velvet-singularity'].accent,'#ff6a9a');
 assert.equal(staged['velvet-singularity'].surface,'#1b061f');
 assert.equal(Object.hasOwn(staged,'chrono-bloom'),false);
 const original=runInNewContext('(()=>{'+registry+' return THEMES;})()',sandbox(false));
 assert.equal(Object.keys(original).length,7);
 assert.match(source,/body\.dataset\.wsxTheme=id/);
 assert.match(source,/body\.style\.setProperty\('--wsx-accent',p\.accent\)/);
});

test('hero display edition and command palette use approved native theme without exposing full catalog',async()=>{
 const hero=await read('hero-display-engine-v327.js'),experience=await read('webstudio-experience-v330.js');
 new Script(hero);new Script(experience);
 const heroes=runInNewContext('(()=>{'+extract(hero,' const PROFILES=Object.freeze({','\n });')+' return PROFILES;})()',sandbox(true));
 assert.equal(heroes['velvet-singularity'].layout,'native');
 assert.match(heroes['velvet-singularity'].label,/VELVET SINGULARITY/);
 assert.equal(Object.hasOwn(heroes,'chrono-bloom'),false);
 const x=extract(experience,' const THEMES={','\n const IDs=Object.keys(THEMES);');
 const cmd=runInNewContext('(()=>{'+x+' return {THEMES,IDs};})()',sandbox(true));
 assert.equal(cmd.THEMES['velvet-singularity'].name,'Velvet Singularity');
 assert.equal(cmd.THEMES['velvet-singularity'].tint,'#ff6a9a');
 assert.equal(cmd.IDs.length,8);
 assert.equal(cmd.IDs.includes('chrono-bloom'),false);
});
test('static readable ticker and full-height hero flow apply only to selected staged PREVIEW',async()=>{
 const [css,original]=await Promise.all([
  read('personal-native-preview-effects-v1.css'),read('index.html')
 ]);
 assert.match(css,/\[data-ws-preview-only="true"\]\[data-ws-preview-active="true"\] main#top > \.hero\.hd-hero/);
 assert.match(css,/height:auto!important/);
 assert.match(css,/overflow:visible!important/);
 assert.match(css,/\.ticker-group:nth-child\(2\)\s*\{\s*display:none!important/);
 assert.match(css,/\.ticker-in\s*\{[\s\S]*?animation:none!important/);
 assert.doesNotMatch(original,/personal-native-preview-effects-v1\.css/);
 const preview=renderOwnerPreview(original,{themeId:'velvet-singularity',revision:1796608850198,
  bundle:{...defaultPersonalBundle('velvet-singularity'),effect:'glow',shaderId:'obsidian-glass'}});
 assert.match(preview,/personal-native-preview-effects-v1\.css/);
 assert.match(preview,/personal-native-preview-effects-v1\.css\?v=1\.2\.0/);
 for(const name of ['webstudio-engine-mesh-v328','hero-display-engine-v327','webstudio-five-engine-v329','webstudio-experience-v330']){
  assert.ok(preview.includes(name+'.js?v=3.75.0'),'staged code must bypass old cached engine '+name);
  assert.ok(original.includes(name+'.js?v=3.62.1'),'original production baseline must be intact');
 }

 assert.equal(preview.includes('data-ws-live-native-approved="true"'),false);
 assert.equal(renderOwnerPreview(original,null).includes('personal-native-preview-effects-v1.css'),false);
});
