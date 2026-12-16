/* Featured public projects: stable owner-defined order, with live GitHub metadata. */
(()=>{'use strict';
 if(window.__profileFeaturedProjectsV2)return;window.__profileFeaturedProjectsV2=true;
 const OWNER='sudipdasin',ORDER=['daywrap','syspulse','linwin','animation-studio'];
 const API='https://api.github.com/repos/'+OWNER+'/';
 const rank=href=>{try{const u=new URL(href,location.href);const m=u.pathname.match(/^\/([^/]+)\/([^/]+)\/?$/);return m&&m[1].toLowerCase()===OWNER?ORDER.indexOf(m[2].toLowerCase()):-1}catch{return -1}};
 const sortList=list=>{const children=[...list.children],matched=children.filter(el=>el.querySelector('a[href*="github.com/'+OWNER+'/"]'));if(matched.length<2)return;const sorted=[...matched].sort((a,b)=>{const aa=a.querySelector('a[href*="github.com/'+OWNER+'/"]'),bb=b.querySelector('a[href*="github.com/'+OWNER+'/"]');const ar=rank(aa?.href||''),br=rank(bb?.href||'');return (ar<0?99:ar)-(br<0?99:br)});if(sorted.every((el,i)=>el===matched[i]))return;let n=0;for(const child of children){if(matched.includes(child))list.insertBefore(sorted[n++],child)}};
 const sortAll=()=>document.querySelectorAll('.project-grid,.github-project-grid,[data-github-project-list]').forEach(sortList);
 const update=async()=>{const grid=document.querySelector('#projects [data-github-project-list="featured"]');if(!grid)return;
  const cards=[...grid.querySelectorAll('[data-repo]')];
  for(const [i,name] of ORDER.entries()){const card=cards.find(el=>(el.dataset.repo||'').toLowerCase()===name);if(!card)continue;card.dataset.number=String(i+1).padStart(2,'0')}
  try{const repos=await Promise.all(ORDER.map(async name=>{const response=await fetch(API+encodeURIComponent(name),{headers:{Accept:'application/vnd.github+json'},credentials:'omit'});if(!response.ok)throw Error('GitHub '+name+': '+response.status);return response.json()}));
   for(const repo of repos){const card=cards.find(el=>(el.dataset.repo||'').toLowerCase()===repo.name.toLowerCase());if(!card)continue;
    const state=card.querySelector('.project-state');if(state)state.textContent=repo.archived?'Archived':repo.pushed_at?'Updated '+new Intl.DateTimeFormat(undefined,{month:'short',year:'numeric'}).format(new Date(repo.pushed_at)):'Public repository';
    const type=card.querySelector('.project-type');if(type&&repo.language)type.textContent=repo.language+' · '+(type.textContent.split('·').slice(1).join('·').trim()||'Open source');
    const link=card.querySelector('a.project-link');if(link){link.href=repo.html_url;link.target='_blank';link.rel='noopener noreferrer'}
    card.dataset.githubUpdated=repo.pushed_at||'';
   }
   grid.dataset.liveSource='github-public-api';grid.dataset.featuredOrder=ORDER.join(',');
   window.dispatchEvent(new CustomEvent('profile-featured-projects-updated',{detail:{projects:ORDER.slice(),source:'github-public-api'}}));
  }catch(error){console.info('[portfolio] Keeping reviewed featured-project content; GitHub metadata refresh unavailable.',error)}
 };
 const start=()=>{sortAll();update();const observer=new MutationObserver(()=>{if(!window.__profileFeaturedSortQueued){window.__profileFeaturedSortQueued=true;queueMicrotask(()=>{window.__profileFeaturedSortQueued=false;sortAll()})}});observer.observe(document.body,{childList:true,subtree:true})};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
 window.ProfileFeaturedProjects=Object.freeze({refresh:update,order:ORDER.slice(),version:'2.0.0'});
})();