/* Unified Project Explorer v2 — unified LIVE and Preview project showcase.
 * Dynamic public GitHub catalogue, slide navigation, source/docs/release links,
 * and the four source-pinned PROJECT EVIDENCE / 04 dossiers.
 */
import {
  CASE_STUDIES, CASE_SOURCE_DATE, CASE_COMMIT_PIN_DATE,
  immutableReadmeUrl, caseAudienceLens
} from './shared/public-case-study-evidence.mjs';

(() => {
  'use strict';
  const OWNER = 'sudipdasin';
  const PROFILE = 'https://github.com/' + OWNER;
  const API = 'https://api.github.com/users/sudipdasin/repos';
  const CACHE_KEY = 'sd-unified-public-projects-v2';
  const CACHE_TTL = 10 * 60 * 1000;
  const trigger = document.getElementById('project-explorer-open');
  const section = document.getElementById('projects');
  if (!trigger || !section) return;
  const heroActions = document.querySelector('.hero-text .actions');
  if (heroActions) {
    trigger.classList.add('button', 'primary', 'project-explorer-trigger');
    trigger.setAttribute('aria-controls', 'project-explorer-panel');
    trigger.setAttribute('aria-haspopup', 'false');
    heroActions.append(trigger);
  }

  const $ = (tag, cls, value) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value !== undefined) node.textContent = value;
    return node;
  };
  const safeName = value => typeof value === 'string' && /^[a-z0-9._-]{1,100}$/i.test(value);
  const safeCount = value => Number.isSafeInteger(value) && value >= 0 ? value : 0;
  const safeExternal = value => {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
    } catch { return ''; }
  };
  const date = value => value && Number.isFinite(Date.parse(value))
    ? new Date(value).toLocaleDateString(undefined, {year:'numeric',month:'short',day:'numeric'})
    : 'Not supplied';
  const repoPath = value => {
    try {
      const url = new URL(value);
      const parts = url.pathname.split('/').filter(Boolean);
      return url.origin === 'https://github.com' && !url.search && !url.hash &&
        parts.length === 2 && parts[0].toLowerCase() === OWNER && safeName(parts[1])
        ? parts[1].toLowerCase() : null;
    } catch { return null; }
  };
  const normalize = entry => {
    if (!entry || entry.private === true || entry.owner?.login?.toLowerCase() !== OWNER) return null;
    const name = entry.name;
    const slug = safeName(name) ? name.toLowerCase() : '';
    if (!slug || repoPath(entry.html_url) !== slug) return null;
    return Object.freeze({
      name, slug, url: PROFILE + '/' + encodeURIComponent(name),
      description: typeof entry.description === 'string' ? entry.description.trim().slice(0,500) : '',
      language: typeof entry.language === 'string' ? entry.language.slice(0,60) : '',
      stars: safeCount(entry.stargazers_count), forks: safeCount(entry.forks_count),
      pushed: typeof entry.pushed_at === 'string' ? entry.pushed_at : '',
      created: typeof entry.created_at === 'string' ? entry.created_at : '',
      updated: typeof entry.updated_at === 'string' ? entry.updated_at : '',
      fork: entry.fork === true, archived: entry.archived === true,
      hasWiki: entry.has_wiki === true,
      license: typeof entry.license?.spdx_id === 'string' ? entry.license.spdx_id : '',
      branch: safeName(entry.default_branch) ? entry.default_branch : 'main',
      homepage: safeExternal(entry.homepage || ''),
      topics: Array.isArray(entry.topics) ? entry.topics.filter(x => typeof x === 'string').slice(0,15) : []
    });
  };
  const evidenceByRepo = new Map(CASE_STUDIES.map(item => [repoPath(item.source), item]).filter(([slug]) => slug));
  const originalGrid = section.querySelector('.project-grid');
  const note = section.querySelector('.project-note');
  const head = section.querySelector('.section-head');
  if (head) {
    const title = head.querySelector('h2');
    if (title) title.textContent = 'Explore the work. Go deeper.';
    const copy = head.querySelector('p');
    if (copy) copy.textContent = 'A living catalogue of public projects, with direct paths to source code, documentation, releases and reviewed project evidence. Public data only; no sign-in required.';
  }
  if (originalGrid) originalGrid.hidden = true;
  if (note) note.hidden = true;

  const panel = $('div', 'project-explorer-panel');
  panel.id = 'project-explorer-panel';
  panel.setAttribute('aria-label', 'Interactive public project explorer');
  const intro = $('div', 'project-explorer-panel-intro');
  intro.append($('p', 'project-explorer-eyebrow', 'LIVE PUBLIC REPOSITORY CATALOGUE'));
  const title = $('h3', 'project-explorer-panel-title', 'Projects, in detail.');
  intro.append(title, $('p', 'project-explorer-panel-copy',
    'Browse project cards, move between projects, and open the documentation and delivery trail for each one.'));
  const toolbar = $('div', 'project-explorer-controls');
  const search = $('input', 'project-explorer-search');
  search.type = 'search'; search.maxLength = 100; search.placeholder = 'Search projects, technology or topics';
  search.setAttribute('aria-label', 'Search public projects');
  const filter = $('select', 'project-explorer-filter');
  filter.setAttribute('aria-label', 'Filter project category');
  [['all','All projects'],['ai','AI & media'],['web','Web & apps'],['linux','Linux & desktop'],['other','Other']].forEach(([v,l])=>{
    const option=$('option','',l); option.value=v; filter.append(option);
  });
  const audience = $('select', 'project-explorer-audience');
  audience.setAttribute('aria-label','Project evidence audience');
  [['hiring','Hiring team'],['client','Potential client'],['contributor','Contributor']].forEach(([v,l])=>{
    const option=$('option','',l); option.value=v; audience.append(option);
  });
  const refresh = $('button','project-explorer-refresh','Refresh projects ↻'); refresh.type='button';
  toolbar.append(search,filter,audience,refresh);
  const status = $('p','project-explorer-status','Loading public project catalogue…');
  status.setAttribute('role','status'); status.setAttribute('aria-live','polite');
  const slider = $('div','project-explorer-slider');
  slider.setAttribute('aria-roledescription','carousel');
  slider.setAttribute('aria-label','Project cards');
  const track = $('div','project-explorer-track');
  slider.append(track);
  const navigation = $('div','project-explorer-navigation');
  const previous = $('button','project-explorer-arrow','← Previous'); previous.type='button';
  const position = $('span','project-explorer-position','0 / 0');
  const next = $('button','project-explorer-arrow','Next →'); next.type='button';
  navigation.append(previous,position,next);
  const dots = $('div','project-explorer-dots'); dots.setAttribute('aria-label','Choose a project slide');
  const evidenceNote = $('p','project-explorer-source-note',
    'PROJECT EVIDENCE / 04 · Four source-pinned README dossiers. Evidence is source documentation, not independent runtime or release certification.');
  panel.append(intro,toolbar,status,slider,navigation,dots,evidenceNote);
  const panelHost = section.querySelector(':scope > .wrap') || section;
  panelHost.append(panel);

  let repos=[];
  let visible=[];
  let index=0;
  let loading=null;
  let loaded=false;
  const category = repo => {
    const text=[repo.name,repo.description,repo.language,...repo.topics].join(' ').toLowerCase();
    if (/linux|desktop|system|kernel|mint|xfce|qt/.test(text)) return 'linux';
    if (/\bai\b|video|media|animation|image|model|vector|generator/.test(text)) return 'ai';
    if (/web|site|portfolio|app|cloud|browser|frontend|backend/.test(text)) return 'web';
    return 'other';
  };
  const readCache = () => {
    try {
      const data=JSON.parse(sessionStorage.getItem(CACHE_KEY)||'null');
      if (!data || Date.now()-data.at>CACHE_TTL || !Array.isArray(data.repos)) return null;
      return data.repos.filter(x=>x && safeName(x.name) && x.slug===x.name.toLowerCase() &&
        x.url===PROFILE+'/'+encodeURIComponent(x.name) && Number.isSafeInteger(x.stars) &&
        Number.isSafeInteger(x.forks) && Array.isArray(x.topics) && typeof x.description==='string' &&
        typeof x.language==='string' && typeof x.hasWiki==='boolean' && typeof x.archived==='boolean' &&
        (!x.pushed || Number.isFinite(Date.parse(x.pushed))));
    } catch { return null; }
  };
  const saveCache = () => { try { sessionStorage.setItem(CACHE_KEY,JSON.stringify({at:Date.now(),repos})); } catch {} };
  const addLink = (host,label,href) => {
    const safe=safeExternal(href); if(!safe) return;
    const a=$('a','project-explorer-link',label); a.href=safe; a.target='_blank'; a.rel='noopener noreferrer'; host.append(a);
  };
  const renderEvidence = (repo, host) => {
    const source=evidenceByRepo.get(repo.slug); if(!source) return;
    const details=$('details','project-explorer-evidence');
    details.append($('summary','', 'PROJECT EVIDENCE / 04 · '+source.name));
    const view=caseAudienceLens(source.id,audience.value);
    const facts=$('dl','project-explorer-evidence-facts');
    view.rows.forEach(row=>{const wrap=$('div','');wrap.append($('dt','',row.label),$('dd','',row.value));facts.append(wrap);});
    const links=$('div','project-explorer-links');
    addLink(links,'Repository',source.source);
    addLink(links,'README snapshot',source.readme);
    addLink(links,'Immutable reviewed README',immutableReadmeUrl(source));
    if(source.release) addLink(links,'Documented release',source.release);
    details.append(facts,links,$('p','project-explorer-provenance',
      'README reviewed '+CASE_SOURCE_DATE+' · commit read back '+CASE_COMMIT_PIN_DATE+
      ' · commit '+source.readmeCommit+' · blob '+source.readmeBlob+' · '+source.license+
      ' · Source evidence only; not runtime or release certification.'));
    host.append(details);
  };
  const renderCard = repo => {
    const card=$('article','project-explorer-card');
    card.setAttribute('aria-roledescription','slide');
    const top=$('div','project-explorer-card-top');
    const identity=$('div','project-explorer-card-identity');
    identity.append($('p','project-explorer-card-index',String(visible.indexOf(repo)+1).padStart(2,'0')+' / '+String(visible.length).padStart(2,'0')),
      $('h4','',repo.name));
    const badges=$('div','project-explorer-badges');
    if(repo.language) badges.append($('span','',repo.language));
    if(repo.fork) badges.append($('span','','Fork'));
    if(repo.archived) badges.append($('span','','Archived'));
    top.append(identity,badges);
    const description=$('p','project-explorer-card-description',repo.description||'No public repository description supplied.');
    const stats=$('div','project-explorer-card-stats');
    [['Stars',repo.stars],['Forks',repo.forks],['Updated',date(repo.pushed)]].forEach(([k,v])=>{
      const box=$('div','');box.append($('span','',k),$('strong','',String(v)));stats.append(box);
    });
    const details=$('details','project-explorer-details');
    const summary=$('summary','','Project details & resources');
    const body=$('div','project-explorer-detail-body');
    const facts=$('dl','project-explorer-facts');
    [['Project stage',repo.archived?'Archived repository':repo.fork?'Forked repository':'Public repository'],
     ['Primary technology',repo.language||'Not specified'],
     ['License',repo.license||'Not specified in repository metadata'],
     ['Default branch',repo.branch],
     ['Created',date(repo.created)],['Last repository update',date(repo.updated)],
     ['Latest push',date(repo.pushed)],['Topics',repo.topics.join(' · ')||'No topics supplied']].forEach(([k,v])=>{
      const row=$('div','');row.append($('dt','',k),$('dd','',String(v)));facts.append(row);
    });
    const links=$('div','project-explorer-resource-links');
    addLink(links,'Open repository',repo.url);
    addLink(links,'Browse source files',repo.url+'/tree/'+encodeURIComponent(repo.branch));
    addLink(links,'README / documentation',repo.url+'/blob/'+encodeURIComponent(repo.branch)+'/README.md');
    addLink(links,'Releases & downloads',repo.url+'/releases');
    addLink(links,'Issues & roadmap',repo.url+'/issues');
    if(repo.hasWiki) addLink(links,'Project wiki',repo.url+'/wiki');
    if(repo.homepage) addLink(links,'Project website / demo',repo.homepage);
    body.append(facts,links);
    const releaseStatus=$('p','project-explorer-release-status','Release information is available on the repository releases page.');
    body.append(releaseStatus);
    details.append(summary,body);
    details.addEventListener('toggle',async()=>{
      if(!details.open || details.dataset.releaseLoaded) return;
      details.dataset.releaseLoaded='true';
      try {
        const response=await fetch('https://api.github.com/repos/'+OWNER+'/'+encodeURIComponent(repo.name)+'/releases?per_page=1',{headers:{Accept:'application/vnd.github+json'}});
        if(!response.ok) throw new Error('Release metadata unavailable');
        const releases=await response.json();
        if(Array.isArray(releases)&&releases[0]){
          const latest=releases[0];
          releaseStatus.textContent='Latest published release: '+(latest.name||latest.tag_name)+' · '+date(latest.published_at);
          const releaseLink=$('a','project-explorer-link','Open latest release ↗');
          releaseLink.href=safeExternal(latest.html_url)||repo.url+'/releases';
          releaseLink.target='_blank';releaseLink.rel='noopener noreferrer';releaseStatus.append(' ',releaseLink);
        } else releaseStatus.textContent='No published GitHub releases are currently listed. Check the releases page for updates.';
      } catch { releaseStatus.textContent='Could not retrieve live release metadata. The releases page remains available above.'; }
    });
    card.append(top,description,stats,details);
    renderEvidence(repo,card);
    return card;
  };
  const FEATURED_ORDER = ['daywrap','syspulse','linwin','animation-studio'];
  const priority = repo => { const rank=FEATURED_ORDER.indexOf(repo.slug); return rank<0?FEATURED_ORDER.length:rank; };
  const render = () => {
    const terms=search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    visible=repos.filter(repo=>{
      const hay=[repo.name,repo.description,repo.language,...repo.topics].join(' ').toLowerCase();
      return terms.every(term=>hay.includes(term))&&(filter.value==='all'||category(repo)===filter.value);
    });
    visible.sort((a,b)=>priority(a)-priority(b)||(Date.parse(b.pushed)||0)-(Date.parse(a.pushed)||0)||a.name.localeCompare(b.name));
    index=Math.min(index,Math.max(0,visible.length-1));
    track.replaceChildren();
    dots.replaceChildren();
    visible.forEach((repo,i)=>{
      const card=renderCard(repo);
      card.hidden=i!==index;
      track.append(card);
      const dot=$('button','project-explorer-dot',String(i+1));dot.type='button';
      dot.setAttribute('aria-label','Show '+repo.name);
      dot.setAttribute('aria-current',i===index?'true':'false');
      dot.addEventListener('click',()=>{index=i;render();});
      dots.append(dot);
    });
    position.textContent=visible.length?String(index+1)+' / '+String(visible.length):'0 / 0';
    previous.disabled=index<=0;next.disabled=index>=visible.length-1||!visible.length;
    status.textContent=visible.length
      ? visible.length+' public projects · showing '+visible[index].name+'. Use the arrows or slide markers to browse.'
      : 'No matching projects. Clear search or choose All projects.';
    slider.hidden=!visible.length;
    navigation.hidden=!visible.length;
    dots.hidden=!visible.length;
  };
  const load = async force => {
    if(loading) return loading;
    if(loaded&&!force) return;
    loading=(async()=>{
      refresh.disabled=true;status.textContent='Loading all public GitHub repositories…';
      try {
        if(!force){const cached=readCache();if(cached?.length){repos=cached;loaded=true;render();return;}}
        const all=[];
        for(let page=1;page<=10;page++){
          const response=await fetch(API+'?type=owner&sort=updated&per_page=100&page='+page,{headers:{Accept:'application/vnd.github+json'}});
          if(!response.ok) throw new Error('GitHub returned HTTP '+response.status);
          const batch=await response.json();if(!Array.isArray(batch))throw new Error('Unexpected GitHub response');
          all.push(...batch.map(normalize).filter(Boolean));if(batch.length<100)break;
        }
        repos=[...new Map(all.map(repo=>[repo.slug,repo])).values()];
        repos.sort((a,b)=>(Date.parse(b.pushed)||0)-(Date.parse(a.pushed)||0));
        saveCache();loaded=true;render();
      } catch(error) {
        repos=CASE_STUDIES.map(source=>Object.freeze({
          name:source.name,slug:repoPath(source.source),url:source.source,description:source.approach,
          language:source.stack,stars:0,forks:0,pushed:'',created:'',updated:'',fork:false,archived:false,
          hasWiki:false,license:source.license,branch:'main',homepage:'',topics:[source.category]
        }));
        loaded=true;render();
        status.textContent='GitHub catalogue is temporarily unavailable. Showing the four reviewed project dossiers. '+String(error.message||error);
      } finally {refresh.disabled=false;loading=null;}
    })();
    return loading;
  };
  previous.addEventListener('click',()=>{if(index>0){index--;render();}});
  next.addEventListener('click',()=>{if(index<visible.length-1){index++;render();}});
  search.addEventListener('input',()=>{index=0;render();});
  filter.addEventListener('change',()=>{index=0;render();});
  audience.addEventListener('change',render);
  refresh.addEventListener('click',()=>{try{sessionStorage.removeItem(CACHE_KEY);}catch{}loaded=false;load(true);});
  trigger.hidden=false;
  trigger.setAttribute('aria-expanded','false');
  trigger.addEventListener('click',()=>{
    panel.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
    trigger.setAttribute('aria-expanded','true');
    window.setTimeout(()=>search.focus({preventScroll:true}),450);
  });
  window.__sdProjectExplorer=Object.freeze({
    open:()=>trigger.click(),refresh:()=>load(true),
    getStatus:()=>Object.freeze({publicRepositories:repos.length,visibleProjects:visible.length,index,evidenceDossiers:CASE_STUDIES.length,loaded})
  });
  load(false);
})();
