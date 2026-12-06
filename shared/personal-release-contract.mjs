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
export function validatePersonalBundle(b){
 if(!exact(b,['schema','themeId','backgroundId','effect','shaderId','motion','plugins','elements'])||
    b.schema!==RELEASE_SCHEMA||!own(RELEASE_THEMES,b.themeId))throw Error('Invalid release theme or shape');
 if(!RELEASE_THEMES[b.themeId].includes(b.backgroundId)&&b.backgroundId!=='scene')throw Error('Invalid theme-specific background');
 if(!RELEASE_EFFECTS.includes(b.effect)||!RELEASE_SHADERS.includes(b.shaderId)&&b.shaderId!=='none'||
   !RELEASE_MOTION.includes(b.motion))throw Error('Unsupported effect or motion');
 if(!Array.isArray(b.plugins)||b.plugins.length>RELEASE_PLUGINS.length||
   b.plugins.some(x=>!RELEASE_PLUGINS.includes(x))||new Set(b.plugins).size!==b.plugins.length)throw Error('Invalid plugin selection');
 if(!Array.isArray(b.elements)||b.elements.length!==RELEASE_ELEMENTS.length||
   b.elements.some((x,i)=>x!==RELEASE_ELEMENTS[i]))throw Error('Incomplete or unreviewed customer element set');
 const expected={schema:RELEASE_SCHEMA,themeId:b.themeId,backgroundId:b.backgroundId,effect:b.effect,
  shaderId:b.shaderId,motion:b.motion,plugins:[...b.plugins].sort(),elements:[...RELEASE_ELEMENTS]};
 if(JSON.stringify(expected).length>2800)throw Error('Release bundle exceeds size limit');
 return Object.freeze(expected);
}
export function defaultPersonalBundle(id='velvet-singularity'){
 if(!own(RELEASE_THEMES,id))throw Error('Unknown theme');
 return validatePersonalBundle({schema:RELEASE_SCHEMA,themeId:id,backgroundId:'scene',
  effect:'none',shaderId:'none',motion:'system',plugins:[...RELEASE_PLUGINS],elements:[...RELEASE_ELEMENTS]});
}
