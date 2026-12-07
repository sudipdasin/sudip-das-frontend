/* Preview-only, progressive opportunity brief. Uses current public project
 * cards and existing contact email; never submits, tracks, or saves input.
 */
import {
 validatePublicProject,validatePublicContact,buildPublicOpportunityBrief
} from './shared/visitor-opportunity-brief.mjs';
const body=document.body;
if(location.hostname==='sudip-das-frontend.pages.dev'&&
 window.PORTFOLIO_PREVIEW_MODE===true&&
 body?.dataset.wsPreviewOnly==='true'&&body.dataset.wsPreviewAvailableTheme){
 const contact=document.getElementById('contact');
 const emailHref=contact?.querySelector('a[href^="mailto:"]')?.getAttribute('href')||'';
 let recipient=null;
 try{recipient=validatePublicContact(emailHref)}catch{}
 if(contact&&recipient&&!document.getElementById('ws-preview-opportunity-brief')){
  const el=(tag,className,text)=>{
   const node=document.createElement(tag);
   if(className)node.className=className;
   if(text!==undefined)node.textContent=text;
   return node;
  };
  const root=el('details','ws-opportunity-brief');
  root.id='ws-preview-opportunity-brief';
  const heading=el('summary','ws-opportunity-heading',
   'Prepare a professional opportunity or project inquiry');
  const intro=el('p','ws-opportunity-intro',
   'Create a focused email using the public portfolio. Everything stays in this browser until you explicitly copy, download or open an email app.');
  const form=el('div','ws-opportunity-form');
  const kindLabel=el('label','','What brings you here?');
  const kind=el('select');kind.id='ws-opportunity-kind';
  for(const [value,title] of [
   ['hiring','A professional opportunity'],
   ['client','A client project or collaboration'],
   ['opensource','An open-source collaboration']]){
   const option=el('option','',title);option.value=value;kind.append(option);
  }
  kindLabel.append(kind);
  const nameLabel=el('label','','Your name (optional)');
  const name=el('input');name.id='ws-opportunity-name';
  name.type='text';name.maxLength=90;name.autocomplete='name';
  name.placeholder='Your name';
  nameLabel.append(name);
  const contextLabel=el('label','','A few details about your inquiry');
  const context=el('textarea');context.id='ws-opportunity-context';
  context.rows=3;context.maxLength=320;
  context.placeholder='Role, project goal or collaboration idea (optional)';
  contextLabel.append(context);
  const publicCards=[...document.querySelectorAll('#projects article.project')];
  const projects=[];
  for(const card of publicCards){
   try{
    const project=validatePublicProject({
     name:card.querySelector('h3')?.textContent||'',
     type:card.querySelector('.project-type')?.textContent||'',
     status:card.querySelector('.project-state')?.textContent||'',
     summary:card.querySelector('p:not(.project-note)')?.textContent||'',
     href:card.querySelector('.project-link[href]')?.getAttribute('href')||''
    });
    projects.push(project);
   }catch{/* Omit incomplete or nonpublic project metadata, never invent it. */}
  }
  const projectLabel=el('label','','Related public project (optional)');
  const projectPick=el('select');projectPick.id='ws-opportunity-project';
  const none=el('option','','No specific project');none.value='';
  projectPick.append(none);
  projects.forEach((p,i)=>{
   const o=el('option','',p.name+' · '+p.status);
   o.value=String(i);o.dataset.publicRepo=p.href;projectPick.append(o);
  });
  projectLabel.append(projectPick);
  form.append(kindLabel,nameLabel,contextLabel,projectLabel);
  const actions=el('div','ws-opportunity-actions');
  const create=el('button','','Preview my inquiry');create.id='ws-opportunity-build';
  const copy=el('button','','Copy text');copy.id='ws-opportunity-copy';
  const download=el('button','','Download brief (.txt)');
  download.id='ws-opportunity-download';
  const email=el('button','','Open email app');email.id='ws-opportunity-email';
  const reset=el('button','','Clear draft');reset.id='ws-opportunity-reset';
  for(const button of [create,copy,download,email,reset]){
   button.type='button';actions.append(button);
  }
  const status=el('output','ws-opportunity-status',
   'Choose the purpose of your inquiry. No forms are submitted to the website.');
  status.id='ws-opportunity-status';
  status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  const previewLabel=el('label','ws-opportunity-preview-label',
   'Review the locally prepared text before opening your email app');
  const preview=el('textarea');preview.id='ws-opportunity-preview';
  preview.readOnly=true;preview.rows=9;preview.hidden=true;
  previewLabel.append(preview);
  const disclaimer=el('p','ws-opportunity-disclaimer',
   'Project descriptions reflect published portfolio copy, not independently verified current capabilities. Check each repository for its latest status. No details are transmitted unless you explicitly open your email app.');
  let current=null,draftEpoch=0;
  const controls=[copy,download,email];
  const invalidate=()=>{
   draftEpoch++;
   current=null;preview.value='';preview.hidden=true;
   for(const x of controls)x.disabled=true;
   status.textContent='Draft changed. Preview your inquiry again to enable copy or email.';
  };
  for(const x of [kind,name,context,projectPick]){
   x.addEventListener('input',invalidate);
   x.addEventListener('change',invalidate);
  }
  const build=()=>{
   try{
    const index=projectPick.value;
    const selected=index===''?null:projects[Number(index)];
    if(index!==''&&!selected)throw Error('Please select a public portfolio project');
    const result=buildPublicOpportunityBrief({
     kind:kind.value,name:name.value,context:context.value,
     project:selected,contact:emailHref
    });
    current=result;
    preview.value=result.text;
    preview.hidden=false;
    preview.focus?.();
    for(const x of controls)x.disabled=false;
    status.textContent='Prepared a local '+result.subject+
     '. Review before copying or opening your email app; nothing has been submitted.';
    return result;
   }catch(e){
    invalidate();status.textContent='Unable to create brief: '+e.message;
    return null;
   }
  };
  create.addEventListener('click',build);
  copy.addEventListener('click',async()=>{
   if(!current)return;
   const source=current,epoch=draftEpoch;
   // Clipboard permissions may settle *after* a visitor edits or clears
   // the form. Old text must never reappear or certify a newer draft.
   try{
    if(typeof navigator.clipboard?.writeText!=='function')
     throw Error('Clipboard API unavailable');
    await navigator.clipboard.writeText(source.text);
    if(current!==source||draftEpoch!==epoch)return;
    status.textContent='Public-source inquiry copied. No message has been sent.';
   }catch{
    if(current!==source||draftEpoch!==epoch)return;
    preview.hidden=false;preview.focus();preview.select();
    status.textContent='Clipboard unavailable. Select and copy the prepared text manually.';
   }
  });
  download.addEventListener('click',()=>{
   if(!current)return;
   const url=URL.createObjectURL(new Blob([current.text+'\n'],
    {type:'text/plain;charset=utf-8'}));
   const a=el('a');a.href=url;a.download='portfolio-opportunity-brief.txt';
   a.rel='noopener';document.body.append(a);
   try{a.click()}finally{
    a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
   }
   status.textContent='Prepared public-source text file locally. No message has been sent.';
  });
  email.addEventListener('click',()=>{
   if(!current)return;
   if(!/^mailto:[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\?subject=/.test(current.mailto)){
    status.textContent='Email draft link invalid. No navigation was performed.';
    return;
   }
   window.location.assign(current.mailto);
  });
  reset.addEventListener('click',()=>{
   kind.value='hiring';name.value='';context.value='';projectPick.value='';
   invalidate();
   status.textContent='Cleared the local inquiry. No draft was stored or transmitted.';
  });
  for(const x of controls)x.disabled=true;
  root.append(heading,intro,form,actions,status,previewLabel,disclaimer);
  contact.append(root);
 }
}
