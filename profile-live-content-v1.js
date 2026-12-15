/* Public portfolio live content — GitHub-sourced, read-only, graceful fallback. */
(()=>{'use strict';if(window.__profileLiveContentV1)return;window.__profileLiveContentV1=true;
const OWNER='sudipdasin',API='https://api.github.com',section=document.getElementById('projects'),grid=section?.querySelector('.project-grid'),cacheKey='sudip-public-repos-v1';
const date=v=>{const d=new Date(v);return Number.isNaN(d.getTime())?'':new Intl.DateTimeFormat(undefined,{month:'short',year:'numeric'}).format(d)};
const category=r=>{const s=(r.name+' '+(r.description||'')+' '+(r.topics||[]).join(' ')).toLowerCase();return /ai|llm|model|vector|video|generat/.test(s)?'AI & Engineering':/cloud|worker|devops|ci|infra|deploy/.test(s)?'Cloud & Infrastructure':/linux|desktop|system/.test(s)?'Systems':'Web & Product'};
const excluded=new Set(['sudip-das-frontend','sudip-das-profile','sudip-das-admin','sudip-das-admin-api']);
async function get(url){const r=await fetch(url,{headers:{Accept:'application/vnd.github+json'},credentials:'omit'});if(!r.ok)throw Error('GitHub API '+r.status);return r.json()}
async function repos(){try{const c=JSON.parse(sessionStorage.getItem(cacheKey)||'null');if(c&&Date.now()-c.at<3600000&&Array.isArray(c.items))return c.items}catch{}
 const all=await get(API+'/users/'+OWNER+'/repos?type=public&sort=pushed&direction=desc&per_page=100');
 const candidates=all.filter(r=>!r.fork&&!r.archived&&!r.disabled&&r.size>0&&!excluded.has(r.name.toLowerCase())).slice(0,18);
 const ranked=await Promise.all(candidates.map(async r=>{try{const s=await get(API+'/repos/'+OWNER+'/'+encodeURIComponent(r.name)+'/stats/participation');const weeks=Array.isArray(s.all)?s.all:[];return {...r,commitActivity:weeks.reduce((a,n)=>a+(Number(n)||0),0),activityKnown:weeks.length>0}}catch{return {...r,commitActivity:0,activityKnown:false}}}));
 const now=Date.now();ranked.sort((a,b)=>{const score=r=>{const age=Math.max(0,(now-new Date(r.pushed_at).getTime())/86400000),recent=1/(1+age/45),work=r.activityKnown?Math.log1p(r.commitActivity):Math.log1p(r.size/100);return work*.72+recent*.28};return score(b)-score(a)||new Date(b.pushed_at)-new Date(a.pushed_at)});
 const result=ranked.slice(0,6);try{sessionStorage.setItem(cacheKey,JSON.stringify({at:Date.now(),items:result}))}catch{}return result;
}
function render(items){if(!grid||!items.length)return;const frag=document.createDocumentFragment();items.forEach((r,i)=>{const card=document.createElement('article');card.className='project live-project';card.dataset.number=String(i+1).padStart(2,'0');card.dataset.focus=category(r);
 const top=document.createElement('div');top.className='project-top';const type=document.createElement('span');type.className='project-type';type.textContent=category(r);const state=document.createElement('span');state.className='project-state';state.textContent='Updated '+(date(r.pushed_at)||'recently');top.append(type,state);
 const h=document.createElement('h3');h.textContent=r.name.replace(/[-_]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase());const p=document.createElement('p');p.textContent=r.description||'An active public development repository. Explore the source and latest progress.';
 const meta=document.createElement('p');meta.className='project-note';meta.textContent='Primary language: '+(r.language||'Multi-stack')+(r.commitActivity?' · '+r.commitActivity+' commits in the last 12 months':'');
 const a=document.createElement('a');a.className='project-link';a.href=r.html_url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Explore repository ↗';card.append(top,h,p,meta,a);frag.append(card)});
 grid.replaceChildren(frag);grid.dataset.liveSource='github-public-api';window.dispatchEvent(new CustomEvent('profile-live-content-updated',{detail:{section:'projects',count:items.length,source:'github-public-api'}}));
}
function marquee(items){let t=document.querySelector('.ticker');if(!t){const hero=document.querySelector('.hero');if(!hero)return;t=document.createElement('div');t.className='ticker';t.setAttribute('aria-label','Technologies and current work');hero.insertAdjacentElement('afterend',t)}
 let track=t.querySelector('.ticker-in');if(!track){track=document.createElement('div');track.className='ticker-in';t.replaceChildren(track)}
 const words=['BUILDING IN PUBLIC',...new Set(items.flatMap(r=>[r.language,...(r.topics||[]).slice(0,3)]).filter(Boolean)),'AI ENGINEERING','CLOUD SYSTEMS','PRODUCT DEVELOPMENT','OPEN SOURCE'];
 const make=()=>{const f=document.createDocumentFragment();words.forEach(v=>{const s=document.createElement('span');s.textContent=String(v).replace(/[-_]+/g,' ').toUpperCase();const b=document.createElement('b');b.textContent='✳';s.append(b);f.append(s)});return f};
 track.replaceChildren(make(),make());track.setAttribute('aria-hidden','true');t.dataset.dynamicMarquee='true';
}
async function init(){try{const items=await repos();if(items.length){render(items);marquee(items);if(section&&!section.querySelector('.live-project-status')){const p=document.createElement('p');p.className='project-note live-project-status';p.textContent='Selected from public repositories using recent commit activity and update recency.';grid?.after(p)}}}catch(e){console.info('[portfolio] Live GitHub content unavailable; retaining reviewed fallback content.',e)}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.ProfileLiveContent=Object.freeze({refresh:()=>{try{sessionStorage.removeItem(cacheKey)}catch{}return init()},version:'1.0.0',source:'public GitHub API'});
})();