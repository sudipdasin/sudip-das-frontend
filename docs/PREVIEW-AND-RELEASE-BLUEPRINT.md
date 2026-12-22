# Preview and Release Blueprint — Sudip Das Personal Website

**Effective date:** 22 December 2026  
**Model:** Production-faithful staging with explicit, reviewed promotion.

## Canonical URLs

- **Only owner-facing preview:** https://sudip-das-preview.pages.dev/
- **Published live website:** https://sudipdas.is-a.dev/

Do not substitute deployment-ID URLs, branch aliases, WebStudio previews, or the live site's Pages origin for the canonical preview URL.

## Repository and Cloudflare project boundaries

Both Pages projects use the public repository sudipdasin/sudip-das-frontend, but they have independent deployment targets:

| Purpose | Cloudflare Pages project | Branch | Public URL |
|---|---|---|---|
| Live production | sudip-das-frontend | main | https://sudipdas.is-a.dev/ |
| Personal staging | sudip-das-preview | staging/personal-preview | https://sudip-das-preview.pages.dev/ |

The dedicated preview project is configured to deploy only its staging production branch; automatic preview-branch deployments are disabled. The live project must remain on main. Do not change the live project's branch, custom domain, DNS, Access policy, build configuration, secrets, or bindings as part of preview work.

The staging branch was created from the live main baseline commit 35e649671d453dfdb212699f9f923a1bfca37a84. The previous experimental branch recovery/enchanted-forest-stable-baseline-20261222 is preserved and is 326 commits ahead of main; it is not the new staging baseline and must not be merged wholesale. Any desired work from that branch must be reviewed and selectively ported.

## Baseline parity requirement

At initialization, staging must match the live main baseline in routes, content, assets, styling, scripts, interactions, responsive behavior, accessibility and metadata. Compare against the exact live deployment commit, not merely the current branch name. A code-level branch match is not visual verification; the canonical URL must be checked after deployment.

## Data and secrets isolation

- The dedicated preview project currently has the WS_DB binding only; the live project has WS_DB plus production-only WS_LIVE_DB.
- Cloudflare readback confirms both projects currently reference the same WS_DB D1 resource ID (`87cd6668-d8ec-448a-ae07-464cc85f8fd9`). The absence of WS_LIVE_DB in preview is useful separation, but the shared WS_DB means the environments are not fully database-isolated.
- Code inspection of all current personal-site Pages Functions (`functions/index.js`, `functions/preview-themes.js`, and `functions/api/webstudio-live-status.js`) confirms preview reads only preview-scoped rows from WS_DB using SELECT; the preview path contains no D1 write operation. This is application-level read-only behavior, not storage-level isolation because the D1 resource ID is shared. Preserve the preview scope predicate and SELECT-only contract with regression tests. Do not add preview writes, destructive migrations or seed jobs against the shared binding. Any future write requirement needs an isolated storage design and explicit review.
- Never attach WS_LIVE_DB, production secrets, production credentials, or production-only data to the preview project.
- Read back Cloudflare project configuration after any binding change. Never infer isolation from project names alone.

## Development workflow

1. Start from staging/personal-preview, which is initialized from the exact live main baseline.
2. Make all personal-site experiments and improvements on staging/personal-preview or a short-lived branch based on it. Never edit main for preview-only work.
3. Deploy only to the dedicated sudip-das-preview Pages project.
4. Verify that the canonical preview root URL serves the intended staging commit. Generated deployment URLs are diagnostics only.
5. Record source/build tests separately from browser/visual QA. Do not call a change visually verified without actually inspecting the canonical URL.
6. Keep the live site unchanged while the owner reviews preview work.

## Promotion to live

Promotion is a separate, deliberate release:

1. Compare staging with live main and isolate only the owner-approved files/commits. Do not merge the full staging branch blindly.
2. Review the exact diff for content, assets, scripts, privacy, security, production data and binding implications.
3. Run available source/build checks and visual QA at desktop, tablet, 390px mobile and 320px mobile.
4. Prepare a narrow PR or equivalent reviewable release commit targeting main. Do not merge or deploy until the owner explicitly approves that release.
5. Preserve the pre-release live commit and deployment as rollback evidence.
6. After approval, verify the live custom domain and record the resulting commit/deployment. Preview remains a staging environment and is not automatically synchronized from live.

## WebStudio boundary

WebStudio is a separate product/workspace. Its editor UI, branding, gallery, customer demo, generated-site preview and private workspace data must not be copied into the personal website unless explicitly requested. WebStudio-generated personal-site changes may be exported as source changes to staging, then reviewed and selectively promoted under this blueprint. WebStudio does not own the personal site's live release process.

## CI and tooling constraints

Use free, already-authorized Cloudflare/GitHub source operations and manual/source-level verification. Do not enable or run GitHub Actions or CircleCI unless separately approved; do not use TinyFish. A successful Cloudflare Pages build does not prove visual correctness. Do not create paid resources, request payment details, or expose secrets in client code.

## Current implementation record — 22 December 2026

- Dedicated Pages project: sudip-das-preview.
- Source repository: sudipdasin/sudip-das-frontend.
- Preview production branch readback: staging/personal-preview.
- Preview deployment target: production environment of the dedicated preview Pages project, mapped to the canonical preview hostname.
- Preview configuration readback: WS_DB only; no WS_LIVE_DB binding present.
- Live project and custom domain were not modified.
- Prior experimental branch recovery/enchanted-forest-stable-baseline-20261222 remains preserved separately.
- New staging deployment must complete and canonical-root parity must be visually verified before claiming staging is ready. If that verification is blocked, mark it NOT VERIFIED.


## Verified baseline checkpoint — 22 December 2026

- Live main baseline: `35e649671d453dfdb212699f9f923a1bfca37a84`.
- Staging branch head: `8e6d67f906ae4d695bf4e05ef7c7e761aac1a28d`.
- Git compare: staging is two commits ahead, zero behind; changed files are only `README.md` and `docs/PREVIEW-AND-RELEASE-BLUEPRINT.md`. Thus the website source files match the live baseline at this checkpoint.
- Preview Cloudflare deployment: `b6d6c5c2-4bfa-4068-a0a3-69b83a126980`; build and deploy stages both succeeded. The dedicated project's configured domain is `sudip-das-preview.pages.dev`.
- Live Pages project remains on `main` with `sudipdas.is-a.dev`; no live project settings or production deployment were changed by this staging setup.
- This proves source-baseline parity and deployment success, not rendered visual parity. Desktop/mobile browser inspection at the canonical preview URL is still NOT VERIFIED until performed and recorded.
