# Owner-defined website destinations — 7 December 2026

**Authoritative owner mapping (supersedes earlier ChatGPT guesses)**

- Official preview: **https://sudip-das-frontend.pages.dev/**
- Official live: **https://sudipdas.is-a.dev/**
- `preview-personalweb.sudip-das-frontend.pages.dev` is an earlier internal branch alias, **not** an owner-designated preview URL. Do not present it as one.

## Current factual infrastructure
Both hostnames currently resolve to the **same Cloudflare Pages project** (`sudip-das-frontend`) and its `main` production branch, so they are *not* independent deployment artifacts today. Cloudflare Pages currently binds `WS_LIVE_DB` in **production**, and `WS_DB` only in **preview**. Do not claim hostname separation is operational until the protected host-routing PR is accepted, a deployment is completed and both actual URLs have been independently inspected.

## Protected implementation (this PR; do not auto-merge)
The same static native portfolio is the immutable source for both hosts. Host-specific Pages Functions route:

- **Pages root:** the read-only `WS_DB` stage selector from the existing WebStudio staging database. Adds only the staged native theme to the original selector; sets `window.PORTFOLIO_PREVIEW_MODE=true` before the original deferred scripts; returns `X-Robots-Tag: noindex`; leaves the original default, Quick Hub, sections and profile intact. Missing or inconsistent staging leaves the *safe preview* of the original portfolio; does not read `WS_LIVE_DB`.
- **Custom root:** original live site with `WS_LIVE_DB` pointer and immutable native-theme verification. If the pointer is `original`, the original HTML bytes are served unchanged. Does not read staging `WS_DB`.
- **Live status API:** only `sudipdas.is-a.dev` may respond; the Pages preview returns HTTP 403.
- Live owner Access approval/publish/rollback remain **separate from preview staging**, controlled in WebStudio's independent live controller; never publish a theme as part of this PR.

## Required gated rollout
1. Verify Cloudflare Pages automated test build for this PR and independent source review; no GitHub Actions or CircleCI.
2. Back up and compare existing Cloudflare Pages production configuration, project source SHA and both domains.
3. **After owner acceptance of this routing change**, add the existing preview D1 binding `WS_DB` (use the existing preview database ID obtained from the private Cloudflare project configuration) *alongside* existing `WS_LIVE_DB` in the Pages project's **production environment**. Never remove or overwrite `WS_LIVE_DB`, source/branch, domains or visitor credentials.
4. **After owner acceptance**, merge this protected PR to `main`, causing a real production build on the shared Pages project. No staged theme D1 pointer is changed and no theme receives live approval.
5. Validate both real hostnames with the owner session: Pages preview must carry preview-only markers and must never report a live release; custom live must remain byte-identical to its original document, with the original selected/default theme, navigation, details, Quick Hub and controls. Confirm separate browser desktop/mobile interactions.
6. If anything fails, restore the previously verified Pages production deployment and bindings, while preserving live `original` pointer, generation 2, and all immutable release history.

**No production routing migration or environment-binding change is authorized merely by creating this draft PR.** The owner's separate production acceptance gate remains mandatory.
