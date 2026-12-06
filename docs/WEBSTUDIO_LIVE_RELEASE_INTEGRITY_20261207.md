# WebStudio live release safety gate · 2026-12-07

The public homepage stays on its original portfolio unless the owner explicitly activates an approved, verified original WebStudio theme through the separate WebStudio Release Composer. No GitHub Actions or CircleCI.

## Safeguards
- The theme HTML is stored in its own immutable `webstudio/immutable/<theme>/<html-sha>/index.html` and has a first-party `package.json` with its SHA-256.
- Its five exact native runtime dependencies are stored **inside the same immutable directory**, together with `runtime-manifest.json`, which pins SHA-256 and byte length of shader JS, shader CSS, native plugin JS/CSS, and the complete original shader catalog. The immutable shader JS loads its matching local shader catalog, never a mutable global shader URL.
- The active D1 release ID includes the exact stage revision, selected theme/effect/world/plugin/element bundle, HTML SHA-256 **and runtime manifest SHA-256**. The source and live site use the same canonical release-ID schema 2.
- Public live Pages Functions recheck the release record, exact theme HTML and all 5 pinned runtime assets before rendering; failures serve the original homepage, never a partial overlay.
- Owner publication `/api/personal-live` validates Cloudflare Access, same-origin POST, a specific reviewed staged revision, the independent complete-preview receipt, production static HTML checksum, and all five immutable asset hashes before advancing an atomic generation-checked D1 pointer.
- Every change appends a history event. Rollback selects any recorded immutable release (up to the interface's current 200-item listing) or `original` and checks destination manifest. Old packages are never deleted.
- The read-only `/api/webstudio-live-status` confirms both the active release ID and complete SHA-256, native dependencies and pointer generation. Owner UI displays success only after exact readback of the public Pages and custom domains.
- The separate D1 database `webstudio_personal_live_releases` is bound to personal **production** for read-only functions and to owner-only WebStudio preview for controlled publication. The personal preview never mutates the live pointer.
- Production Pages build runs `node --test scripts/verify-webstudio-live-release.test.mjs`. A failed integrity test prevents the new production deployment.
- The existing original homepage and all customer-oriented theme package assets remain intact.

## Acceptance
Cloudflare Pages deployment + full integrity tests must pass. No actual theme should be published without the owner's explicit preview review and live confirmation. An HTTP 401 from Cloudflare Browser Rendering currently prevents an independent screenshot-based visual check; do not report visual certification without it.

## Review and recovery
WebStudio Release Composer: `https://webstudio-v2.webstudio-admin.pages.dev/admin/theme-workshop.html#theme-collection`
Production: `https://sudipdas.is-a.dev/`
Personal staging: `https://preview-personalweb.sudip-das-frontend.pages.dev/`
Rollback original: `original` in the same Release Composer.
