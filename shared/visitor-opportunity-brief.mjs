/* Native portfolio Preview opportunity brief. Pure, deterministic, public
 * source-based data only. No private profile details or provider calls.
 */
const KINDS=Object.freeze({
 hiring:Object.freeze({label:'Professional opportunity',subject:'Professional opportunity — portfolio inquiry'}),
 client:Object.freeze({label:'Client project',subject:'Project collaboration — portfolio inquiry'}),
 opensource:Object.freeze({label:'Open-source collaboration',subject:'Open-source collaboration — portfolio inquiry'})
});
const visible=(s,max,label)=>{
 if(typeof s!=='string'||s.trim().length>max||
  /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f<>]/.test(s))
  throw Error('INVALID_'+label);
 return s.trim();
};
export function validatePublicProject(project){
 if(project===null||typeof project!=='object'||Array.isArray(project)||
  Object.keys(project).sort().join('|')!==['href','name','status','summary','type'].sort().join('|'))
  throw Error('INVALID_PROJECT');
 const name=visible(project.name,80,'PROJECT_NAME');
 const summary=visible(project.summary,500,'PROJECT_SUMMARY');
 const type=visible(project.type,90,'PROJECT_TYPE');
 const status=visible(project.status,90,'PROJECT_STATUS');
 if(name.length<2||summary.length<12)throw Error('UNVERIFIED_PROJECT_COPY');
 let link;try{link=new URL(project.href)}catch{throw Error('PROJECT_LINK_INVALID')}
 if(link.protocol!=='https:'||link.hostname!=='github.com'||link.port||
  !/^\/sudipdasin\/[a-zA-Z0-9._-]+\/?$/.test(link.pathname)||
  link.search||link.hash||link.username||link.password)
  throw Error('PROJECT_LINK_NOT_PUBLIC_REPO');
 return Object.freeze({name,summary,type,status,href:link.href});
}
export function validatePublicContact(href){
 if(typeof href!=='string'||href.length>160||!href.startsWith('mailto:'))
  throw Error('PUBLIC_CONTACT_UNAVAILABLE');
 const address=href.slice('mailto:'.length);
 if(!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(address))
  throw Error('PUBLIC_CONTACT_INVALID');
 return address;
}
export function buildPublicOpportunityBrief({kind,name,context,project,contact}){
 if(!Object.hasOwn(KINDS,kind))throw Error('INVALID_INQUIRY_TYPE');
 const person=visible(name||'',90,'PERSON');
 const detail=visible(context||'',320,'CONTEXT');
 const email=validatePublicContact(contact);
 const selected=project===null?null:validatePublicProject(project);
 const subject=KINDS[kind].subject;
 const lines=[
  KINDS[kind].label,
  '',
  'Hello,',
  '',
  detail||'I would like to discuss an opportunity and learn more about your public work.',
  ''
 ];
 if(person)lines.push('From: '+person,'');
 if(selected)lines.push('Public work of interest: '+selected.name,
   'Area: '+selected.type,
   'Listed status: '+selected.status,
   'Portfolio summary: '+selected.summary,
   'Public repository: '+selected.href,'');
 lines.push('This inquiry was prepared locally using public portfolio information.',
  'Please verify current project features and status in the repository.');
 const text=lines.join('\n');
 const href='mailto:'+email+'?subject='+encodeURIComponent(subject)+
  '&body='+encodeURIComponent(text);
 if(href.length>4500)throw Error('EMAIL_DRAFT_TOO_LONG');
 return Object.freeze({schema:'portfolio-public-opportunity-brief/1',
  subject,text,mailto:href,projectName:selected?.name||null,
  recipient:email,localOnly:true,submitted:false,profileClaimVerified:false,
  liveMutation:false});
}
