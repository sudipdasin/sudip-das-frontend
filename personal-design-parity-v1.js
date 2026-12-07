/* WebStudio cross-platform design adapter v1. Static, first-party, read-only.
 * Only the owner-approved selected theme consumes the embedded snapshot.
 * No remote CSS, HTML injection, eval, network, storage or publication. */
(()=>{'use strict';
 const meta=document.getElementById('ws-personal-design-spec');
 const body=document.body;
 if(!meta||!body?.classList?.contains('ws-parity'))return;
 const key=meta.dataset.designTheme;
 const accepted=(window.PORTFOLIO_PREVIEW_MODE===true&&
   body.dataset.wsPreviewAvailableTheme===key)||
  (window.PORTFOLIO_PREVIEW_MODE!==true&&
   body.dataset.wsLiveNativeApproved==='true'&&body.dataset.wsCatalogRelease===key);
 if(!accepted)return;
 let spec;
 try{
  spec=JSON.parse(meta.textContent||'null');
  const fields=['schema','id','title','description','version','font','layout','motion','radius','colors','runtimeSha256'];
  const colors=['background','surface','ink','muted','accent','accent2'];
  const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&
   Object.keys(x).sort().join('|')===keys.slice().sort().join('|');
  if(!exact(spec,fields)||spec.schema!=='webstudio-personal-design/1'||
   !/^[a-f0-9]{64}$/.test(spec.runtimeSha256||'')||
   !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(spec.id)||
   !['split','centered','editorial'].includes(spec.layout)||
   !['subtle','vivid','off'].includes(spec.motion)||
   !['system','humanist','geometric','serif','mono'].includes(spec.font)||
   !Number.isInteger(spec.radius)||spec.radius<4||spec.radius>36||
   !exact(spec.colors,colors)||colors.some(x=>!/^#[0-9a-fA-F]{6}$/.test(spec.colors[x])))
    throw Error('Invalid owner design snapshot');
 }catch{return}
 const fonts={system:'system-ui,sans-serif',humanist:'"Trebuchet MS",system-ui,sans-serif',
  geometric:'"Century Gothic",Arial,sans-serif',serif:'Georgia,serif',mono:'ui-monospace,Consolas,monospace'};
 const vars={
  '--ws-design-bg':spec.colors.background,
  '--ws-design-surface':spec.colors.surface,
  '--ws-design-ink':spec.colors.ink,
  '--ws-design-muted':spec.colors.muted,
  '--ws-design-accent':spec.colors.accent,
  '--ws-design-accent2':spec.colors.accent2,
  '--ws-design-radius':spec.radius+'px',
  '--ws-design-font':fonts[spec.font],
  '--ws-design-hero-cols':spec.layout==='centered'?'minmax(0,1fr)':
   spec.layout==='editorial'?'minmax(0,1.15fr) minmax(0,.85fr)':
    'minmax(0,1fr) minmax(0,1fr)'
 };
 function apply(){
  const allowed=body.dataset.theme===key;
  if(allowed){
   for(const [name,value] of Object.entries(vars))body.style.setProperty(name,value);
   body.dataset.wsPersonalDesignActive='true';
   body.dataset.wsPersonalDesignLayout=spec.layout;
   body.dataset.wsPersonalDesignMotion=spec.motion;
   body.dataset.wsPersonalDesignId=spec.id;
  }else{
   delete body.dataset.wsPersonalDesignActive;
   delete body.dataset.wsPersonalDesignLayout;
   delete body.dataset.wsPersonalDesignMotion;
   delete body.dataset.wsPersonalDesignId;
   for(const name of Object.keys(vars))body.style.removeProperty(name);
  }
 }
 apply();
 const observer=new MutationObserver(mutations=>{
  if(mutations.some(x=>x.attributeName==='data-theme'))apply();
 });
 observer.observe(body,{attributes:true,attributeFilter:['data-theme']});
 window.WebStudioPersonalDesignV1=Object.freeze({
  version:'1.0.0',
  getStatus:()=>Object.freeze({
   schema:spec.schema,themeId:key,designId:spec.id,version:spec.version,runtimeSha256:spec.runtimeSha256,
   layout:spec.layout,motion:spec.motion,font:spec.font,radius:spec.radius,
   colors:Object.freeze({...spec.colors}),
   active:body.dataset.wsPersonalDesignActive==='true',
   preview:window.PORTFOLIO_PREVIEW_MODE===true,
   source:'same-validated-release-bundle'
  })
 });
})();