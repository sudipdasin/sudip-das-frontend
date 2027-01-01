## Optional TinyFish and Firecrawl account routing — 2027-01-01

TinyFish and Firecrawl are approved for bounded public-web research and non-conflicting inspection. Select an explicit already-connected account through the tool's `link_id`; check balance/allowance, billing window and scope before metered work. Switch to another already-connected eligible account if needed and recheck. Record sanitized usage receipts; never expose account IDs, emails, tokens, cookies or private user/site data. Bound calls; quotas do not pool. No paid top-ups, auto-reload, upgrades, overages, quota evasion or credential transfer.

**Existing LIVETHEME/Forest route remains binding:** canonical browser screenshots and visual capture use Cloudflare Browser Run with the Kitesurf backend. Do not substitute TinyFish or Firecrawl for this route. They may assist research or non-conflicting checks only. Preserve preview/live separation, exact-source provenance, backup/rollback and explicit production-promotion gates. No live theme changes, deployments or production mutations are authorized by provider availability.

# Preview and Release Blueprint — Sudip Das Personal Website

**Status:** Owner-review workflow; preview only until explicit approval.
**Last verified:** 16 December 2026

## Canonical review URL

The one and only user-facing website preview/review URL is:

**https://sudip-das-frontend.pages.dev/**

Always share this exact URL, without tracking parameters. Do not send deployment-ID URLs (for example, `<deployment-id>.sudip-das-frontend.pages.dev`), branch aliases, or temporary build URLs as the review link. Those are diagnostic deployment endpoints, not the canonical review destination. Never append `utm_source=chatgpt.com`.

The owner has explicitly identified the root Pages URL above as the preview where the newly imported WebStudio themes are visible. It supersedes earlier assistant-shared deployment-ID URLs as the review link.

## Important Cloudflare configuration reconciliation

Cloudflare Pages API metadata inspected on 16 December 2026 reports:
- Pages project: `sudip-das-frontend`
- project subdomain: `sudip-das-frontend.pages.dev`
- production branch: `main`
- connected custom domain: `sudipdas.is-a.dev`
- canonical deployment metadata: environment `production`, branch `main`, commit `ae6e362fc6107e76051053ae5b94a13ea37b411b`
- the latest visual-repair branch deployment is a separate `preview` deployment and has a generated deployment URL/branch alias.

This conflicts with the owner's description of the root Pages URL as the sole preview. Do not silently treat a generated deployment URL as interchangeable with the root URL, and do not change production branch, domains, DNS, or Access policy to resolve the discrepancy without owner approval. Before any promotion, inspect the actual root URL's content and Cloudflare Pages deployment/alias routing, then reconcile the environment labels and workflow so the canonical review URL reliably serves the intended preview build. Until then, the root URL remains the sole URL to give the owner for their review, while deployment-ID URLs remain internal diagnostics only.

## Deployment and review rules

1. Keep development changes isolated on a named preview branch and draft PR. Do not merge to `main`, change the production branch, or publish to the live custom domain before explicit owner approval.
2. The owner-facing review URL is always the canonical URL above. Refresh and verify its served commit/content before announcing that new changes are available. A successful deployment under a generated ID does not prove that the canonical root URL updated.
3. If the canonical URL does not show the intended changes, stop and diagnose Pages routing, branch aliases, cache behavior, Access, and deployment configuration. Do not send another generated URL as a substitute.
4. Keep Cloudflare Access protection intact. Use only an already-authorized authentication path for automated inspection; never bypass Access or invent credentials.
5. Record build/test evidence separately from browser/visual evidence. A passing Pages build or automated test suite is not a visual QA pass.
6. Visual QA must cover the canonical URL at desktop, tablet, 390px mobile, and 320px mobile; all imported themes; hero and marquee; project/capability/video panels; navigation and quick hub; typography, contrast, responsive overflow, focus states, and reduced motion.
7. Use **Cloudflare Browser Run with its Kitesurf backend as the primary browser-rendering route** for visual QA. If Kitesurf is unavailable, times out, or returns an Access/login page, mark the affected checks **BLOCKED / NOT VERIFIED**. Do not silently fall back to a paid service or claim screenshots, computed-style checks, or visual inspection that were not completed.
8. After owner approval only, promote the reviewed commit through the approved release path, verify the live custom domain and root Pages URL, and record the resulting commit/deployment IDs.

## Current review record — 16 December 2026

