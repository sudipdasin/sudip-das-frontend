/* Unified GitHub Project Explorer — preview-only, public repositories only.
 * One catalogue; the four immutable README dossiers are attached to matching
 * repository entries. No duplicate project grid, private API, credentials or tracking.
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
  const CACHE_KEY = 'sd-unified-public-projects-v1';
  const CACHE_TTL = 10 * 60 * 1000;
  // The owner-designated preview is the stable apex Pages URL. Do not use
  // per-commit/branch deployment URLs as the preview entry point.
  const isPreview = location.hostname === 'sudip-das-frontend.pages.dev';
  const trigger = document.getElementById('project-explorer-open');
  if (!trigger) return;
  // Preserve the original portfolio placement: beside the professional introduction,
  // in the hero action row immediately below the role and introduction copy.
  const heroActions = document.querySelector('.hero-text .actions');
  if (heroActions) {
    trigger.classList.add('button');
    heroActions.append(trigger);
  }
  if (!isPreview) { trigger.hidden = true; return; }

  const create = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const safeName = value => typeof value === 'string' && /^[a-z0-9._-]{1,100}$/i.test(value) ? value : null;
  const safeCount = value => Number.isSafeInteger(value) && value >= 0 ? value : 0;
  const repoPath = value => {
    try {
      const url = new URL(value);
      const parts = url.pathname.split('/').filter(Boolean);
      if (url.origin !== 'https://github.com' || url.search || url.hash ||
          parts.length !== 2 || parts[0].toLowerCase() !== OWNER || !safeName(parts[1])) return null;
      return parts[1].toLowerCase();
    } catch { return null; }
  };
  const normalizeRepo = entry => {
    if (!entry || entry.private === true || entry.owner?.login?.toLowerCase() !== OWNER) return null;
    const name = safeName(entry.name);
    const slug = name?.toLowerCase();
    const url = repoPath(entry.html_url);
    if (!name || !slug || url !== slug) return null;
    const pushed = typeof entry.pushed_at === 'string' && Number.isFinite(Date.parse(entry.pushed_at))
      ? entry.pushed_at : '';
    return Object.freeze({
      name, slug, url: PROFILE + '/' + encodeURIComponent(name),
      description: typeof entry.description === 'string' ? entry.description.trim().slice(0, 240) : '',
      language: typeof entry.language === 'string' ? entry.language.slice(0, 40) : '',
      stars: safeCount(entry.stargazers_count), pushed,
      fork: entry.fork === true, archived: entry.archived === true,
      topics: Array.isArray(entry.topics) ? entry.topics.filter(x => typeof x === 'string').slice(0, 12) : []
    });
  };
  const evidenceByRepo = new Map(CASE_STUDIES.map(item => [
    repoPath(item.source), item
  ]).filter(([slug]) => Boolean(slug)));

  const dialog = create('dialog', 'project-explorer-dialog');
  dialog.id = 'project-explorer-dialog';
  dialog.setAttribute('aria-labelledby', 'project-explorer-title');
  dialog.setAttribute('aria-describedby', 'project-explorer-description');
  const frame = create('div', 'project-explorer-frame');
  const header = create('header', 'project-explorer-header');
  const heading = create('div', 'project-explorer-heading');
  heading.append(
    create('p', 'project-explorer-kicker', 'PUBLIC GITHUB CATALOGUE'),
    create('h2', '', 'All projects, one place.')
  );
  const close = create('button', 'project-explorer-close', '×');
  close.type = 'button';
  close.setAttribute('aria-label', 'Close Project Explorer');
  header.append(heading, close);
  const description = create('p', 'project-explorer-description',
    'Browse every public repository owned by Sudip Das. Four source-pinned case studies are integrated into their matching project entries.');
  description.id = 'project-explorer-description';
  const evidenceHead = create('div', 'project-evidence-heading');
  evidenceHead.append(
    create('span', 'project-evidence-kicker', 'PROJECT EVIDENCE / 04'),
    create('span', 'project-evidence-caption',
      'Four reviewed public README dossiers · source evidence, not runtime certification')
  );
  const toolbar = create('div', 'project-explorer-toolbar');
  const searchLabel = create('label', 'project-explorer-search-label', 'Search projects');
  const search = create('input', 'project-explorer-search');
  search.type = 'search'; search.maxLength = 100; search.autocomplete = 'off';
  search.placeholder = 'Name, description, language or topic';
  search.setAttribute('aria-label', 'Search all public GitHub projects');
  searchLabel.append(search);
  const discipline = create('select', 'project-explorer-filter');
  discipline.setAttribute('aria-label', 'Filter projects by discipline');
  for (const [value, label] of [
    ['all', 'All disciplines'], ['linux', 'Linux & desktop'],
    ['ai', 'AI & media'], ['web', 'Web & apps'], ['other', 'Other']
  ]) {
    const option = create('option', '', label); option.value = value; discipline.append(option);
  }
  const audience = create('select', 'project-explorer-audience');
  audience.setAttribute('aria-label', 'Project evidence reading path');
  for (const [value, label] of [
    ['hiring', 'Evidence: Hiring team'], ['client', 'Evidence: Client'],
    ['contributor', 'Evidence: Contributor']
  ]) {
    const option = create('option', '', label); option.value = value; audience.append(option);
  }
  const sort = create('select', 'project-explorer-sort');
  sort.setAttribute('aria-label', 'Sort projects');
  for (const [value, label] of [
    ['updated', 'Recently updated'], ['stars', 'Most stars'], ['name', 'Name A–Z']
  ]) {
    const option = create('option', '', label); option.value = value; sort.append(option);
  }
  const refresh = create('button', 'project-explorer-refresh', 'Refresh ↻');
  refresh.type = 'button';
  toolbar.append(searchLabel, discipline, audience, sort, refresh);
  const stats = create('div', 'project-explorer-stats');
  const status = create('p', 'project-explorer-status', 'Open the explorer to load public repositories.');
  status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
  const list = create('div', 'project-explorer-list');
  list.setAttribute('aria-label', 'Public GitHub projects');
  const footer = create('footer', 'project-explorer-footer');
  const profile = create('a', '', 'Open GitHub profile ↗');
  profile.href = PROFILE; profile.target = '_blank'; profile.rel = 'noopener noreferrer';
  const allRepos = create('a', '', 'Browse all on GitHub ↗');
  allRepos.href = PROFILE + '?tab=repositories'; allRepos.target = '_blank'; allRepos.rel = 'noopener noreferrer';
  footer.append(create('span', '', 'Public repositories only · no sign-in · no visitor tracking'), profile, allRepos);
  frame.append(header, description, evidenceHead, toolbar, stats, status, list, footer);
  dialog.append(frame);
  document.body.append(dialog);

  const section = document.getElementById('projects');
  const grid = section?.querySelector('.project-grid');
  if (section) {
    document.body.classList.add('project-explorer-active');
    const title = section.querySelector('.section-head h2');
    if (title) title.textContent = 'One catalogue. Every public project.';
    const note = section.querySelector('.project-note');
    if (note) note.textContent = 'Use Project Explorer beside the professional introduction to browse the full public GitHub catalogue and the four integrated source-evidence dossiers.';
  }

  let repos = [];
  let loaded = false;
  let loading = null;
  let previousFocus = null;
  const dateLabel = value => value
    ? 'Updated ' + new Date(value).toLocaleDateString(undefined, {year:'numeric', month:'short', day:'numeric'})
    : 'Update date unavailable';
  const categoryFor = repo => {
    const text = [repo.name, repo.description, repo.language, ...repo.topics].join(' ').toLowerCase();
    if (/linux|desktop|system|kernel|mint|xfce|qt/.test(text)) return 'linux';
    if (/\bai\b|video|media|animation|image|model|vector|generator/.test(text)) return 'ai';
    if (/web|site|portfolio|app|cloud|browser|frontend|backend/.test(text)) return 'web';
    return 'other';
  };
  const readCache = () => {
    try {
      const value = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
      if (!value || !Number.isFinite(value.at) || Date.now() - value.at > CACHE_TTL ||
          !Array.isArray(value.repos)) return null;
      return value.repos.filter(repo =>
        repo && safeName(repo.name) && repo.slug === repo.name.toLowerCase() &&
        repo.url === PROFILE + '/' + encodeURIComponent(repo.name) &&
        Number.isSafeInteger(repo.stars) && repo.stars >= 0 &&
        Array.isArray(repo.topics) && typeof repo.description === 'string' &&
        typeof repo.language === 'string' && typeof repo.fork === 'boolean' &&
        typeof repo.archived === 'boolean' &&
        (!repo.pushed || Number.isFinite(Date.parse(repo.pushed)))
      ).map(repo => Object.freeze({...repo}));
    } catch { return null; }
  };
  const saveCache = rows => {
    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({at:Date.now(), repos:rows})); }
    catch { /* Storage is optional; the catalogue remains usable without it. */ }
  };
  const fallbackFromApprovedCards = () => {
    const rows = grid ? [...grid.querySelectorAll('article.project')].map(card => {
      const link = card.querySelector('a.project-link[href]');
      const slug = repoPath(link?.href || '');
      if (!slug) return null;
      return Object.freeze({
        name: card.querySelector('h3')?.textContent?.trim() || slug,
        slug, url: PROFILE + '/' + encodeURIComponent(slug),
        description: card.querySelector('p')?.textContent?.trim().slice(0,240) || '',
        language: '', stars: 0, pushed: '', fork: false, archived: false, topics: []
      });
    }).filter(Boolean) : [];
    // Keep the four reviewed case-study repositories available even when the
    // public GitHub API is rate-limited; merge, never create a second list.
    for (const source of CASE_STUDIES) {
      const slug = repoPath(source.source);
      if (!slug || rows.some(repo => repo.slug === slug)) continue;
      rows.push(Object.freeze({
        name: slug, slug, url: source.source,
        description: source.approach.slice(0,240), language: source.stack,
        stars: 0, pushed: '', fork: false, archived: false, topics: []
      }));
    }
    return rows;
  };
  const renderEvidence = (repo, host) => {
    const source = evidenceByRepo.get(repo.slug);
    if (!source) return;
    const details = create('details', 'project-evidence-inline');
    const summary = create('summary', '', 'PROJECT EVIDENCE / 04 · ' + source.name);
    details.append(summary);
    const facts = create('dl', 'project-evidence-facts');
    const view = caseAudienceLens(source.id, audience.value);
    for (const row of view.rows) {
      const pair = create('div', 'project-evidence-fact');
      pair.append(create('dt', '', row.label), create('dd', '', row.value));
      facts.append(pair);
    }
    const links = create('div', 'project-evidence-links');
    for (const [label, href] of [
      ['Repository', source.source],
      ['README snapshot', source.readme],
      ['Reviewed immutable README', immutableReadmeUrl(source)]
    ]) {
      const link = create('a', '', label);
      link.href = href; link.target = '_blank'; link.rel = 'noopener noreferrer';
      links.append(link);
    }
    const provenance = create('p', 'project-evidence-provenance',
      'README snapshot reviewed ' + CASE_SOURCE_DATE +
      ' · pinned commit read back ' + CASE_COMMIT_PIN_DATE +
      ' · Git commit ' + source.readmeCommit +
      ' · Git blob ' + source.readmeBlob +
      ' · ' + source.license +
      ' · Source-only; no independent runtime or release certification.');
    details.append(facts, links, provenance);
    host.append(details);
  };
  const render = () => {
    const terms = search.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
    let rows = repos.filter(repo => {
      const hay = [repo.name, repo.description, repo.language, ...repo.topics].join(' ').toLocaleLowerCase();
      return terms.every(term => hay.includes(term)) &&
        (discipline.value === 'all' || categoryFor(repo) === discipline.value);
    });
    if (sort.value === 'name') rows.sort((a,b) => a.name.localeCompare(b.name));
    else if (sort.value === 'stars') rows.sort((a,b) => b.stars-a.stars || a.name.localeCompare(b.name));
    else rows.sort((a,b) => (Date.parse(b.pushed || '') || 0)-(Date.parse(a.pushed || '') || 0) || a.name.localeCompare(b.name));
    list.replaceChildren();
    for (const repo of rows) {
      const card = create('article', 'project-explorer-card');
      const top = create('div', 'project-explorer-card-top');
      top.append(create('h3', '', repo.name));
      const badges = create('div', 'project-explorer-badges');
      if (repo.language) badges.append(create('span', '', repo.language));
      badges.append(create('span', '', '★ ' + safeCount(repo.stars).toLocaleString()));
      if (repo.fork) badges.append(create('span', '', 'Fork'));
      if (repo.archived) badges.append(create('span', '', 'Archived'));
      top.append(badges);
      const copy = create('p', 'project-explorer-card-description',
        repo.description || 'No public repository description supplied.');
      const meta = create('p', 'project-explorer-card-meta', dateLabel(repo.pushed));
      const actions = create('div', 'project-explorer-card-actions');
      const link = create('a', '', 'Open repository ↗');
      link.href = repo.url; link.target = '_blank'; link.rel = 'noopener noreferrer';
      actions.append(link);
      card.append(top, copy, meta, actions);
      renderEvidence(repo, card);
      list.append(card);
    }
    stats.replaceChildren(
      create('span', '', repos.length + ' public repositories'),
      create('span', '', CASE_STUDIES.length + ' integrated evidence dossiers'),
      create('span', '', rows.length + ' currently shown')
    );
    status.textContent = rows.length
      ? 'Showing ' + rows.length + ' of ' + repos.length + ' public repositories. Evidence appears inside its matching project.'
      : 'No matching public repositories. Clear the search or change the discipline filter.';
  };
  const load = async force => {
    if (loading) return loading;
    if (!force && loaded) return;
    loading = (async () => {
      refresh.disabled = true;
      status.textContent = 'Loading all public GitHub repositories…';
      try {
        if (!force) {
          const cached = readCache();
          if (cached?.length) {
            repos = cached; loaded = true; render(); return;
          }
        }
        const all = [];
        for (let page = 1; page <= 10; page++) {
          const response = await fetch(API + '?type=owner&sort=updated&per_page=100&page=' + page, {
            headers: {Accept:'application/vnd.github+json'}
          });
          if (!response.ok) throw new Error('GitHub returned HTTP ' + response.status);
          const batch = await response.json();
          if (!Array.isArray(batch)) throw new Error('Unexpected GitHub repository response');
          all.push(...batch.map(normalizeRepo).filter(Boolean));
          if (batch.length < 100) break;
        }
        repos = [...new Map(all.map(repo => [repo.slug, repo])).values()];
        repos.sort((a,b) => Date.parse(b.pushed || 0)-Date.parse(a.pushed || 0));
        saveCache(repos);
        loaded = true;
        render();
      } catch (error) {
        repos = fallbackFromApprovedCards();
        loaded = repos.length > 0;
        render();
        status.textContent = repos.length
          ? 'GitHub is temporarily unavailable; showing the four approved portfolio entries. ' + String(error.message || error)
          : 'Could not load GitHub. Use the profile link below to browse public repositories.';
      } finally {
        refresh.disabled = false;
        loading = null;
      }
    })();
    return loading;
  };
  const open = () => {
    previousFocus = document.activeElement;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    trigger.setAttribute('aria-expanded', 'true');
    load(false);
    search.focus();
  };
  const closeDialog = () => {
    if (dialog.open) dialog.close();
    else dialog.removeAttribute('open');
    trigger.setAttribute('aria-expanded', 'false');
    if (previousFocus?.isConnected) previousFocus.focus();
  };
  trigger.hidden = false;
  trigger.addEventListener('click', open);
  close.addEventListener('click', closeDialog);
  dialog.addEventListener('click', event => {
    if (event.target === dialog) closeDialog();
  });
  refresh.addEventListener('click', () => {
    try { sessionStorage.removeItem(CACHE_KEY); } catch {}
    loaded = false; load(true);
  });
  search.addEventListener('input', render);
  discipline.addEventListener('change', render);
  sort.addEventListener('change', render);
  audience.addEventListener('change', render);
  dialog.addEventListener('close', () => {
    trigger.setAttribute('aria-expanded', 'false');
    if (previousFocus?.isConnected) previousFocus.focus();
  });
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' && dialog.open) closeDialog();
  });
  window.__sdProjectExplorer = Object.freeze({
    open: () => trigger.click(),
    refresh: () => load(true),
    getStatus: () => Object.freeze({publicRepositories:repos.length, evidenceDossiers:CASE_STUDIES.length, loaded})
  });
})();
