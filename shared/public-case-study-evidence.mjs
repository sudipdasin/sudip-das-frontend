/* Source-backed portfolio case briefs. Static public README snapshots reviewed
 * 2026-12-07; not release certification or assertions of independent runtime QA.
 * Public repositories only. No runtime GitHub API, telemetry or visitor storage.
 */
export const CASE_SOURCE_DATE='2026-12-07';
export const CASE_COMMIT_PIN_DATE='2026-12-08';
const reviewedCommits=Object.freeze({"linwin":"75e365d9e53da99079ef0890a3ea7cc4c4d748d2","ivivid":"ee73829d5c63a53dba858c5cfdfbbe793863dae2","syspulse":"0bdeaf375735aee5d453f46d3e1fd72371ed7619","animation-studio":"e9775a63788a30531a691a2e73d12fb14a00a97d"});
const cases=[
 {
  id:'linwin',name:'LinWin',category:'Linux desktop shell',audiences:['hiring','client','contributor'],
  phase:'Experimental public beta',stack:'C++20 · Qt 6 · Linux / X11',
  challenge:'Make Linux desktop workflows easier to approach for people familiar with Windows.',
  approach:'An application-level desktop shell overlay with taskbar, Start-style menu, file and window workflows and setup options.',
  evidence:'The public README documents the beta .deb/.rpm/Arch packages, shortcut controls, X11 workspace adapter and an independently selectable host desktop.',
  limitation:'The overlay is not a complete replacement for the display manager or window manager; Wayland shell-session support is not included in this preview.',
  source:'https://github.com/sudipdasin/LinWin',
  readme:'https://github.com/sudipdasin/LinWin/blob/main/README.md',
  readmeBlob:'154ad84418abc72685fe395fb7e5e256578e2802',
  readmeCommit:'75e365d9e53da99079ef0890a3ea7cc4c4d748d2',
  release:'https://github.com/sudipdasin/LinWin/releases/tag/v1.0.0-beta.8',
  license:'GPL-3.0-or-later'
 },
 {
  id:'ivivid',name:'iVivid',category:'Linux video enhancement',audiences:['hiring','client','contributor'],
  phase:'Open-source Free edition',stack:'Python · Tkinter · mpv / SMPlayer',
  challenge:'Make iGPU video and audio enhancement approachable without requiring a GPU-heavy workflow or manual shader setup.',
  approach:'A GUI exposing quality presets, mpv filters, upscaling, sharpening, audio controls and iGPU-aware settings.',
  evidence:'The public README documents LIGHT/BALANCED/MAX presets, the Python entry point, installation requirements and standalone Free-edition boundary.',
  limitation:'Rendering quality, frame-rate and compatibility depend on hardware and mpv versions; an optional Pro edition is described as future work rather than a released product.',
  source:'https://github.com/sudipdasin/ivivid',
  readme:'https://github.com/sudipdasin/ivivid/blob/main/README.md',
  readmeBlob:'2189a0381f01f6d899736d8779881d577805addd',
  readmeCommit:'ee73829d5c63a53dba858c5cfdfbbe793863dae2',
  release:null,
  license:'MIT'
 },
 {
  id:'syspulse',name:'SysPulse / Tux Steward',category:'Linux system management',audiences:['hiring','client','contributor'],
  phase:'Experimental public beta',stack:'C++17 · Qt 5 · XFCE',
  challenge:'Put monitoring, processes, services and reviewed maintenance workflows into an understandable Linux desktop application.',
  approach:'Native C++/Qt process and service views, 60-second performance histories, reviewed actions and manual release checks.',
  evidence:'The public README describes the 3.2.0-beta.1 native checkpoint, 34 regression suites and available installable artifacts and review documents.',
  limitation:'Source reports still mark real Mint hardware, broader kernel/distribution certification and additional maintenance capabilities as unverified or future work.',
  source:'https://github.com/sudipdasin/tux-steward',
  readme:'https://github.com/sudipdasin/tux-steward/blob/main/README.md',
  readmeBlob:'898201512e45f6dfa86f5fa4bf76872a496d9570',
  readmeCommit:'0bdeaf375735aee5d453f46d3e1fd72371ed7619',
  release:'https://github.com/sudipdasin/tux-steward/releases/tag/v3.2.0-beta.1',
  license:'Free and open source; check repository license'
 },
 {
  id:'animation-studio',name:'Animation Studio',category:'Browser-based creative tools',audiences:['hiring','client','contributor'],
  phase:'Experimental beta',stack:'JavaScript · Three.js · browser WebGL',
  challenge:'Give the community a browser-based environment for creating and experimenting with 3D scenes and animation.',
  approach:'A 3D editor covering modeling primitives, mesh sculpting, vertex color painting and keyframe animation.',
  evidence:'The README documents source-build commands, beta features, limitations and release archives including a standalone web preview.',
  limitation:'The source explicitly calls it an experimental beta, not a production-certified stable application; hardware and browser tests do not prove overall release readiness.',
  source:'https://github.com/sudipdasin/animation-studio',
  readme:'https://github.com/sudipdasin/animation-studio/blob/main/README.md',
  readmeBlob:'3c1aab4f34c668a34a6c05485e637b308464957f',
  readmeCommit:'e9775a63788a30531a691a2e73d12fb14a00a97d',
  release:'https://github.com/sudipdasin/animation-studio/releases',
  license:'GPL-3.0'
 }
];
const keys=['id','name','category','audiences','phase','stack','challenge','approach','evidence','limitation','source','readme','readmeBlob','readmeCommit','release','license'];
const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
function validateHref(href,owner,repo,tail){
 if(typeof href!=='string')throw Error('CASE_LINK_NOT_STRING');
 const u=new URL(href);
 if(u.origin!=='https://github.com'||u.username||u.password||u.port||u.search||u.hash||
  u.pathname!=='/'+owner+'/'+repo+(tail||''))throw Error('CASE_LINK_NOT_SOURCE_BOUND');
 return u.href;
}
export function validateCaseSource(entry){
 if(!entry||typeof entry!=='object'||Array.isArray(entry)||
  Object.keys(entry).sort().join('|')!==keys.slice().sort().join('|'))
  throw Error('CASE_SCHEMA_INVALID');
 if(typeof entry.id!=='string'||!/^[a-z][a-z0-9-]{1,32}$/.test(entry.id)||
  typeof entry.readmeBlob!=='string'||!/^[a-f0-9]{40}$/.test(entry.readmeBlob)||
  typeof entry.readmeCommit!=='string'||!/^[a-f0-9]{40}$/.test(entry.readmeCommit)||
  entry.readmeCommit!==reviewedCommits[entry.id]||
  !Array.isArray(entry.audiences)||entry.audiences.length!==3||
  new Set(entry.audiences).size!==3||
  entry.audiences.some(x=>!['hiring','client','contributor'].includes(x)))
  throw Error('CASE_SOURCE_IDENTITY_INVALID');
 for(const key of ['name','category','phase','stack','challenge','approach','evidence','limitation','license']){
  if(typeof entry[key]!=='string'||entry[key].length<3||entry[key].length>500||
   /[\u0000-\u001f<>]/.test(entry[key]))throw Error('CASE_PUBLIC_COPY_INVALID');
 }
 const expected={
  linwin:'LinWin',ivivid:'ivivid',syspulse:'tux-steward','animation-studio':'animation-studio'
 }[entry.id];
 if(!expected)throw Error('CASE_NOT_APPROVED');
 validateHref(entry.source,'sudipdasin',expected,'');
 validateHref(entry.readme,'sudipdasin',expected,'/blob/main/README.md');
 if(entry.release!==null){
  if(typeof entry.release!=='string')throw Error('CASE_RELEASE_INVALID');
  const u=new URL(entry.release);
  if(u.origin!=='https://github.com'||u.username||u.password||u.port||u.search||u.hash||
   !u.pathname.startsWith('/sudipdasin/'+expected+'/releases'))
   throw Error('CASE_RELEASE_UNTRUSTED');
 }
 return Object.freeze({...entry,audiences:Object.freeze([...entry.audiences])});
}
export const CASE_STUDIES=Object.freeze(cases.map(validateCaseSource));
export function immutableReadmeUrl(entry){
 const source=validateCaseSource(entry);
 return source.source+'/blob/'+source.readmeCommit+'/README.md';
}
export function selectCaseStudies(ids){
 if(!Array.isArray(ids)||ids.length===0||ids.length>3||new Set(ids).size!==ids.length)
  throw Error('CASE_SELECTION_BOUNDS');
 return Object.freeze(ids.map(id=>{
  const source=CASE_STUDIES.find(x=>x.id===id);
  if(!source)throw Error('CASE_NOT_FOUND');
  return source;
 }));
}
export function buildCaseComparison(ids,audience='hiring'){
 if(!['hiring','client','contributor'].includes(audience))throw Error('CASE_AUDIENCE_INVALID');
 const selected=selectCaseStudies(ids);
 return Object.freeze({
  schema:'portfolio-public-source-comparison/1',
  audience,sourceCheckedAt:CASE_SOURCE_DATE,
  independentRuntimeCertified:false,
  liveReleaseCertified:false,sourceOnly:true,visitorStored:false,
  projectCount:selected.length,
  projects:selected.map(x=>Object.freeze({
   name:x.name,area:x.category,phase:x.phase,stack:x.stack,
   challenge:x.challenge,approach:x.approach,evidence:x.evidence,
   limitations:x.limitation,repo:x.source,readme:x.readme,
   snapshotGitBlob:x.readmeBlob,snapshotGitCommit:x.readmeCommit,
   immutableReadme:immutableReadmeUrl(x),license:x.license
  }))
 });
}
export function buildCaseShareText(ids,audience='hiring'){
 const report=buildCaseComparison(ids,audience);
 return [
  'Public project evidence — '+audience+' review',
  'README sources checked: '+report.sourceCheckedAt,
  'This summary is derived from public repository README snapshots, not an independent runtime verification.',
  ...report.projects.map(p=>[
   '',p.name+' · '+p.phase,
   'Area: '+p.area,
   'Technical approach: '+p.approach,
   'Evidence from README: '+p.evidence,
   'Known limits: '+p.limitations,
   'Public source: '+p.repo,
   'README: '+p.readme,
   'Immutable reviewed README: '+p.immutableReadme,
   'Git commit: '+p.snapshotGitCommit
  ].join('\n'))
 ].join('\n');
}


