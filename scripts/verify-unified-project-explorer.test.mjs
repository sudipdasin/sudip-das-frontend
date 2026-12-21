import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {CASE_STUDIES, immutableReadmeUrl} from '../shared/public-case-study-evidence.mjs';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const js = await readFile(new URL('../project-explorer-unified-v1.js', import.meta.url), 'utf8');
const css = await readFile(new URL('../project-explorer-unified-v1.css', import.meta.url), 'utf8');

test('professional-introduction hero action row exposes the single Project Explorer entry point', () => {
  assert.match(html, /id="project-explorer-open"/);
  assert.match(js, /document\.querySelector\('\.hero-text \.actions'\)/);
  assert.match(js, /heroActions\.append\(trigger\)/);
  assert.match(js, /panel\.scrollIntoView/);
  assert.match(js, /project-explorer-slider/);
  assert.match(js, /project-explorer-navigation/);
  assert.match(js, /Releases & downloads/);
  assert.match(js, /README \/ documentation/);
  assert.match(js, /Issues & roadmap/);
  assert.doesNotMatch(js, /create\('dialog'/);
  assert.match(js, /trigger\.classList\.add\('button', 'primary', 'project-explorer-trigger'\)/);
  assert.match(css, /\.project-explorer-trigger\{order:3!important\}/);
  assert.match(css, /button\.button\.primary\.project-explorer-trigger/);
  assert.match(css, /background:var\(--sig-primary\)!important/);
  assert.match(css, /border-radius:var\(--sig-radius\)!important/);
  assert.match(css, /portfolio-gallery-hero-launch\{order:4!important\}/);
  assert.match(css, /pv-intro-tile\{order:5!important\}/);
  assert.doesNotMatch(css, /linear-gradient\(110deg,var\(--lime\)/);
  assert.match(html, /aria-controls="project-explorer-panel"/);
  assert.match(html, /project-explorer-unified-v1\.js/);
  assert.equal((html.match(/id="project-explorer-open"/g) || []).length, 1);
  assert.match(html, /github-hero-explorer-v324\.js/);
});

test('one catalogue covers all public owner repositories without private credentials', () => {
  assert.match(js, /api\.github\.com\/users\/sudipdasin\/repos/);
  assert.match(js, /type=owner/);
  assert.match(js, /entry\.private === true/);
  assert.match(js, /entry\.owner\?\.login\?\.toLowerCase\(\) !== OWNER/);
  assert.match(js, /per_page=100/);
  assert.match(js, /no sign-in/i);
  assert.doesNotMatch(js, /Authorization\s*:/);
  assert.doesNotMatch(js, /gh[pousr]_[A-Za-z0-9_]{20,}/);
});

test('the four immutable PROJECT EVIDENCE / 04 dossiers are embedded in matching repository entries', () => {
  assert.equal(CASE_STUDIES.length, 4);
  assert.match(js, /PROJECT EVIDENCE \/ 04/);
  assert.match(js, /caseAudienceLens/);
  assert.match(js, /immutableReadmeUrl/);
  for (const item of CASE_STUDIES) {
    assert.match(item.readmeCommit, /^[a-f0-9]{40}$/);
    assert.match(item.readmeBlob, /^[a-f0-9]{40}$/);
    assert.equal(immutableReadmeUrl(item), item.source + '/blob/' + item.readmeCommit + '/README.md');
    assert.ok(js.includes(item.id) || js.includes('CASE_STUDIES'));
  }
});

test('the unified Explorer is enabled on both LIVE and Preview without hostname gating', () => {
  assert.doesNotMatch(js, /isPreview|location\.hostname/);
  assert.match(js, /trigger\.hidden=false/);
  assert.match(html, /github-hero-explorer-v324\.css/);
  assert.match(html, /github-hero-portal-v3312\.css/);
  assert.match(html, /github-hero-opaque-v3313\.css/);
  assert.match(css, /\.project-explorer-panel/);
  assert.match(css, /\.project-explorer-dot/);
});

test('the old independent project generators are not reintroduced', () => {
  for (const name of ['portfolio-shortlist-v317.js','webstudio-portfolio-gallery.js','webstudio-visitor-hub.js']) {
    assert.equal(html.includes(name), false);
  }
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /forced-colors/);
});

test('featured projects appear first in the requested order before recency sorting', () => {
  assert.match(js, /const FEATURED_ORDER = \['daywrap','syspulse','linwin','animation-studio'\]/);
  assert.match(js, /priority\(a\)-priority\(b\)/);
});
