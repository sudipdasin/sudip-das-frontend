/* Native portfolio layout registry: adds layout choices, never replaces DOM/data.
 * Original seven themes and every Quick Hub, contact and navigation control stay.
 * No API calls, local writes or privileged operations. Only known first-party IDs.
 */
(()=>{'use strict';
 const original=['orbit','editorial','terminal','aurora-peak','neon-studio','design-2','bento'];
 const definitions=Object.freeze([
  {
    "id": "cosmic-aurora",
    "label": "Cosmic Aurora",
    "description": "Layered stellar composition, luminous violet highlights and spacious hero.",
    "colors": [
      "#080d26",
      "#d36bff"
    ]
  },
  {
    "id": "noir-atelier",
    "label": "Noir Atelier",
    "description": "Gallery editorial grid, amber detailing and asymmetric portrait framing.",
    "colors": [
      "#110d0b",
      "#e9c078"
    ]
  },
  {
    "id": "prism-tide",
    "label": "Prism Tide",
    "description": "Airy oceanic layout, light blue glass and crystalline cards.",
    "colors": [
      "#edf6ff",
      "#20bfc5"
    ]
  },
  {
    "id": "kinetic-pop",
    "label": "Kinetic Pop",
    "description": "Bold graphic shapes, electric cobalt and energetic modular tiles.",
    "colors": [
      "#070717",
      "#edff00"
    ]
  },
  {
    "id": "emerald-sanctuary",
    "label": "Emerald Sanctuary",
    "description": "Deep garden greens, warm champagne and soft organic panels.",
    "colors": [
      "#08281c",
      "#f5d39b"
    ]
  },
  {
    "id": "holo-future",
    "label": "Holo Future",
    "description": "Holographic teal geometry, translucent modules and technical detail.",
    "colors": [
      "#11192c",
      "#68fff9"
    ]
  },
  {
    "id": "aether-canvas",
    "label": "Aether Canvas",
    "description": "Midnight canvas, coral warmth and layered creative spatial cards.",
    "colors": [
      "#10172c",
      "#ffc38c"
    ]
  },
  {
    "id": "enchanted-forest",
    "label": "Enchanted Forest",
    "description": "Cinematic woodland layers, luminous lime and sweeping organic layout.",
    "colors": [
      "#071c18",
      "#bdff85"
    ]
  },
  {
    "id": "chrono-bloom",
    "label": "Chrono Bloom",
    "description": "Sunlit paper, warm vermilion, season-inspired alternating composition.",
    "colors": [
      "#f6e8d2",
      "#e95a37"
    ]
  },
  {
    "id": "velvet-singularity",
    "label": "Velvet Singularity",
    "description": "Plum-violet editorial cosmos, soft pink light and sophisticated curves.",
    "colors": [
      "#1b061f",
      "#ff6a9a"
    ]
  }
]);
 const allowed=new Set(definitions.map(t=>t.id));
 const select=document.getElementById('theme-select');
 const body=document.body;
 // A staged preview or approved public release adds ONLY the one explicitly
 // selected first-party theme to the existing seven choices. Installing source
 // assets is never permission to expose all ten in the visitor-facing menu.
 const host=typeof location==='object'&&typeof location.hostname==='string'?location.hostname:'';
 const publicPreview=host==='sudip-das-preview.pages.dev'||host.endsWith('.sudip-das-preview.pages.dev');
 // The public review Pages project may expose only the exact staged candidate.
 // This is not a live approval and does not enable the production renderers.
 const candidate=publicPreview?'enchanted-forest':
  window.PORTFOLIO_PREVIEW_MODE===true?body?.dataset.wsPreviewAvailableTheme:
  body?.dataset.wsLiveNativeApproved==='true'?body.dataset.wsCatalogRelease:null;
 const eligible=definitions.filter(theme=>theme.id===candidate);
 if(eligible.length!==1||!body?.classList.contains('ws-parity')||!select||
    !original.every(id=>[...select.options].some(o=>o.value===id))||
    !['navlinks','language-select','projects','experience','private-details'].every(id=>document.getElementById(id)))return;
 for(const theme of eligible){
  if([...select.options].some(o=>o.value===theme.id))continue;
  const option=document.createElement('option');
  option.value=theme.id;option.textContent=theme.label;
  select.add(option);
 }
 const expected=body.dataset.approvedTheme;
 if(allowed.has(expected)&&select.value!==expected){
  select.value=expected;
  select.dispatchEvent(new Event('change',{bubbles:true}));
 }
 const validate=()=>['navlinks','language-select','theme-select','projects',
  'experience','private-details','ws-visitor-quick-panel','ws-visitor-quick-open']
  .every(id=>!!document.getElementById(id));
 window.WebStudioNativeWorlds=Object.freeze({
  version:'1.0.0',themes:Object.freeze(eligible),ids:Object.freeze(eligible.map(t=>t.id)),
  shellIntact:validate,active:()=>body.dataset.theme
 });
})();