/* An audience lens reorganizes the very same verified public README facts,
 * without altering capabilities, adding outcomes, or inventing proof.
 */
export const CASE_AUDIENCES=Object.freeze({
 hiring:Object.freeze({title:'Hiring team',
  description:'Architecture, implementation choices, source evidence and engineering constraints.'}),
 client:Object.freeze({title:'Potential client',
  description:'Problem context, documented scope, current stage and delivery limitations.'}),
 contributor:Object.freeze({title:'Open-source contributor',
  description:'Source orientation, technical stack, documentation and boundaries for experimentation.'})
});
export function caseAudienceLens(id,audience='hiring'){
 const source=CASE_STUDIES.find(x=>x.id===id);
 if(!source)throw Error('CASE_NOT_FOUND');
 const role=CASE_AUDIENCES[audience];
 if(!role)throw Error('CASE_AUDIENCE_INVALID');
 const rows=audience==='hiring'?[
  ['Engineering approach',source.approach],
  ['Implementation stack',source.stack],
  ['Evidence recorded in README',source.evidence],
  ['Technical limitations',source.limitation]
 ]:audience==='client'?[
  ['Problem being addressed',source.challenge],
  ['Documented product scope',source.approach],
  ['Current documented stage',source.phase],
  ['Delivery limitations',source.limitation]
 ]:[
  ['Repository purpose',source.challenge],
  ['Technology to explore',source.stack],
  ['Public documentation',source.evidence],
  ['Experimental boundaries',source.limitation]
 ];
 return Object.freeze({
  caseId:source.id,audience,role:role.title,
  description:role.description,source:source.source,
  rows:Object.freeze(rows.map(([label,value])=>Object.freeze({label,value}))),
  sourceOnly:true,independentRuntimeCertified:false,
  ownerApproved:false,livePublished:false
 });
}

