## Optional TinyFish and Firecrawl account routing — 2027-01-01

TinyFish and Firecrawl are approved for bounded public-web research and non-conflicting inspection. Select an explicit already-connected account through the tool's `link_id`; check balance/allowance, billing window and scope before metered work. Switch to another already-connected eligible account if needed and recheck. Record sanitized usage receipts; never expose account IDs, emails, tokens, cookies or private user/site data. Bound calls; quotas do not pool. No paid top-ups, auto-reload, upgrades, overages, quota evasion or credential transfer.

**Existing LIVETHEME/Forest route remains binding:** canonical browser screenshots and visual capture use Cloudflare Browser Run with the Kitesurf backend. Do not substitute TinyFish or Firecrawl for this route. They may assist research or non-conflicting checks only. Preserve preview/live separation, exact-source provenance, backup/rollback and explicit production-promotion gates. No live theme changes, deployments or production mutations are authorized by provider availability.

# Sudip Das — Public Personal Portfolio Deployment

> **CI PAUSED — OWNER MANUAL QA (24 Nov 2026):** GitHub Actions and CircleCI usage are exhausted. Automated hosted CI and release jobs are disabled by default; do not run them. Preview feedback/screenshots and explicitly executed local/source checks are the current verification path. No change is considered browser-verified until manually tested. See [Manual CI policy](docs/MANUAL_CI_MODE_2026-11-24.md).

This public branch contains only approved static website assets, a non-secret CircleCI integrity configuration, and public release metadata. See [Preview and Release Blueprint](docs/PREVIEW-AND-RELEASE-BLUEPRINT.md) for the single canonical owner-review URL and preview-versus-production safeguards. The development source of truth is the **private** `sudipdasin/sudip-das-profile` repository. Public browser CSS, HTML and JavaScript are necessarily visible to website visitors; never put proprietary server logic, vault records, authentication secrets or credentials in client assets.

- Real personal portfolio: `https://sudipdas.is-a.dev/` (Cloudflare Pages target: `sudip-das-frontend.pages.dev`)
- Independent fictional WebStudio demo: `gh-pages` branch of this repository
- CI mode: **manual owner verification only**; CircleCI/GitHub Actions exhausted, workflow jobs disabled by default. Cloudflare Pages Git deployment is separate from CI.
- Rollback branch: `backup/pre-personal-static-private-source-cutover-20261122`

Deployment requires the Cloudflare Pages project to follow the **correct Git repository and `main` branch**, using the repository root as the output directory and no development build command. If it is instead connected to the private source repository, use `node scripts/build.mjs` with `dist/` output and authorized non-secret `TURNSTILE_SITE_KEY`/`PUBLIC_API_BASE` build variables; do not switch repository or DNS without reviewing the Cloudflare project configuration.

`site-release.json` is a public, non-secret release fingerprint. This branch deliberately does not contain developer tests, Workers source, LifeSphere modules, or private CI credentials.
