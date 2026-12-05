# Neon Studio / Cosmic — 2026-12-05 preview repair evidence

Owner uploaded two 468×2048 / 471×2048 full-page screenshots showing broken composition, giant near-empty sections, and missing visible Experience/Capabilities/Contact content in both themes. Real portfolio production source pinned at `af3d621ea5409b85ed6f33397118ded691c386bf` (`personal-live-v3.62.1`).

## Repair
- Dedicated new Git branch `fix/neon-cosmic-visual-regression-20261205`, created from the exact current production main commit. Production main and `gh-pages` fictional demo unchanged.
- New last-loaded `neon-cosmic-visual-recovery-v363.css` **only for** `data-theme=neon-studio`, `data-theme=design-2` (Cosmic) and forward-compatible `data-theme=cosmic`.
- Makes required visitor content independent of IntersectionObserver `.reveal.in` entry/scroll; prevents blank offscreen full-page screenshots, no JavaScript needed.
- Normalizes the natural height and section padding of About, Projects, Experience, Capabilities and Contact; tightens heading gaps. Restores experience columns at desktop and one-column at tablet, 4/2/1 capabilities grid responsive.
- Distinct Neon cyan/deep-blue and Cosmic violet/night card palettes, keyboard focus visible.
- Preview setting `PORTFOLIO_PREVIEW_MODE=true`; the existing private request form immediately refuses submissions in preview. `site-release.json` identifies `personal-neon-cosmic-preview-v3.63.0`, **not** a production release.

## Verified
- Source-level/isolated `tinycss2` parsing and HTML/CSS contract tests: **18/18 passed**, zero parse errors.
- Cloudflare Pages project `sudip-das-frontend` is configured for **all branch previews**. Immutable preview deployment of `124a09d02ce94ecfafa00afa7da5cb6d89776050` succeeded at `https://97359689.sudip-das-frontend.pages.dev/` (Cloudflare API status `success`). Earlier preview assets from previous commits also succeeded.
- Cloudflare production Pages project remained tied to `main@af3d621...`; production public `site-release.json` still advertised `personal-live-v3.62.1` in separate HTTP verification.
- No GitHub Actions, CircleCI, TinyFish, Cloudflare zone edit, production merge, App/credential change or paid provider needed.

## Still pending for full acceptance
- A live Chrome/Firefox visual interaction/scroll QA at desktop/tablet/mobile for **both** themes. Available Cloudflare MCP direct Browser Rendering screenshot endpoint returned HTTP 401; a fresh Vercel interactive desktop returned 402 snapshot storage limit, and Playwright headless binary download could not resolve its CDN. Do not claim browser screenshots or measured CLS/overflow/pixel QA passed.
- Owner visual acceptance of `https://97359689.sudip-das-frontend.pages.dev/`, explicit approval for production main, and rollback-backed post-deployment comparison.
- On interactive QA check all sections and anchor navigation in regular scroll and full-page screenshot, also with motion disabled and when restored from browser history. Check runtime form suppression in preview and production contact functionality separately.

## Security/privacy
- No new public personal details, private keys, tokens, contact backend code or LifeSphere source. This is a public static CSS/HTML presentation fix only.
- Original owner screenshots and SHA-256 are referenced in private MasterCI `handover/2026-12-05/ATTACHMENT_INDEX.md`, not copied into public frontend.