- Preview repair PR: [#167](https://github.com/sudipdasin/sudip-das-frontend/pull/167), draft/open, not merged.
- Preview branch: `preview-visual-repair-2026-12`.
- Latest branch deployment observed: commit `941b3172c3f961c057fcdbb393377e97063e9e90`, deployment ID `3533f7c2-5d8a-450b-b752-ba9710730dd4`, build/deploy stages successful.
- This deployment ID is recorded for diagnostics only; **do not use its URL as the owner-facing review URL**.
- Automated test gate: Pages build command is `node --test scripts/verify-webstudio-live-release.test.mjs`; PR records 120/120 tests passing on the latest deployed commit.
- Visual inspection: **NOT VERIFIED in the latest check**. Cloudflare Browser Rendering returned HTTP 429 rate limiting; earlier attempts also encountered Cloudflare Access authentication. No claim of current desktop/mobile screenshots or theme computed-style inspection is valid until a successful authorized run occurs.
- Production/live promotion: not approved; PR remains unmerged.

## Change-control note

Any change to the canonical review URL, Pages project, production branch, custom domain, Access policy, or promotion process must be reflected here and in the PR description in the same change. The canonical URL must be tested before sharing it.


## Enchanted Forest live-port preparation — 24 December 2026

- Canonical source preview: `https://sudip-das-preview.pages.dev/`, Pages project `sudip-das-preview`, branch `staging/personal-preview`, source commit `b544c36e6d1376bbd88f6ee712e9bd0d33d7ad67`.
- Restored live baseline: `https://sudipdas.is-a.dev/`, deployment `9fc7cddb-d304-423c-ad95-3a7c2b2fda98`, source commit `35e649671d453dfdb212699f9f923a1bfca37a84`.
- Release branch: `port/enchanted-forest-preview-to-live-20261224`, based on current `main` (`70055e58b47f445ee310fd6df202717e0b07744b`). The staging branch is divergent from current main; no staging-history merge was made. The release branch contains a selective nine-file diff only.
- Ported the current preview Forest scene CSS/JS, Forest palette, GitHub popup portal skin/viewport anchoring, and opt-in cricket ambience. Kept the original GitHub trigger stylesheet unchanged; preserved Neon Studio as the default theme and made no D1, Functions, project-binding, domain, DNS, or Cloudflare project-configuration changes.
- Applied explicit prior acceptance constraints: hide the entire top-left edition marker and the Creative Direction dossier in Forest; place the CRM & SQL hanging leaf directly below Linux; leave the preview's owl/scene code and CSS unchanged.
- Source checks: changed JavaScript parses; changed CSS brace checks balance; the release regression test was updated to assert the above constraints. No GitHub Actions or CircleCI jobs were run.
- Browser/visual QA: **BLOCKED / NOT VERIFIED**. Cloudflare Browser Rendering returned HTTP 429 rate limiting. No desktop/mobile screenshots or rendered-layout checks are claimed.
- Production: unchanged. This branch is prepared for review; do not merge or deploy until browser QA is completed and the release is explicitly approved.


## Browser QA update — 24 December 2026

- Recovered live rendering inspection using Cloudflare Browser Run's Kitesurf backend (`browser=kitesurf`, cache bypass); standard backend had previously returned HTTP 429.
- Captured actual preview and restored-live pages at desktop-width (720×480 screenshot viewport) and mobile (390×844). The preview renders the current Forest SVG woodland scene; restored live still renders the older portrait/Forest implementation.
- On the preview, computed mobile document width was 390px at a 390px viewport (no horizontal overflow). The GitHub popup opened with `data-gh-theme=enchanted-forest`, fixed positioning, and mobile bounds x=12..373 within the viewport. Desktop popup bounds x=42..490 within a 1440px viewport.
- Live baseline inspection confirmed the edition marker remains visible (`display:block`) and the older GitHub popup reports `data-gh-theme=neon-studio` after selecting Forest. The preview hides only `.hd-edition-index`; its `.hd-edition` wrapper remains visible. The release CSS now preserves that wrapper and hides the marker plus `.ws29-hero-dossier`.
- A direct Kitesurf run with the complete branch asset payload timed out; Cloudflare Pages also reports `preview_deployments_disabled` for branch deployments. Therefore, the actual release-branch bundle has not yet received a deployed browser pass. Source-preview visual inspection and computed layout checks are verified; branch deployment visual QA remains pending.
- Production is unchanged. Do not promote until the branch can be visually exercised as a deployable preview and the release gate passes.


## Standard browser inspection — Cloudflare Browser Run / Kitesurf

**Required default:** use Cloudflare Browser Run with the **Kitesurf backend** for browser-based inspection, screenshots, DOM evaluation, computed styles, viewport measurements, and interaction checks. Do not default to the standard Browser Rendering backend: it has returned HTTP 429 in prior runs while Kitesurf succeeded.

### Execution profile

- Invoke the connected Cloudflare Browser Run capability and explicitly select `browser: "kitesurf"`.
- Set `cacheTTL: 0` when verifying newly changed preview or production content, so cached content does not masquerade as the current build.
- Navigate with `waitUntil: "domcontentloaded"` and a bounded navigation timeout; use a short, explicit post-navigation wait only when the page needs client-side hydration.
- Set the viewport explicitly for every check. Minimum responsive set: desktop, tablet, 390px mobile, and 320px mobile.
- Capture screenshots and, where relevant, DOM state, computed styles, element bounding boxes, document scroll width, console/runtime errors, and interaction outcomes. Keep screenshots at a practical quality/size so results can be reviewed.
- For popups, menus, overlays, and dialogs, open the actual control and verify visibility, theme/state attributes, viewport anchoring, clipping, and bounds at desktop and mobile sizes.
- Record the exact URL, timestamp, viewport, browser backend, cache setting, result, and any failure for each inspection run.

### Failure and fallback policy

- If Kitesurf returns an error, timeout, or unusable result, retry once with a smaller/targeted inspection (for example, one viewport or one interaction at a time).
- If the retry also fails, report **BLOCKED / NOT VERIFIED** for those checks. Do not claim a visual pass from source inspection, unit tests, a successful build, or screenshots of a different deployment.
- The standard Browser Rendering backend may be tried only as a diagnostic fallback when Kitesurf itself is unavailable; if it is rate-limited (including HTTP 429), return to Kitesurf later rather than repeatedly hammering the standard route.
- Do not use TinyFish. Do not introduce Browserless, Browserbase, paid browser services, paid upgrades, or payment prompts as fallbacks. Keep the workflow Cloudflare-first and free-tier/no-cost.
- Preserve Cloudflare Access and all existing security controls. Use only an already-authorized inspection path; never bypass Access or invent credentials.

### Evidence and release gate

A browser QA record must distinguish:
1. **Source-preview inspection** — confirms what the canonical source preview currently renders.
2. **Candidate-branch inspection** — confirms the exact proposed release branch/build, not merely its source files or the upstream preview.
3. **Production verification** — performed only after explicit owner approval and promotion.

A successful source-preview inspection does not verify a candidate branch that has not been deployed. A candidate branch cannot pass the visual release gate until that exact candidate is served in Kitesurf and the required responsive/interaction checks are completed. Production remains unchanged until explicit approval.


## Candidate preview deployment enabled — 24 December 2026

- Cloudflare Pages project `sudip-das-frontend` previously had `preview_deployment_setting: none`, which caused branch pushes to be skipped. The existing source preview at `https://sudip-das-preview.pages.dev/` was unaffected.
- Enabled preview deployments for the `sudip-das-frontend` Pages project (`preview_deployment_setting: all`) without changing the production branch, production deployment setting, custom domains, D1 bindings, or deployment configurations.
- The previously skipped candidate deployment `b1227bbd-c989-4fef-ad7a-fabe95a1075f` is not retroactively restarted. A new branch commit is required to trigger a fresh candidate preview.
- Production remains on `main` and is unchanged. Candidate preview must be built and inspected with Cloudflare Browser Run/Kitesurf before any promotion.


## Candidate deployment and access check — 24 December 2026

- New candidate preview deployment succeeded: `https://e4648739.sudip-das-frontend.pages.dev/`, deployment ID `e4648739-b2bd-4da8-a404-84cd0371025a`, commit `6cda4271b41b5b12fc8af8a7bd02432db76dec7b`. Cloudflare build and deploy stages both succeeded.
- The first build exposed a stale cache-version assertion in the Forest regression test (it expected CSS v1.1.0 while the candidate index loads v1.2.0). Corrected that assertion and pushed a new commit; the next candidate build passed.
- Kitesurf can reach the candidate host but receives the Cloudflare Access sign-in page. No authenticated Access session/token is available to this browser run. Candidate visual QA is therefore **BLOCKED / NOT VERIFIED**; no Access control was bypassed.
- The existing canonical source preview `https://sudip-das-preview.pages.dev/` remains separate and unchanged. The generated candidate URL is diagnostic/review-only, not a replacement for the canonical source preview.
- Production custom domain and `main` deployment remain unchanged. Do not merge or promote until candidate visual QA can run through an already-authorized Access path.