/* A portable human-readable dossier for hiring teams, clients and
 * contributors. Built only from the four approved public README snapshots.
 * Never sends data, certifies a runtime or implies a production release.
 */
export function buildCaseMarkdownDossier(ids,audience='hiring'){
 const report=buildCaseComparison(ids,audience);
 const headings={
  hiring:'Hiring team',client:'Prospective client',contributor:'Open-source contributor'
 };
 const lines=[
  '# Public project evidence — '+headings[audience],
  '',
  '**Source snapshot reviewed:** '+report.sourceCheckedAt,
  '**Provenance:** Public repository README snapshots; no live capability check.',
  '**Acceptance:** Not a runtime test, release certification or commercial commitment.',
  '',
  '## Comparison scope',
  'Selected public projects: '+report.projectCount+' (maximum 3).',
  ''
 ];
 for(const [index,p]of report.projects.entries()){
  const lens=caseAudienceLens(
   CASE_STUDIES.find(x=>x.source===p.repo).id,audience);
  lines.push(
   '## '+(index+1)+'. '+p.name,
   '',
   '**Current documented stage:** '+p.phase,
   '**Public repository:** '+p.repo,
   '**Reviewed README:** '+p.readme,
   '**README Git blob SHA:** `'+p.snapshotGitBlob+'`',
   '**Reviewed commit SHA:** `'+p.snapshotGitCommit+'`',
   '**Immutable README at reviewed commit:** '+p.immutableReadme,
   '**Documented license:** '+p.license,
   ''
  );
  for(const item of lens.rows)lines.push('### '+item.label,'',item.value,'');
 }
 lines.push('---','','This dossier is source-backed editorial context only. '+
  'Verify current repository documentation before making hiring, product or release decisions.','');
 return lines.join('\n');
}


