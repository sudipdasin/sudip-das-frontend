# Preview and Release Blueprint — Sudip Das Personal Website

**Status:** Owner-review workflow; preview only until explicit approval.
**Last verified:** 16 December 2026

## Canonical review URL

The one and only user-facing website preview/review URL is:

**https://sudip-das-preview.pages.dev/**

Always share this exact URL, without tracking parameters. Do not send deployment-ID URLs (for example, `<deployment-id>.sudip-das-frontend.pages.dev`), branch aliases, or temporary build URLs as the review link. Those are diagnostic deployment endpoints, not the canonical review destination. Never append `utm_source=chatgpt.com`.

The owner has explicitly identified the root Pages URL above as the preview where the newly imported WebStudio themes are visible. It supersedes earlier assistant-shared deployment-ID URLs as the review link.

## Important Cloudflare configuration reconciliation

Cloudflare Pages API metadata inspected on 16 December 2026 reported the following historical state (superseded by the 2026-12-24 topology record below):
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
7. If Browser Rendering is rate-limited or receives the Access login page, mark visual QA **BLOCKED / NOT VERIFIED**. Do not claim screenshots, computed-style checks, or visual inspection were completed.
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


## Superseding topology verification — 2026-12-24

The older project mapping and canonical URL text above is historical and must not be used for current release routing. Current Cloudflare Pages metadata confirms:
- Owner preview: `sudip-das-preview.pages.dev`, project `sudip-das-preview`, source branch `staging/personal-preview`.
- Production: `sudipdas.is-a.dev`, project `sudip-das-frontend`, source branch `main`.
- Both projects have automatic preview deployments disabled. A PR branch push is not a preview deployment; the Pages API reports such events skipped with `preview_deployments_disabled`.
- The preview project's deployment is labelled `production` within that distinct Pages project. Do not interpret that environment label as personal live production.
- Verify exact project, branch, deployment ID and commit SHA before every review. Full current facts are in `docs/PREVIEW_AND_LIVE_THEME_RELEASE_BLUEPRINT.md`.

This addendum supersedes any contradictory URL or project mapping above. Keep the historical note for audit history; do not delete it without preserving provenance.
