# Personal-site preview integration and live theme release blueprint

**Recorded:** 2026-12-24 (Asia/Kolkata)  
**Status:** GOVERNANCE BASELINE — verify branch/deployment provenance and browser acceptance for each release.  
**Owner-designated preview URL:** https://sudip-das-preview.pages.dev/  
**Production URL:** https://sudipdas.is-a.dev/

## 1. Preview is the integration environment, not production

The personal-site preview is the mandatory place to integrate and test:
- Themes authored directly in the personal-site preview.
- Themes adapted from private WebStudio source.
- Theme registry, selector, CSS, assets, renderer and engine changes.

Do not promote a theme based on a WebStudio screenshot, a source-only test, a successful asset fetch or an unverified preview build. Confirm the preview's actual deployed source commit and environment before testing. The URL is owner-designated; its exact Cloudflare branch/project mapping must be independently verified rather than inferred.

## 2. Preview integration requirements

For each incoming theme:
- Keep a stable theme ID and versioned manifest.
- Record origin repository, exact source commit, assets, fonts, licence and adapter version.
- Keep styles scoped and runtime isolated; avoid global CSS and unremovable event listeners.
- Adapt to the personal website's real DOM and engine APIs. Do not copy the WebStudio demo application, editor chrome, fictional content, gallery, or plugin UI.
- Verify activation through the visible selector and synchronization of selector/body state.
- Verify reload, persistence, switching away/back and clean-session default.
- Check renderer/registry/engine/bridge state, console and network errors, mobile and desktop layouts, accessibility and performance.
- Regression-test every existing theme and core site sections.

## 3. Preview-to-live promotion

A preview change becomes eligible for production only after:
1. The exact preview source commit and deployed artifact are identified.
2. Real-browser acceptance is complete and recorded.
3. Existing themes and site functions pass regression.
4. The owner reviews the preview and explicitly approves the exact theme ID/version and commit.
5. The production change is scoped to the approved commit/files and excludes unrelated preview-only or WebStudio-only material.
6. A previous known-good production deployment/commit is retained for rollback.

Promotion is a deliberate separate release. No automatic preview sync, no direct WebStudio-to-live route, no silent merge, and no production change during preview investigation.

## 4. Protected design decisions

- Neon Studio remains the default for a clean session.
- The owner-approved Editorial theme is protected; see `docs/EDITORIAL_STYLE_FREEZE_2026-11-23.md`. Do not replace it with WebStudio Editorial or another design without explicit approval.
- Preserve all existing themes and switching behavior.
- Keep the personal website distinct from WebStudio. No WebStudio-specific branding, editor UI, fictional content, preview/gallery, or plugin controls may be introduced unless specifically requested.
- Treat Enchanted Forest's top-left label change as separate from the Forest activation incident.

## 5. Evidence and release status vocabulary

Every release record must distinguish:
- **Source implemented**
- **Preview deployed**
- **Preview browser verified**
- **Owner approved**
- **Production deployed**
- **Production browser verified**

Never infer a later state from an earlier one. Record source SHA, preview deployment ID, browser/version, viewport, date/time, exact interactions, screenshots, console exceptions, network failures, production deployment ID and rollback reference.

If the browser cannot be used, label the relevant gate **BLOCKED / NOT VERIFIED**. Do not claim success from static inspection.

## 6. Rollback and incident handling

Preserve a coherent prior production release. Roll back the matching HTML/CSS/JS/assets/manifest set together if activation, rendering, switching, persistence or regression fails. Record the incident and verify the restored live site.

For Forest activation work, read and append to `docs/ENCHANTED_FOREST_THEME_FAILURE_INVESTIGATION_2026-12-24.md` in the private source repository. Do not apply speculative changes while root cause is unconfirmed.

## 7. Operational constraints

- Private development source remains distinct from public deployment artifacts.
- Never publish credentials, private data or development-only controls.
- No GitHub Actions or CircleCI runs under current owner restrictions; no TinyFish.
- Do not trigger paid upgrades, usage-based services or payment prompts.
- Documentation updates are separate from application code changes and do not themselves authorize a deployment.
