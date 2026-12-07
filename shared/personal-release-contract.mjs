/* Generated from reviewed WebStudio source registries, 2026-12-06.
 * Pure Worker/Pages-compatible schema; no filesystem, node imports or eval.
 * All listed plugins are present in personal preview but activation remains
 * controlled by the existing host. This is release inclusion, not remote code.
 */
export const RELEASE_THEMES=Object.freeze({"cosmic-aurora":["nebula-sanctuary","orbital-dawn","starlight-voyage"],"noir-atelier":["gilded-gallery","midnight-atelier","monograph-hall"],"prism-tide":["opal-tides","glass-bloom","morning-caustics"],"kinetic-pop":["electric-play","signal-geometry","neon-rhythm"],"emerald-sanctuary":["botanical-arcade","sunroom-estate","verdant-terrace"],"holo-future":["quantum-grid","neon-portal","data-constellation"],"aether-canvas":["paper-atlas","soft-assemblage","atelier-notebook"],"enchanted-forest":["moonriver","firefly-glade","moonlit-hills","lotus-lagoon","violet-dreamwood","azure-whispers"],"chrono-bloom":["hourglass-orchard","meridian-bloomfield","eclipse-conservatory"],"velvet-singularity":["obsidian-pulse","mercury-drapery","gravity-silk-stage"]});
export const RELEASE_SHADERS=Object.freeze(["orbit-rings","paper-light","terminal-rain","aurora-curtain","neon-lanes","cosmic-dust","obsidian-glass"]);
export const RELEASE_ELEMENTS=Object.freeze(["image","background","button","smart-button","smart-panel","header","footer","navigation","typography","icon","card","form","badge","divider","link"]);
export const RELEASE_PLUGINS=Object.freeze(["theme","hero","atmosphere","quick-menu","portfolio"]);
export const RELEASE_EFFECTS=Object.freeze(['none','glow','gradient']);
export const RELEASE_MOTION=Object.freeze(['system','on','off']);
export const RELEASE_SCHEMA='webstudio-personal-bundle/1';
const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
const exact=(x,keys)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&
 Object.keys(x).sort().join('|')===keys.slice().sort().join('|');

/* One canonical, declarative design snapshot travels from Theme Workshop
 * through preview staging, independent LIVE approval and production pointer.
 * No arbitrary CSS, HTML, JavaScript or network URLs are permitted. */
export const PERSONAL_DESIGN_SCHEMA='webstudio-personal-design/1';
const DESIGN_FIELDS=['schema','id','title','description','version','font','layout','motion','radius','colors','runtimeSha256'];
const DESIGN_COLORS=['background','surface','ink','muted','accent','accent2'];
const DESIGN_FONTS=['system','humanist','geometric','serif','mono'];
const DESIGN_LAYOUTS=['split','centered','editorial'];
const DESIGN_MOTIONS=['off','subtle','vivid'];
const safeText=(v,min,max)=>typeof v==='string'&&v===v.trim()&&
 v.length>=min&&v.length<=max&&!/[\u0000-\u001f\u007f<>]/.test(v);
export function validatePersonalDesign(d){
 if(!exact(d,DESIGN_FIELDS)||d.schema!==PERSONAL_DESIGN_SCHEMA||
  !safeText(d.id,3,64)||!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(d.id)||
  !safeText(d.title,3,80)||!safeText(d.description,8,300)||
  !safeText(d.version,5,50)||
  !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-alpha\.[1-9]\d*)?$/.test(d.version)||
  !DESIGN_FONTS.includes(d.font)||!DESIGN_LAYOUTS.includes(d.layout)||
  !DESIGN_MOTIONS.includes(d.motion)||
  !/^[a-f0-9]{64}$/.test(d.runtimeSha256||'')||
  !Number.isInteger(d.radius)||d.radius<4||d.radius>36||
  !exact(d.colors,DESIGN_COLORS)||
  DESIGN_COLORS.some(k=>typeof d.colors[k]!=='string'||
   !/^#[0-9a-fA-F]{6}$/.test(d.colors[k])))
  throw Error('Invalid personal design snapshot');
 return Object.freeze({
  schema:PERSONAL_DESIGN_SCHEMA,id:d.id,title:d.title,
  description:d.description,version:d.version,
  font:d.font,layout:d.layout,motion:d.motion,radius:d.radius,runtimeSha256:d.runtimeSha256,
  colors:Object.freeze(Object.fromEntries(DESIGN_COLORS.map(k=>[k,d.colors[k].toLowerCase()])))
 });
}

export function validatePersonalBundle(b){
 if(!(exact(b,['schema','themeId','backgroundId','effect','shaderId','motion','plugins','elements'])||
   exact(b,['schema','themeId','backgroundId','effect','shaderId','motion','plugins','elements','design'])||
   exact(b,['schema','themeId','backgroundId','effect','shaderId','motion','plugins','elements','presentationRuntimeSha256'])||
   exact(b,['schema','themeId','backgroundId','effect','shaderId','motion','plugins','elements','design','presentationRuntimeSha256']))||
    b.schema!==RELEASE_SCHEMA||!own(RELEASE_THEMES,b.themeId))throw Error('Invalid release theme or shape');
 if(!RELEASE_THEMES[b.themeId].includes(b.backgroundId)&&b.backgroundId!=='scene')throw Error('Invalid theme-specific background');
 if(Object.hasOwn(b,'presentationRuntimeSha256')&&
  !/^[a-f0-9]{64}$/.test(b.presentationRuntimeSha256||''))
  throw Error('Invalid pinned presentation renderer SHA');
 if(!RELEASE_EFFECTS.includes(b.effect)||!RELEASE_SHADERS.includes(b.shaderId)&&b.shaderId!=='none'||
   !RELEASE_MOTION.includes(b.motion))throw Error('Unsupported effect or motion');
 if(!Array.isArray(b.plugins)||b.plugins.length>RELEASE_PLUGINS.length||
   b.plugins.some(x=>!RELEASE_PLUGINS.includes(x))||new Set(b.plugins).size!==b.plugins.length)throw Error('Invalid plugin selection');
 if(!Array.isArray(b.elements)||b.elements.length!==RELEASE_ELEMENTS.length||
   b.elements.some((x,i)=>x!==RELEASE_ELEMENTS[i]))throw Error('Incomplete or unreviewed customer element set');
 const expected={schema:RELEASE_SCHEMA,themeId:b.themeId,backgroundId:b.backgroundId,effect:b.effect,
  shaderId:b.shaderId,motion:b.motion,plugins:[...b.plugins].sort(),elements:[...RELEASE_ELEMENTS],
  ...(Object.hasOwn(b,'design')?{design:validatePersonalDesign(b.design)}:{}),
  ...(Object.hasOwn(b,'presentationRuntimeSha256')?
   {presentationRuntimeSha256:b.presentationRuntimeSha256}:{})};
 if(JSON.stringify(expected).length>4000)throw Error('Release bundle exceeds size limit');
 return Object.freeze(expected);
}
export function defaultPersonalBundle(id='velvet-singularity'){
 if(!own(RELEASE_THEMES,id))throw Error('Unknown theme');
 return validatePersonalBundle({schema:RELEASE_SCHEMA,themeId:id,backgroundId:'scene',
  effect:'none',shaderId:'none',motion:'system',plugins:[...RELEASE_PLUGINS],elements:[...RELEASE_ELEMENTS]});
}
