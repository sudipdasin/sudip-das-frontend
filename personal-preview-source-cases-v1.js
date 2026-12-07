/* Owner-staged Preview only: public README evidence, no production mutation.
 * Human-curated source summaries, not fabricated benchmark/outcome claims.
 */
import {CASE_STUDIES,CASE_SOURCE_DATE,CASE_COMMIT_PIN_DATE,immutableReadmeUrl,buildCaseComparison,buildCaseShareText,
 caseAudienceLens,buildCaseMarkdownDossier,buildCaseComparisonCsv,buildCaseVerificationMarkdown}
 from './shared/public-case-study-evidence.mjs';
const body=document.body;
if(location.hostname==='sudip-das-frontend.pages.dev'&&
 window.PORTFOLIO_PREVIEW_MODE===true&&
 body?.dataset.wsPreviewOnly==='true'&&body.dataset.wsPreviewAvailableTheme){
 const section=document.getElementById('projects');
 const grid=section?.querySelector('.project-grid');
 if(section&&grid&&!document.getElementById('ws-preview-case-centre')){
  const create=(tag,cls,content)=>{
   const n=document.createElement(tag);
   if(cls)n.className=cls;
   if(content!==undefined)n.textContent=content;
   return n;
  };
  const panel=create('section','ws-source-case-centre');
  panel.id='ws-preview-case-centre';
  panel.setAttribute('aria-labelledby','ws-source-cases-heading');
  const heading=create('div','ws-source-case-head');
  const eyebrow=create('p','ws-source-case-kicker','PROJECT EVIDENCE / 04');
  const title=create('h3','', 'The work behind the headlines');
  title.id='ws-source-cases-heading';
  const subtitle=create('p','',
   'Explore technical decisions and real limitations, traced to publicly readable project documentation. Choose a reading path or compare up to three.');
  heading.append(eyebrow,title,subtitle);
  const sourceNote=create('p','ws-source-case-source-note',
   'Public README snapshots reviewed '+CASE_SOURCE_DATE+
   ' · Not a live feature scan, verified performance benchmark or production-readiness certificate.');

  // Optional read-only search; queries never leave this page or persist.
  const explorer=create('div','ws-case-explorer');
  const searchLabel=create('label','ws-case-search-label','Search public project evidence');
  const search=create('input','ws-case-search');
  search.id='ws-source-case-search';search.type='search';search.maxLength=80;
  search.placeholder='Project, technology or documented limitation';
  search.setAttribute('autocomplete','off');
  search.setAttribute('aria-describedby','ws-source-case-search-status');
  searchLabel.append(search);
  const clearSearch=create('button','ws-case-search-reset','Reset search');
  clearSearch.id='ws-source-case-search-reset';clearSearch.type='button';
  clearSearch.disabled=true;
  const searchStatus=create('output','ws-case-search-status');
  searchStatus.id='ws-source-case-search-status';
  searchStatus.setAttribute('role','status');searchStatus.setAttribute('aria-live','polite');
  const noMatch=create('p','ws-case-search-empty',
   'No reviewed public projects match. Try a technology, project name or documented limitation.');
  noMatch.id='ws-source-case-no-match';
  noMatch.hidden=true;
  explorer.append(searchLabel,clearSearch,searchStatus,noMatch);
  const renderedCases=new Map();
  const paths=create('div','ws-source-case-paths');
  paths.setAttribute('role','group');
  paths.setAttribute('aria-label','Review from the perspective of');
  const roleOptions=[
   ['hiring','Hiring team','Focus on technical scope, engineering trade-offs and test boundaries.'],
   ['client','Client','Inspect product intent, supported workflows and current delivery limits.'],
   ['contributor','Contributor','Check implementation approach, source links and what remains experimental.']
  ];
  const roleButtons=new Map();
  const lensRenderers=new Map();
  let role='hiring';
  const roleIntro=create('p','ws-source-case-path-intro',roleOptions[0][2]);
  roleIntro.setAttribute('role','status');
  roleIntro.setAttribute('aria-live','polite');
  const selected=new Set();
  const checks=new Map();
  const results=create('div','ws-source-case-grid');
  const compareTools=create('div','ws-source-case-compare-tools');
  const compareStatus=create('output','ws-source-case-status');
  compareStatus.id='ws-source-case-status';
  compareStatus.setAttribute('role','status');
  compareStatus.setAttribute('aria-live','polite');
  const compare=create('button','','Compare selected');
  compare.id='ws-source-case-compare';compare.type='button';
  const copy=create('button','','Copy source briefing');
  copy.id='ws-source-case-copy';copy.type='button';
  const download=create('button','','Export source comparison (JSON)');
  download.id='ws-source-case-export';download.type='button';
  const csv=create('button','','Export evidence matrix (CSV)');
  csv.id='ws-source-case-csv';csv.type='button';
  const markdown=create('button','','Download evidence dossier (.md)');
  markdown.id='ws-source-case-markdown';markdown.type='button';
  const reviewPlan=create('button','','Download independent verification checklist');
  reviewPlan.id='ws-source-case-verification-plan';reviewPlan.type='button';
  const clear=create('button','','Clear selection');
  clear.id='ws-source-case-clear';clear.type='button';
  const print=create('button','','Print / Save evidence as PDF');
  print.id='ws-source-case-print';print.type='button';
  compareTools.append(compare,copy,download,csv,markdown,reviewPlan,print,clear);
  const comparison=create('section','ws-source-case-comparison');
  comparison.id='ws-source-case-comparison';
  comparison.setAttribute('aria-label','Side by side project evidence');
  comparison.hidden=true;
  const comparisonTitle=create('h4','','Source-backed side-by-side comparison');
  comparisonTitle.tabIndex=-1;
  const comparisonItems=create('div','ws-source-case-comparison-grid');
  comparison.append(comparisonTitle,comparisonItems);
  let verifiedView=false,copyEpoch=0;
  // Any source selection / reader lens / search edit renders a previous
  // async clipboard response stale, including a late permission rejection.
  function update(){
   copyEpoch++;
   const old=document.getElementById('ws-source-case-copy-fallback');
   if(old){old.value='';old.hidden=true;}
   const size=selected.size;
   for(const [id,input]of checks){
    input.checked=selected.has(id);
    input.disabled=!input.checked&&size>=3;
   }
   compare.disabled=size<2;
   copy.disabled=size===0;
   download.disabled=size===0;
   csv.disabled=size===0;
   markdown.disabled=size===0;
   reviewPlan.disabled=size===0;
   clear.disabled=size===0;
   compareStatus.textContent=size+
    ' of 3 selected. '+(size<2?'Choose at least two to compare side by side.':
    'Compare sources, constraints and technical approach.');
  }
  for(const [id,label,summary]of roleOptions){
   const button=create('button','ws-source-case-role',label);
   button.type='button';button.dataset.audience=id;
   button.setAttribute('aria-pressed',String(id===role));
   button.addEventListener('click',()=>{
    role=id;roleIntro.textContent=summary;
    for(const render of lensRenderers.values())render(id);
    for(const [which,b]of roleButtons)b.setAttribute('aria-pressed',String(which===id));
    comparison.hidden=true;comparisonItems.replaceChildren();
    compareStatus.textContent='Viewing the '+label.toLowerCase()+
     ' path. All project facts still come from the same public sources.';
    update();
   });
   paths.append(button);roleButtons.set(id,button);
  }
  const projectCards=[...grid.querySelectorAll('article.project')];
  const publicByRepo=new Map();
  for(const card of projectCards){
   const link=card.querySelector('.project-link[href]');
   const raw=link?.getAttribute('href');
   if(raw)publicByRepo.set(raw.replace(/\/$/,''),card);
  }
  for(const source of CASE_STUDIES){
   // Source evidence is only linked to a card actually present on the
   // published public portfolio. Never invent new public project entries.
   const original=publicByRepo.get(source.source);
   if(!original)continue;
   const article=create('article','ws-source-case-card');
   article.id='ws-source-evidence-'+source.id;
   const eyebrow=create('div','ws-source-case-card-head');
   eyebrow.append(create('span','ws-source-case-category',source.category),
    create('span','ws-source-case-phase',source.phase));
   const h=create('h4','',source.name);
   const stack=create('p','ws-source-case-stack',source.stack);
   const facts=create('dl','ws-source-case-facts');
   facts.setAttribute('aria-label','README evidence for the selected review purpose');
   const renderLens=audience=>{
    const view=caseAudienceLens(source.id,audience);
    facts.replaceChildren(...view.rows.map(({label,value})=>{
     const pair=create('div','ws-source-case-fact');
     pair.append(create('dt','',label),create('dd','',value));
     return pair;
    }));
    article.dataset.audience=audience;
   };
   lensRenderers.set(source.id,renderLens);
   renderLens(role);
   const links=create('div','ws-source-case-links');
   for(const [label,href]of [
    ['Repository',source.source],['Read source README',source.readme],
    ['Reviewed README · immutable',immutableReadmeUrl(source)],
    ...(source.release?[['Documented release',source.release]]:[])
   ]){
    const a=create('a','',label);a.href=href;
    a.target='_blank';a.rel='noopener noreferrer';links.append(a);
   }
   const discuss=create('button','ws-source-case-discuss','Discuss this public project');
   discuss.type='button';
   discuss.setAttribute('aria-label','Prepare an inquiry about '+source.name);
   discuss.addEventListener('click',()=>{
    const editor=document.getElementById('ws-preview-opportunity-brief');
    const picker=document.getElementById('ws-opportunity-project');
    const options=picker?.options?[...picker.options]:[];
    const option=options.find(x=>x.dataset?.publicRepo===source.source);
    if(!editor||!option){
     compareStatus.textContent='The staged inquiry composer is unavailable. Use the public contact link instead.';
     return;
    }
    // Match the explicit reader path to the local inquiry's purpose.
    const purpose=document.getElementById('ws-opportunity-kind');
    const target=role==='contributor'?'opensource':role;
    if(purpose&&[...(purpose.options||[])].some(x=>x.value===target)){
     purpose.value=target;
     purpose.dispatchEvent(new Event('change',{bubbles:true}));
    }
    picker.value=option.value;
    picker.dispatchEvent(new Event('change',{bubbles:true}));
    editor.open=true;
    editor.scrollIntoView?.({block:'start',behavior:'auto'});
    picker.focus?.();
    compareStatus.textContent='Opened the local inquiry composer for '+source.name+
     '. No email has been sent.';
   });
   const provenance=create('p','ws-source-case-provenance',
    'README snapshot · Git blob '+source.readmeBlob.slice(0,12)+
    ' · '+CASE_SOURCE_DATE+' · pinned commit '+source.readmeCommit.slice(0,12)+
    ' ('+CASE_COMMIT_PIN_DATE+' readback) · '+source.license);
   const checkboxLabel=create('label','ws-source-case-select');
   const input=create('input');input.type='checkbox';
   input.setAttribute('aria-label','Compare '+source.name);
   const span=create('span','','Include in side-by-side comparison');
   checkboxLabel.append(input,span);
   input.addEventListener('change',()=>{
    if(input.checked&&selected.size<3)selected.add(source.id);
    else if(!input.checked)selected.delete(source.id);
    input.checked=selected.has(source.id);
    comparison.hidden=true;comparisonItems.replaceChildren();
    update();
   });
   checks.set(source.id,input);
   renderedCases.set(source.id,{article,source});
   article.append(eyebrow,h,stack,facts,links,discuss,provenance,checkboxLabel);
   results.append(article);
   // One contextual jump from the original card into sourced proof.
   const jump=create('a','ws-source-case-jump','Inspect source evidence');
   jump.href='#'+article.id;
   jump.setAttribute('aria-label','Inspect public README evidence for '+source.name);
   original.append(jump);
   verifiedView=true;
  }
  function applySearch(){
   const terms=search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
   let shown=0,wasSelected=false;
   for(const [id,{article,source}]of renderedCases){
    const publicFacts=[source.name,source.category,source.stack,source.phase,
     source.challenge,source.approach,source.evidence,source.limitation].join(' ').toLowerCase();
    const match=terms.every(term=>publicFacts.includes(term));
    article.hidden=!match;
    if(match)shown++;
    else if(selected.delete(id))wasSelected=true;
   }
   clearSearch.disabled=!search.value;
   noMatch.hidden=shown!==0;
   searchStatus.textContent=shown+' of '+renderedCases.size+
    ' public project evidence cards visible. Filter stays in this browser.';
   // Never keep hidden projects in a comparison or exported file.
   if(wasSelected||!comparison.hidden){
    comparison.hidden=true;comparisonItems.replaceChildren();
    const fallback=document.getElementById('ws-source-case-copy-fallback');
    if(fallback){fallback.value='';fallback.hidden=true;}
   }
   update();
  }
  search.addEventListener('input',applySearch);
  clearSearch.addEventListener('click',()=>{
   search.value='';applySearch();search.focus?.();
  });
  const currentIds=()=>CASE_STUDIES.filter(x=>selected.has(x.id)).map(x=>x.id);
  function showComparison(){
   copyEpoch++;
   const ids=currentIds();
   if(ids.length<2)return;
   const data=buildCaseComparison(ids,role);
   comparisonItems.replaceChildren(...data.projects.map(x=>{
    const article=create('article','ws-source-case-comparison-card');
    article.append(create('h5','',x.name));
    for(const [key,value]of Object.entries({
     Area:x.area,Stage:x.phase,'Technology':x.stack,
     'Approach':x.approach,'Source evidence':x.evidence,
     'Limitations':x.limitations,
     'Immutable reviewed README':x.immutableReadme
    })){
     const p=create('p');
     p.append(create('strong','',key+': '),create('span','',value));
     article.append(p);
    }
    return article;
   }));
   comparison.hidden=false;
   comparisonTitle.focus?.();
   compareStatus.textContent='Compared '+ids.length+
    ' projects using reviewed README snapshots. No independent runtime verification implied.';
  }
  compare.addEventListener('click',showComparison);
  print.addEventListener('click',()=>{
   if(!verifiedView)return;
   // Browser print UI lets the visitor explicitly choose print or Save to PDF.
   // No document is generated or uploaded by the site itself.
   if(typeof window.print==='function')window.print();
   else compareStatus.textContent='Print is unavailable in this browser. Use the source briefing export instead.';
  });
  copy.addEventListener('click',async()=>{
   if(!selected.size)return;
   const text=buildCaseShareText(currentIds(),role),epoch=copyEpoch;
   try{
    if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');
    await navigator.clipboard.writeText(text);
    if(epoch!==copyEpoch)return;
    compareStatus.textContent='Copied public-source briefing. No tracking or submission.';
   }catch{
    if(epoch!==copyEpoch)return;
    const fallback=document.getElementById('ws-source-case-copy-fallback');
    fallback.value=text;fallback.hidden=false;
    fallback.focus();fallback.select();
    compareStatus.textContent='Clipboard unavailable. The local briefing is selected below for manual copy.';
   }
  });
  markdown.addEventListener('click',()=>{
   if(!selected.size)return;
   // Portable, provenance-labeled Markdown produced strictly on demand.
   const text=buildCaseMarkdownDossier(currentIds(),role);
   const blob=new Blob([text],{type:'text/markdown;charset=utf-8'});
   const url=URL.createObjectURL(blob);
   const a=create('a');a.href=url;a.download='public-project-evidence-'+role+'.md';
   a.rel='noopener';document.body.append(a);
   try{a.click()}finally{
    a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
   }
   compareStatus.textContent='Downloaded a local source-only '+role+
    ' dossier. No data was uploaded or submitted.';
  });
  reviewPlan.addEventListener('click',()=>{
   if(!selected.size)return;
   const text=buildCaseVerificationMarkdown(currentIds(),role);
   const blob=new Blob([text],{type:'text/markdown;charset=utf-8'});
   const url=URL.createObjectURL(blob);
   const a=create('a');a.href=url;
   a.download='public-project-verification-checklist-'+role+'.md';
   a.rel='noopener';document.body.append(a);
   try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);}
   compareStatus.textContent='Downloaded an independent review checklist. All tasks remain NOT PERFORMED; no site testing or submission occurred.';
  });
  csv.addEventListener('click',()=>{
   if(!selected.size)return;
   const text=buildCaseComparisonCsv(currentIds(),role);
   const blob=new Blob([text],{type:'text/csv;charset=utf-8'});
   const url=URL.createObjectURL(blob);
   const a=create('a');a.href=url;
   a.download='public-project-source-comparison-'+role+'.csv';
   a.rel='noopener';document.body.append(a);
   try{a.click()}finally{
    a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
   }
   compareStatus.textContent='Downloaded a local '+role+
    ' CSV source matrix, not a performance or release certificate.';
  });
  download.addEventListener('click',()=>{
   if(!selected.size)return;
   const data=buildCaseComparison(currentIds(),role);
   const blob=new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'});
   const url=URL.createObjectURL(blob);
   const a=create('a');a.href=url;a.download='public-project-source-comparison.json';
   a.rel='noopener';document.body.append(a);
   try{a.click()}finally{
    a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
   }
  });
  clear.addEventListener('click',()=>{
   selected.clear();comparison.hidden=true;comparisonItems.replaceChildren();
   const copyFallback=document.getElementById('ws-source-case-copy-fallback');
   copyFallback.hidden=true;copyFallback.value='';
   update();
  });
  const fallback=create('textarea','ws-source-case-copy-fallback');
  fallback.id='ws-source-case-copy-fallback';
  fallback.readOnly=true;fallback.rows=6;fallback.hidden=true;
  fallback.setAttribute('aria-label','Manually copy public-source project briefing');
  const footer=create('p','ws-source-case-footer',
   'Source summaries are editorial descriptions of public README content; versions and capabilities may have changed since review. Check each linked repository before making technical or commercial decisions.');
  panel.append(heading,sourceNote,explorer,paths,roleIntro,results,compareTools,compareStatus,
   comparison,fallback,footer);
  const note=section.querySelector('.project-note');
  if(verifiedView){
   if(note)note.after(panel);
   else grid.after(panel);
   applySearch();
  }
 }
}
