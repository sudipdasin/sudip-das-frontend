/* Preview-only, owner-triggered browser readiness audit.
 * Reads the existing DOM and first-party plugin status without changing theme,
 * form contents, storage, Cloudflare D1, or LIVE publication. This is NOT
 * screenshot/pixel approval or a claim about every interaction.
 */
(()=>{'use strict';
 const body=document.body;
 if(location.hostname!=='sudip-das-frontend.pages.dev'||
    window.PORTFOLIO_PREVIEW_MODE!==true||
    body?.dataset.wsPreviewOnly!=='true'||
    !body.dataset.wsPreviewAvailableTheme)return;
 const details=document.querySelector('details.ws-preview-diagnostics');
 const health=document.getElementById('ws-preview-health-report');
 if(!details||!health)return;
 const button=document.createElement('button');
 button.type='button';
 button.id='ws-preview-check-run';
 button.textContent='Run browser readiness checks';
 button.setAttribute('aria-controls','ws-preview-check-results');
 const report=document.createElement('output');
 report.id='ws-preview-check-results';
 report.setAttribute('role','status');
 report.setAttribute('aria-live','polite');
 report.style.display='block';
 report.style.whiteSpace='pre-wrap';
 report.textContent='Not run. Checks read the current page without saving or publishing.';
 const exportButton=document.createElement('button');
 exportButton.type='button';
 exportButton.id='ws-preview-check-export';
 exportButton.textContent='Export browser QA evidence (JSON)';
 exportButton.disabled=true;
 exportButton.setAttribute('aria-controls','ws-preview-check-results');
 details.append(button,exportButton,report);
 let lastResult=null,epoch=0;
 const reset=()=>{
  epoch++;
  lastResult=null;
  exportButton.disabled=true;
  report.dataset.state='informational';
  report.textContent='Theme or visual settings changed. Run browser checks again; the prior receipt has expired.';
 };
 const panelIds=['navlinks','language-select','theme-select','projects','experience','private-details'];
 const moduleIds=['theme','hero','atmosphere','quick-menu','portfolio'];
 function run(){
  const records=[];
  const add=(name,ok,reason,severity='fail')=>records.push({
   name,state:ok?'PASS':severity==='warning'?'WARN':'FAIL',
   detail:ok?'':reason
  });
  const selected=body.dataset.wsPreviewAvailableTheme;
  const pick=document.getElementById('theme-select');
  const staged=body.dataset.theme===selected&&pick?.value===selected;
  add('Owner-staged theme identity',Boolean(staged),
   'Choose the staged theme using the selector or its verified direct link.');
  const missing=panelIds.filter(id=>!document.getElementById(id));
  add('Six original portfolio panels',missing.length===0,
   'Missing: '+missing.join(', '));
  const choices=pick?.options?[...pick.options].map(o=>o.value):[];
  add('Seven original themes retained',
   ['orbit','editorial','terminal','aurora-peak','neon-studio','design-2','bento']
    .every(x=>choices.includes(x)),'Original theme choices are missing.');
  add('Only one staged WebStudio theme available',
   choices.filter(x=>['cosmic-aurora','noir-atelier','prism-tide','kinetic-pop',
    'emerald-sanctuary','holo-future','aether-canvas','enchanted-forest',
    'chrono-bloom','velvet-singularity'].includes(x)).length===1&&
    choices.includes(selected),'Staged native theme authorization differs from selector.');
  const plugins=window.WebStudioSitePlugins331?.getStatus?.();
  for(const id of moduleIds)add('Plugin mounted: '+id,plugins?.modules?.[id]==='mounted',
   'Actual first-party host did not report a mounted module (not just a declared ID).');
  add('First-party plugin host error log',Boolean(plugins)&&!plugins.errors?.length,
   'Plugin host has errors or is not initialized.');
  const projects=document.querySelectorAll('article.project');
  add('Original project content',projects.length>0,
   'No original project cards were found.');
  add('Portfolio explorer controls',
   Boolean(document.getElementById('ws-tour-start')&&
    document.getElementById('ws-shortlist-clear')),
   'Original tour or shortlist controls have not been created.');
  // Visitor-facing accessibility and conversion pathways must remain useful
  // after styling changes. This is a read-only DOM contract, not a click test.
  const navAnchors=[...document.querySelectorAll('.navlinks a[href^="#"]')];
  const invalidAnchors=navAnchors.filter(a=>{
   const href=a.getAttribute?.('href')||'';
   return !/^#[a-z][a-z0-9-]*$/.test(href)||
    !document.getElementById(href.slice(1));
  });
  add('Original section navigation reaches real content',
   navAnchors.length>=4&&invalidAnchors.length===0,
   'A visible section link has no matching target, or main navigation was removed.');
  const contact=document.getElementById('contact');
  const email=document.querySelector('a[href^="mailto:"]');
  const emailHref=email?.getAttribute?.('href')||'';
  add('Hiring and client email contact remains reachable',
   Boolean(contact&&/^mailto:[^@\s?]+@[^@\s?]+\.[^@\s?]+(?:\?.*)?$/.test(emailHref)),
   'The public contact section or functional email enquiry link is missing.');
  const portrait=document.querySelector('.core img');
  const alt=portrait?.getAttribute?.('alt')||'';
  add('Professional portrait includes descriptive alternative text',
   Boolean(portrait&&alt.trim().length>=12),
   'The original hero portrait or its accessible description is missing.');
  if(portrait&&portrait.complete===true)
   add('Portrait image decoded or available',
    Number(portrait.naturalWidth)>0,
    'The loaded portrait reports zero natural width.');
  else add('Portrait still loading',false,
   'The browser has not yet confirmed the original portrait image.', 'warning');

  if(staged){
   const world=document.getElementById('ws-native-preview-world');
   const artUrl=world?.style?.backgroundImage||'';
   // Require a ROOT-RELATIVE path only: an HTTPS adversarial URL can
   // contain the same /webstudio/... substring and must never count as
   // the genuine first-party visual world.
   const worldMatch=typeof artUrl==='string'?
    /^url\(["']?(\/webstudio\/native-preview-worlds\/([a-z][a-z0-9-]+)\/([a-z][a-z0-9-]+)\.svg)["']?\)$/.exec(artUrl):null;
   const runtimeWorld=window.WebStudioNativePreviewWorld;
   const firstParty=Boolean(worldMatch&&worldMatch[2]===selected&&
    runtimeWorld?.theme===selected&&runtimeWorld?.world===body.dataset.wsPreviewWorld);
   add('Reviewed first-party SVG world loaded',
    body.dataset.wsPreviewWorldStatus==='applied'&&Boolean(world)&&firstParty&&
    runtimeWorld?.active?.()===true,
    'Original SVG did not load or the applied world does not come from its vetted theme asset path.');
   const configured=body.dataset.wsPreviewShader;
   const state=body.dataset.wsPreviewShaderStatus;
   if(configured==='none')add('Shader intentionally disabled',state==='not-selected',
     'Shader status disagrees with the selected none preset.');
   else {
    const canvas=document.getElementById('ws-native-preview-shader');
    const bounds=canvas?.getBoundingClientRect?.();
    const visible=canvas?.isConnected===true&&
     canvas.width>0&&canvas.height>0&&
     bounds?.width>2&&bounds?.height>2;
    const backend=body.dataset.wsPreviewShaderBackend;
    const declared=window.WebStudioNativePreviewEffects;
    add('Selected shader canvas drawn and visible',
     ['rendered','rendered-fallback'].includes(state)&&
     (backend==='webgl2'||backend==='canvas2d-static')&&
     visible&&declared?.shaderId===configured&&declared.active?.()===true,
     'Shader is not a visible drawn first-party canvas, or runtime backend disagrees with its status.');
    if(state==='rendered-fallback')add('WebGL2 acceleration',false,
     'Verified Canvas2D static fallback is being used.', 'warning');
   }
  }else add('World/shader inspection skipped',false,
   'Select the staged theme before checking its visual layers.','warning');

  // Milestone: validate the actual browser-applied custom design instead of
  // treating a parsed D1 bundle or static source marker as a visual success.
  // This is entirely read-only and has no effect on theme selection.
  const embedded=document.getElementById('ws-personal-design-spec');
  if(embedded){
   let declared=null;
   try{declared=JSON.parse(embedded.textContent||'null')}catch{}
   const runtime=window.WebStudioPersonalDesignV1?.getStatus?.();
   const correct=Boolean(declared&&runtime&&
    embedded.dataset.designTheme===selected&&
    declared.schema==='webstudio-personal-design/1'&&
    declared.id===runtime.designId&&declared.version===runtime.version&&
    declared.runtimeSha256===runtime.runtimeSha256&&
    declared.layout===runtime.layout&&declared.font===runtime.font&&
    declared.radius===runtime.radius&&
    declared.motion===runtime.motion&&
    JSON.stringify(declared.colors)===JSON.stringify(runtime.colors));
   add('Exact approved design snapshot bound to browser',correct,
    'The canonical palette, layout, font, radius, motion or adapter SHA differs from the approved embedded design.');
   if(staged&&correct){
    add('Selected design adapter active',runtime.active===true&&
     body.dataset.wsPersonalDesignActive==='true'&&
     body.dataset.wsPersonalDesignId===declared.id&&
     body.dataset.wsPersonalDesignLayout===declared.layout,
     'The selected edited theme is not actually active on this website.');
    if(typeof window.getComputedStyle==='function'){
     const style=window.getComputedStyle(body);
     const bg=style?.getPropertyValue?.('--ws-design-bg')?.trim().toLowerCase();
     const radius=style?.getPropertyValue?.('--ws-design-radius')?.trim();
     add('Applied palette and radius CSS variables',
      bg===declared.colors.background.toLowerCase()&&radius===declared.radius+'px',
      'The browser-computed palette or corner radius differs from the release snapshot.');
    }else add('Computed CSS inspection unavailable',false,
     'A browser that exposes getComputedStyle is needed for live CSS verification.','warning');
   }else if(!staged)add('Design application inspection skipped',false,
    'Select the owner-staged theme before verifying its computed appearance.','warning');
  }else add('Custom design not requested',true,
   'This release uses its original first-party theme design.');
  // Milestone: distinguish a functional effect from a mere selector attribute.
  if(staged&&body.dataset.wsPreviewEffect!=='none'&&
     typeof window.getComputedStyle==='function'){
   const target=body.dataset.wsPreviewEffect==='glow'?
    document.querySelector('.hero-art'):document.querySelector('.hero');
   const style=target&&window.getComputedStyle(target);
   const applied=body.dataset.wsPreviewEffect==='glow'?
    style?.filter&&style.filter!=='none':
    style?.backgroundImage?.includes('gradient');
   add('Rendered visual effect style',Boolean(applied),
    'The CSS effect selected in the release was not applied to the rendered hero.',
    target?'fail':'warning');
  }
  const root=document.documentElement;
  add('No horizontal document overflow',
   Boolean(root)&&root.scrollWidth<=root.clientWidth+4,
   'Document exceeds the viewport horizontally.');
  const hero=document.querySelector('.hero');
  const rect=hero?.getBoundingClientRect?.();
  add('Hero has measurable visible bounds',Boolean(rect&&rect.width>5&&rect.height>5),
   'Hero layout is missing, collapsed, or hidden.');
  const failures=records.filter(x=>x.state==='FAIL').length;
  const warnings=records.filter(x=>x.state==='WARN').length;
  const passes=records.length-failures-warnings;
  report.textContent='Browser DOM readiness: '+passes+' pass · '+failures+
   ' fail · '+warnings+' warning\n'+records.map(x=>
   x.state+' — '+x.name+(x.detail?' · '+x.detail:'')).join('\n')+
   '\nIndependent desktop/mobile screenshots and interactive owner approval are still required.';
  report.dataset.state=failures?'error':warnings?'warning':'informational';
  const result=Object.freeze({passes,failures,warnings,records});
  lastResult=Object.freeze({
   schema:'webstudio-preview-local-browser-qa/1',
   checkedAt:new Date().toISOString(),
   previewOnly:true,stageTheme:selected,
   viewportCssPx:Math.max(0,Math.round(document.documentElement?.clientWidth||0)),
   passes,failures,warnings,
   checks:records.map(x=>Object.freeze({name:x.name,state:x.state,detail:x.detail})),
   browserScreenshotCertified:false,
   ownerInteractionCertified:false,
   livePublished:false
  });
  exportButton.disabled=false;
  return result;
 }
 button.addEventListener('click',async()=>{
  button.disabled=true;
  try{
   await window.WebStudioSitePlugins331?.ready;
   run();
  }catch{
   report.dataset.state='error';
   report.textContent='Browser readiness check could not complete; reload preview and try again.';
  }finally{button.disabled=false}
 });
 exportButton.addEventListener('click',()=>{
  if(!lastResult||exportButton.disabled)return;
  const blob=new Blob([JSON.stringify(lastResult,null,2)+'\n'],
   {type:'application/json'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.download='webstudio-preview-browser-qa.json';
  a.href=url;a.rel='noopener';
  document.body.append(a);
  try{a.click()}finally{
   a.remove();
   setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
 });
 const picker=document.getElementById('theme-select');
 picker?.addEventListener('change',reset);
 const observer=typeof MutationObserver==='function'?
  new MutationObserver(m=>{if(m.some(x=>[
   'data-theme','data-ws-preview-shader-status',
   'data-ws-preview-world-status','data-ws-preview-active'
  ].includes(x.attributeName)))reset()}):null;
 observer?.observe(body,{attributes:true,attributeFilter:[
  'data-theme','data-ws-preview-world-status',
  'data-ws-preview-shader-status','data-ws-preview-active'
 ]});
 window.addEventListener('pagehide',()=>observer?.disconnect(),{once:true});
 window.WebStudioPreviewRuntimeAcceptance=Object.freeze({
  run,getLastReceipt:()=>lastResult
 });
})();
