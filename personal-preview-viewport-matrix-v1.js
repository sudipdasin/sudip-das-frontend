/* Owner-triggered native Preview responsive coverage, session-memory only.
 * Records real current CSS viewport widths and re-runs the existing browser
 * DOM inspector; NEVER simulates screenshots or writes hosted state.
 */
(()=>{'use strict';
 const body=document.body;
 if(location.hostname!=='sudip-das-frontend.pages.dev'||
  window.PORTFOLIO_PREVIEW_MODE!==true||
  body?.dataset.wsPreviewOnly!=='true'||!body.dataset.wsPreviewAvailableTheme)return;
 const details=document.querySelector('details.ws-preview-diagnostics');
 const acceptance=window.WebStudioPreviewRuntimeAcceptance;
 const picker=document.getElementById('theme-select');
 if(!details||typeof acceptance?.run!=='function'||!picker)return;
 const stageTheme=body.dataset.wsPreviewAvailableTheme;
 const stageRevision=body.dataset.wsReleaseRevision||'unknown';
 const label=(kind,text)=>{const n=document.createElement(kind);n.textContent=text;return n};
 const root=document.createElement('section');root.id='ws-preview-viewport-matrix';
 root.setAttribute('aria-label','Real viewport DOM quality matrix');
 const head=label('h3','Responsive DOM verification');
 const note=label('p','Resize the actual browser to mobile (up to 640px), tablet (641–1023px), and desktop (1024px or wider), then record each width. This does not capture screenshots or certify visual similarity.');
 const record=document.createElement('button');record.type='button';
 record.id='ws-preview-viewport-record';record.textContent='Check and record this viewport';
 const exportButton=document.createElement('button');exportButton.type='button';
 exportButton.id='ws-preview-viewport-export';
 exportButton.textContent='Export responsive QA matrix (JSON)';
 exportButton.disabled=true;
 const resetButton=document.createElement('button');resetButton.type='button';
 resetButton.id='ws-preview-viewport-clear';resetButton.textContent='Clear recorded widths';
 resetButton.disabled=true;
 const status=label('output','No widths recorded. Choose the staged theme, then resize the actual window.');
 status.id='ws-preview-viewport-status';
 status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const table=document.createElement('ol');table.id='ws-preview-viewport-rows';
 table.setAttribute('aria-label','Desktop, tablet and mobile checks');
 root.append(head,note,record,exportButton,resetButton,status,table);
 details.append(root);
 const categories=['mobile','tablet','desktop'];
 const widthClass=width=>width<=640?'mobile':width<1024?'tablet':'desktop';
 let records=new Map();
 function render(){
  table.replaceChildren(...categories.map(name=>{
   const item=records.get(name),li=document.createElement('li');
   li.textContent=name+' · '+(item?
    item.viewportCssPx+' CSS px · '+item.passes+' pass · '+
    item.failures+' fail · '+item.warnings+' warn':
    'not checked at a real viewport width');
   li.dataset.state=item?(item.failures?'error':'verified'):'pending';
   return li;
  }));
  const ok=categories.filter(name=>records.get(name)?.failures===0).length;
  status.textContent=ok+'/3 viewport categories have passed the read-only DOM checks. '+
   'Source-only coverage; independent desktop/mobile screenshots and owner interactions are still required.';
  exportButton.disabled=records.size===0;
  resetButton.disabled=records.size===0;
 }
 function clear(){
  records=new Map();render();
 }
 function receipt(){
  const rows=categories.map(name=>records.get(name)).filter(Boolean);
  return Object.freeze({
   schema:'webstudio-preview-responsive-dom-matrix/1',
   theme:stageTheme,revision:stageRevision,
   categories:Object.freeze(rows),
   covered:rows.length,
   passed:categories.every(name=>records.get(name)?.failures===0),
   privacy:'session-memory-only',
   sourceOnly:true,screenshotCertified:false,
   ownerInteractionCertified:false,livePublished:false
  });
 }
 record.addEventListener('click',()=>{
  if(body.dataset.wsPreviewAvailableTheme!==stageTheme||
   (body.dataset.wsReleaseRevision||'unknown')!==stageRevision||
   picker.value!==stageTheme||body.dataset.theme!==stageTheme){
   clear();status.textContent='Staged theme changed or is not selected. Reload Preview and choose the current staged theme.';
   return;
  }
  const width=Math.round(document.documentElement?.clientWidth||0);
  if(!Number.isFinite(width)||width<220||width>15000){
   status.textContent='Real CSS viewport width unavailable; no check recorded.';
   return;
  }
  const result=acceptance.run();
  if(!result||!Number.isSafeInteger(result.failures)||
   !Number.isSafeInteger(result.passes)||!Number.isSafeInteger(result.warnings)){
   status.textContent='Browser readiness result is invalid; no check recorded.';
   return;
  }
  const bucket=widthClass(width);
  records.set(bucket,Object.freeze({
   bucket,viewportCssPx:width,
   passes:result.passes,failures:result.failures,warnings:result.warnings,
   checkedAt:new Date().toISOString()
  }));
  render();
 });
 resetButton.addEventListener('click',()=>{
  clear();status.textContent='Responsive QA matrix cleared locally. No hosted change was made.';
 });
 exportButton.addEventListener('click',()=>{
  if(!records.size)return;
  const blob=new Blob([JSON.stringify(receipt(),null,2)+'\n'],
   {type:'application/json'});
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download='webstudio-responsive-dom-qa.json';
  link.rel='noopener';document.body.append(link);
  try{link.click()}finally{
   link.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
 });
 picker.addEventListener('change',clear);
 const observer=typeof MutationObserver==='function'?
  new MutationObserver(changes=>{
   if(changes.some(x=>[
    'data-theme','data-ws-preview-available-theme','data-ws-release-revision'
   ].includes(x.attributeName)))clear();
  }):null;
 observer?.observe(body,{attributes:true,attributeFilter:[
  'data-theme','data-ws-preview-available-theme','data-ws-release-revision'
 ]});
 window.addEventListener('pagehide',()=>observer?.disconnect(),{once:true});
 render();
 window.WebStudioPreviewResponsiveDOM=Object.freeze({
  run:()=>record.click(),getReceipt:receipt,clear
 });
})();
