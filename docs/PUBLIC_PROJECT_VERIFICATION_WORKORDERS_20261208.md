# Public portfolio — source-pinned independent project verification

**2026-12-08 IST · owner Preview only.** Hiring teams, prospective clients and open-source reviewers can now prepare an independent verification work order for one to three public projects without trusting unverified claims.

## Implementation checkpoint

- Portfolio [PR #159](https://github.com/sudipdasin/sudip-das-frontend/pull/159), squash merge `af6e2296206e6c4b611b82273e383834b975f293`, staged Preview only.
- Exact source candidate `86e26355d0155d0b348cd8c99e9e647818dfb896` was tested by Cloudflare Pages deployment `01b11274-2811-4d61-940e-bae1f771520d`: **117 tests, 117 pass, 0 fail**. A prior candidate intentionally failed (missing verification helper in the isolated UI test fixture); that test was repaired before merging. No false pass claimed.
- Source modules: `shared/public-case-study-evidence.mjs`, `personal-preview-source-cases-v1.js`, `scripts/verify-preview-source-cases.test.mjs`, `shared/owner-host-preview-state.mjs`; feature cache version **v1.6.0**.
- The visitor selects up to three already-published source-backed public project cards and a reader path (hiring, client, contributor), then presses **Download independent verification checklist**. A local Markdown file includes exact immutable README Git URL, verified reviewed commit, README blob, documented limitations and six **NOT PERFORMED** steps: pinned README review, current documentation comparison, independent build, functional exercise, responsive/a11y check and licensing check. No local storage, network query or contact submission occurs as a result of this download.
- This is a **review plan**, not a completed test certificate. The plan always reports `independentRuntimeVerified:false`, `ownerVisualAccepted:false`, `releaseReadinessCertified:false`, `commercialOutcomesVerified:false`, `visitorDataSaved:false` and each check `NOT_PERFORMED`. The caller cannot set approvals through a public API.

## Release boundary

The source-backed case-study centre exists on the separate `sudip-das-frontend.pages.dev` **staged Cloudflare Preview only**, with `PORTFOLIO_PREVIEW_MODE` and Preview-only DOM gates. Public LIVE custom domain `sudipdas.is-a.dev` remains the original release and is not changed or promoted by this feature. All user data and report creation stay local to the browser; no new Vercel, paid services, GitHub Actions, CircleCI, TinyFish or third-party browser accounts.

Real authenticated screenshot QA remains a separate Cloudflare Browser Run gate. The owner may use the existing WebStudio local PNG comparison capability during the free-tier Browser Run cooldown without claiming real-page current render verification.
