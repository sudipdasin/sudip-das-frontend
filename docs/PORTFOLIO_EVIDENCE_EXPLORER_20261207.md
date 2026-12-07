# Portfolio evidence explorer and professional first-screen review

**Checkpoint:** 2026-12-07 · **Deployment scope:** staged Preview assets on Cloudflare Pages · **LIVE publication:** not performed.

## Verified implementation

| Feature | Source / evidence |
| --- | --- |
| Source-grounded search | `personal-preview-source-cases-v1.js`, `personal-preview-source-cases-v1.css` |
| In-browser reset / selected comparison invalidation | Search only approved CASE_STUDIES strings; no external search requests, query persistence or hidden selection exports |
| Audience Markdown dossier | `shared/public-case-study-evidence.mjs`: `buildCaseMarkdownDossier` for hiring/client/contributor; original Git blob fingerprint, README source, limitations and explicit non-certification |
| Click-to-download | Browser-generated UTF-8 `.md`; no auto download, telemetry, storage or submission |
| Mobile and keyboard | 45px targets, wrapped controls, live status, forced-colors focus, reduced-motion preserved |
| Immediate visitor pathways | `shared/owner-host-preview-state.mjs`: staged-only first-screen links to verified technical evidence and optional local inquiry |
| Regression | `scripts/verify-preview-source-cases.test.mjs` and `scripts/verify-owner-host-routing.test.mjs`; production HTML unchanged |

### Exact deployment evidence

- [Portfolio PR #148](https://github.com/sudipdasin/sudip-das-frontend/pull/148), squash merge `bc6c98b16e22568eff35cc1ad14f83a6864779a4`. Isolated candidate `3f196fb0a3598a2e9a643a494bfc2c0f06207130`, Cloudflare deployment `12a57e6f-ddcb-44b9-ad45-9a47b58fb6d6`, **105/105 tests passed**. Merged main deployment `44c58af5-657f-493a-9114-28c26296d281`, SUCCESS.
- [Portfolio PR #149](https://github.com/sudipdasin/sudip-das-frontend/pull/149), squash merge `34167123f3d3ea5c973eaf2ad2eca0b81bc6a2aa`. Isolated candidate `ec58ca74e7aa9dfd41a4a24d705d9c5f559e671c`, Cloudflare deployment `84c3851f-a129-4558-86ac-905ea226e19b`, **106/106 tests passed**. Exact merged-main deployment `6e9844a2-45d0-4eb4-8e4e-ee538bd75e73`, **SUCCESS; 106/106 tests passed**.
- All four GitHub `main/README.md` Git blob identities independently read back unchanged: LinWin `154ad84418abc72685fe395fb7e5e256578e2802`, iVivid `2189a0381f01f6d899736d8779881d577805addd`, Tux Steward `898201512e45f6dfa86f5fa4bf76872a496d9570`, Animation Studio `3c1aab4f34c668a34a6c05485e637b308464957f`.

## Release/acceptance separation

Cloudflare's full Node tests confirm source and simulated-DOM contracts, not real pixel/viewport, owner-login interactions or hiring outcomes. In the owner Preview, Velvet Singularity remains staged pending independent approval. Original LIVE release is a separate immutable pointer. `index.html` is unchanged in both implementation PRs; the new navigation and evidence surface are restricted to the actual D1-backed Pages Preview host and valid staging. No GitHub Actions, CircleCI, TinyFish, new paid provider, automatic mail or analytics were used. Do not infer a LIVE release or screenshot acceptance from these builds.

## Operator review

- [Read-only Portfolio Preview](https://sudip-das-frontend.pages.dev/?theme=velvet-singularity)
- [Protected WebStudio Design Manager](https://webstudio-v2.webstudio-admin.pages.dev/admin/theme-workshop.html#theme-designer)
