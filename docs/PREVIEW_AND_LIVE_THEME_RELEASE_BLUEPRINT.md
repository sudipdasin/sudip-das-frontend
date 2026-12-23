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


## 8. Verified Cloudflare Pages topology — checked 2026-12-24

The account's Pages project metadata was read directly. Treat the following as the currently observed routing map, not a permanent guarantee; re-check before each release.

| Role | Pages project | Git source / production branch | Hostnames | Observed active deployment |
|---|---|---|---|---|
| Owner-designated personal preview | `sudip-das-preview` | `sudipdasin/sudip-das-frontend` / `staging/personal-preview` | `sudip-das-preview.pages.dev` | Deployment `c5784d48-7f42-4c93-9b4c-c6fe6f3f1dd5`, commit `b544c36e6d1376bbd88f6ee712e9bd0d33d7ad67`, successful 2026-12-23 |
| Personal production | `sudip-das-frontend` | `sudipdasin/sudip-das-frontend` / `main` | `sudip-das-frontend.pages.dev`, `sudipdas.is-a.dev` | Deployment `28bf0162-ea56-4137-a8f2-2071de3ce89d`, commit `70055e58b47f445ee310fd6df202717e0b07744b`, successful 2026-12-23 |
| Additional duplicate live-named project | `sudip-das-frontend-live` | same repository / `main` | `sudip-das-frontend-live.pages.dev` | Separate project; no personal custom domain observed. Do not assume it is the production target. |

The preview project is named `sudip-das-preview` and its Git production branch is `staging/personal-preview`. Cloudflare labels the branch's active deployment environment `production` **inside that separate Pages project**. This is not the personal website's public production environment. Use project identity + domain + branch + commit together; the word `production` alone is ambiguous.

### Preview-deployment setting is a release constraint

At inspection, all three projects had `preview_deployment_setting: none`. The documentation PR branches therefore do not automatically become testable builds on the owner-facing preview URL. The API showed recent pushes to documentation branches as skipped with `preview_deployments_disabled`; these are not successful preview deployments.

Consequences:
- A GitHub PR being open, a commit existing, or a Pages event being queued/skipped does not update the canonical preview.
- The canonical preview URL serves the latest successful deployment of `staging/personal-preview`, not arbitrary PR branches.
- To test a candidate, first reconcile it into the designated staging branch using the approved, reviewed process, then verify a new successful deployment and its exact commit before browser QA.
- Do not enable all branch previews, change project settings, change branches, or modify domains merely to make a PR preview appear. That requires a separate explicit owner decision.
- Do not describe the preview URL as a PR-specific isolated deployment unless its deployment metadata proves that.

### D1 separation observed

The `sudip-das-preview` Pages project has the `WS_DB` binding only. The `sudip-das-frontend` production project has both `WS_DB` and `WS_LIVE_DB`. The source release-state module declares the personal production scope and permits the live release pointer to be read/rendered only on `sudipdas.is-a.dev`. Preserve this separation: preview selection/staging must not mutate the production live pointer or use production-only D1 state.

### Build/deployment facts

Both primary projects currently declare build command `node --test scripts/verify-webstudio-live-release.test.mjs` and root output directory `.`. This is a Cloudflare Pages build gate, not permission to invoke GitHub Actions or CircleCI. Record the actual deployment stages; never infer a passing test run from a skipped or queued deployment.

### Superseded URL note

Older documentation in this repository names `https://sudip-das-frontend.pages.dev/` as the owner-facing preview. That is not the currently designated preview URL. The owner-designated review URL is `https://sudip-das-preview.pages.dev/`; `sudip-das-frontend.pages.dev` is attached to the production Pages project. Retain the latter as a production project hostname, not as the owner review destination.

## 9. Existing immutable WebStudio release mechanism — reuse, do not bypass

The public deployment source already contains a stronger release-integrity design for native WebStudio theme packages. Its source-level contracts and tests establish these mechanisms:

- Immutable package path: `webstudio/immutable/<theme-id>/<html-sha256>/`.
- Package metadata pins theme ID, version, HTML SHA-256, byte length, embedded assets and a non-production package marker.
- Each immutable runtime manifest pins exactly five runtime dependencies by byte length and SHA-256: shader JS, shader CSS, native-plugin JS, native-plugin CSS and the shader catalogue.
- Release identity schema 2 binds the stage revision, package hash, runtime-manifest hash and validated design bundle.
- Public production verifies the active D1 pointer, package manifest, exact HTML bytes/hash and runtime dependencies before rendering. A missing/invalid active pointer leaves the original homepage active; integrity failures must not produce a partial theme overlay.
- The live pointer uses a monotonically increasing generation and immutable version records. Promotion uses a generation-checked pointer update; history records changes and supports selecting a prior immutable version or `original`.
- The public status route reports release identity/integrity state; owner UI must show success only after readback from the public Pages and custom domains.
- Preview and production use distinct D1 bindings. The preview does not mutate the production live pointer.

These are implementation facts recorded in `docs/WEBSTUDIO_LIVE_RELEASE_INTEGRITY_20261207.md`, `shared/live-release-state.mjs`, `shared/personal-release-contract.mjs` and `scripts/verify-webstudio-live-release.test.mjs`. Reuse this verified mechanism where applicable; do not invent a second mutable theme switch/publish path.

### Important boundary

The immutable WebStudio package release mechanism is distinct from ordinary personal-site theme switching. It must not be treated as proof that the Enchanted Forest personal theme selector currently activates correctly. Keep the Forest incident investigation separate, and do not promote a Forest fix based only on the package integrity system passing.

## 10. Documentation branch deployment status

The blueprint PR's branch is not a deployed preview. Cloudflare metadata showed the docs-branch deployment event skipped because preview deployments are disabled. The active preview remains tied to the staging branch commit above. The documentation update changes no live or preview application files; its branch deployment state must not be represented as a successful browser preview.


## 11. Pinned production source observations for Forest — 2026-12-24

Cloudflare metadata identifies the production Pages deployment as commit `70055e58b47f445ee310fd6df202717e0b07744b`. Its public `index.html` blob is `fe4b2a3d5dd0de284b94edf413457045548b449d`.

In that exact source snapshot:
- The body starts with `ws-parity`, `data-theme="neon-studio"` and `data-approved-theme="neon-studio"`.
- The theme selector contains the Forest option; the inline allowlist also contains the stable ID `enchanted-forest`.
- The live approval script runs before the native-world registry. It is guarded by the exact live hostname, non-preview mode and Neon Studio approved base. When no release attributes are already present, it adds the Forest approval/release/world/effect/shader/motion data attributes and injects first-party live effects assets.
- The native registry consumes those release attributes, validates the existing seven-theme selector options and required page IDs, then publishes `window.WebStudioNativeWorlds`.
- The hero display engine constructs its profile table once from the registry and later listens for selector/body-theme changes. The engine is ordered after the registry in the inspected HTML.
- The personal Forest effects and Forest hero renderers require the selected body theme and visible selector value to both equal `enchanted-forest`. The effects layer additionally requires the production approval attributes.
- The bridge synchronizes its host from the native selector/body state and listens to selector and custom theme events.

This is a pinned source chain, not a successful runtime test. The matching incident record contains the exact guards, sequence and the difference from an earlier HTML snapshot. No root cause is confirmed. A browser acceptance record must capture every stage before a Forest change is promoted.
