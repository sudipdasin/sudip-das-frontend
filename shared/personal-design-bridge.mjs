/* One canonical renderer adapter for preview and LIVE, using the identical
 * validated, data-only design snapshot. Never inserts arbitrary HTML/JS/CSS. */
import {validatePersonalDesign} from './personal-release-contract.mjs';
export const PERSONAL_DESIGN_ASSETS=Object.freeze([
 '/personal-design-parity-v1.css',
 '/personal-design-parity-v1.js'
]);
export function renderPersonalDesignHead(raw,themeId){
 if(!raw)return '';
 const d=validatePersonalDesign(raw);
 if(!/^[a-z][a-z0-9-]{2,50}$/.test(themeId))
  throw Error('INVALID_RELEASE_THEME_ID');
 // Escaping '<' protects JSON script text from </script> or HTML injection.
 const json=JSON.stringify(d).replace(/</g,'\\u003c').replace(/>/g,'\\u003e');
 return '<script type="application/json" id="ws-personal-design-spec" '+
  'data-design-theme="'+themeId+'">'+json+'</script>'+
  '<link rel="stylesheet" href="/personal-design-parity-v1.css?v=1.0.0">'+
  '<script defer src="/personal-design-parity-v1.js?v=1.0.0"></script>';
}