/* User-initiated spreadsheet-ready, source-only comparison. Spreadsheet
 * formula payloads are treated as text, never executed on file open.
 */
function caseCsvCell(value){
 const s=String(value??'');
 if(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(s))
  throw Error('CASE_CSV_CONTROL_CHARACTER');
 const literal=/^\s*[=+\-@]/.test(s)? "'"+s:s;
 return '"'+literal.replace(/"/g,'""')+'"';
}
export function buildCaseComparisonCsv(ids,audience='hiring'){
 const report=buildCaseComparison(ids,audience);
 const columns=['Audience','Project','Area','Stage','Technology','Challenge',
  'Implementation approach','README evidence','Documented limitations',
  'Public repository','Reviewed README','Immutable README','Git commit SHA','Git blob SHA','Source checked',
  'Source only','Independent runtime certified','LIVE release certified'];
 const rows=report.projects.map(p=>[
  report.audience,p.name,p.area,p.phase,p.stack,p.challenge,p.approach,
  p.evidence,p.limitations,p.repo,p.readme,p.immutableReadme,
  p.snapshotGitCommit,p.snapshotGitBlob,
  report.sourceCheckedAt,'yes','no','no'
 ]);
 return [columns,...rows].map(row=>row.map(caseCsvCell).join(',')).join('\r\n')+'\r\n';
}

/* Recruiter/client-facing verification work order. A to-do list, NOT proof of
 * completed runtime testing, access, hiring outcomes or live publication.
 */
export function buildCaseVerificationPlan(ids,audience='hiring'){
 const compare=buildCaseComparison(ids,audience);
 const stages=Object.freeze([
  Object.freeze({id:'source',label:'Open the immutable reviewed README and read documented scope'}),
  Object.freeze({id:'freshness',label:'Compare the current main README with the pinned snapshot for changes'}),
  Object.freeze({id:'build',label:'Independently build or run the project on a supported environment'}),
  Object.freeze({id:'function',label:'Exercise the described functionality and document failed cases'}),
  Object.freeze({id:'accessibility',label:'Check keyboard access, contrast and responsive layout where applicable'}),
  Object.freeze({id:'license',label:'Verify source and dependency licensing against the current repository'})
 ]);
 return Object.freeze({
  schema:'portfolio-public-verification-plan/1',audience,
  snapshotReviewedAt:compare.sourceCheckedAt,
  pinnedSourceReadbackAt:CASE_COMMIT_PIN_DATE,
  status:'NOT_PERFORMED',visitorDataSaved:false,independentRuntimeVerified:false,
  ownerVisualAccepted:false,releaseReadinessCertified:false,commercialOutcomesVerified:false,
  projects:Object.freeze(compare.projects.map(p=>Object.freeze({
   name:p.name,phase:p.phase,publicRepository:p.repo,
   immutableReviewedReadme:p.immutableReadme,
   reviewedCommit:p.snapshotGitCommit,reviewedReadmeBlob:p.snapshotGitBlob,
   knownLimits:p.limitations,verifiedCurrentMain:false,
   checks:Object.freeze(stages.map(check=>Object.freeze({
    id:check.id,label:check.label,status:'NOT_PERFORMED'
   })))
  })))
 });
}
export function buildCaseVerificationMarkdown(ids,audience='hiring'){
 const plan=buildCaseVerificationPlan(ids,audience);
 const roles={hiring:'Hiring team',client:'Potential client',contributor:'Open-source contributor'};
 const lines=[
  '# Independent project verification checklist — '+roles[audience],
  '',
  'Public README source review: '+plan.snapshotReviewedAt,
  'Pinned README commit readback: '+plan.pinnedSourceReadbackAt,
  '**Status: NOT PERFORMED.** This work order does not certify a build, production deployment, license, visual quality, or commercial outcome.',
  'No customer data, login, screenshots or credentials are required by this source-only checklist.',''
 ];
 for(const p of plan.projects){
  lines.push('## '+p.name+' — '+p.phase,'',
   'Public repository: '+p.publicRepository,
   'Immutable reviewed README: '+p.immutableReviewedReadme,
   'Reviewed commit: `'+p.reviewedCommit+'`',
   'Reviewed README Git blob: `'+p.reviewedReadmeBlob+'`',
   'Documented limitation: '+p.knownLimits,'');
  for(const check of p.checks)lines.push('- [ ] '+check.label+' — NOT PERFORMED');
  lines.push('');
 }
 lines.push('---','',
  'Source evidence is not a substitute for independent technical tests or current product verification.','');
 return lines.join('\n');
}
