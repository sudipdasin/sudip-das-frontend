# Sudip Das — Public Personal Portfolio Deployment

> **CI PAUSED — OWNER MANUAL QA (24 Nov 2026):** GitHub Actions and CircleCI usage are exhausted. Automated hosted CI and release jobs are disabled by default; do not run them. Preview feedback/screenshots and explicitly executed local/source checks are the current verification path. No change is considered browser-verified until manually tested. See [Manual CI policy](docs/MANUAL_CI_MODE_2026-11-24.md).

This public branch contains only approved static website assets, a non-secret CircleCI integrity configuration, and public release metadata. See [Preview and Release Blueprint](docs/PREVIEW-AND-RELEASE-BLUEPRINT.md) for the canonical staging URL, source parity baseline, data isolation and explicit promotion safeguards. For the complete Enchanted Forest preview-to-live replacement procedure, recall keyword **LIVEFOREST** and read [docs/LIVEFOREST.md](docs/LIVEFOREST.md). The public personal website deployment source is this repository; the dedicated preview project uses the separate `staging/personal-preview` branch. The private profile workspace remains a distinct source/workspace and is not the Pages preview target. Public browser CSS, HTML and JavaScript are necessarily visible to website visitors; never put proprietary server logic, vault records, authentication secrets or credentials in client assets.

- Real personal portfolio: `https://sudipdas.is-a.dev/` (Cloudflare Pages target: `sudip-das-frontend.pages.dev`)
- Independent fictional WebStudio demo: `gh-pages` branch of this repository
- CI mode: **manual owner verification only**; CircleCI/GitHub Actions exhausted, workflow jobs disabled by default. Cloudflare Pages Git deployment is separate from CI.
- Rollback branch: `backup/pre-personal-static-private-source-cutover-20261122`

Deployment requires the Cloudflare Pages project to follow the **correct Git repository and `main` branch**, using the repository root as the output directory and no development build command. If it is instead connected to the private source repository, use `node scripts/build.mjs` with `dist/` output and authorized non-secret `TURNSTILE_SITE_KEY`/`PUBLIC_API_BASE` build variables; do not switch repository or DNS without reviewing the Cloudflare project configuration.

`site-release.json` is a public, non-secret release fingerprint. This branch deliberately does not contain developer tests, Workers source, LifeSphere modules, or private CI credentials.


## Canonical staging behavior

The canonical root at https://sudip-das-preview.pages.dev/ serves the original personal website asset response by default, matching the live site's current original-homepage state. WebStudio's optional diagnostic overlay and theme showroom require the explicit `studio-preview=1` opt-in and are not part of the canonical personal site. Preview-only changes belong on `staging/personal-preview`; production remains `main` and requires narrow reviewed promotion plus explicit owner approval. See [Preview and Release Blueprint](docs/PREVIEW-AND-RELEASE-BLUEPRINT.md).