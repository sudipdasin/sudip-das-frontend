# Unified GitHub Project Explorer — 2026-12-17

## Decision

Restore one hero-action-row **Project Explorer** entry point beside the professional introduction and one project catalogue panel. The panel is the only project discovery surface in the owner-designated Pages preview. Do not reintroduce independent shortlist, project-gallery/story-carousel, or visitor-hub project lists.

## Catalogue source

- Read-only GitHub public API: `GET https://api.github.com/users/sudipdasin/repos?type=owner&sort=updated&per_page=100&page=N`.
- Enumerate pages until fewer than 100 results are returned (bounded to ten pages).
- Validate repository owner, repository slug and canonical `https://github.com/sudipdasin/<repo>` URL before rendering.
- Private repositories are never returned by this unauthenticated public endpoint; the client also rejects any row marked private or owned by another account.
- Forks and archived public repositories remain included and are labelled rather than silently omitted.
- Search, discipline filters, sorting and refresh run locally in the panel. A ten-minute session-only cache is optional; no analytics or visitor tracking is used.
- If the GitHub API is unavailable, one combined fallback catalogue is assembled from the existing approved featured entries plus any missing evidence-source repositories.

## PROJECT EVIDENCE / 04

The four existing reviewed README dossiers in `shared/public-case-study-evidence.mjs` are joined to the matching repository entry by canonical GitHub repository URL. They are not rendered as a second project grid.

The four dossier identities remain source-pinned:
- LinWin
- iVivid
- SysPulse / Tux Steward (the dossier's source repository is `tux-steward`)
- Animation Studio

Each matching entry exposes the existing hiring, client and contributor evidence lenses, documented limitations, repository and README links, immutable reviewed README URL, commit SHA, blob SHA, review dates and the source-only/non-certification notice.

## Preview and LIVE boundary

- The only owner-designated Preview URL is `https://sudip-das-frontend.pages.dev/`.
- The Explorer trigger is visible on that exact apex Pages host, in the original hero action row beside the professional introduction.
- Branch-specific deployment URLs are not user-facing Preview URLs.
- The custom LIVE domain `sudipdas.is-a.dev` does not show the Explorer button.
- On the designated Preview host, the old featured grid is hidden while the unified Explorer is active; the existing grid remains the LIVE fallback and remains available if the preview script does not initialize.
- No production HTML, production D1 pointer, DNS, Access policy, or LIVE release state is modified.
- No credentials, private repository access, write APIs, user profile mutations, or automated publishing are introduced.

## Verification

The new regression suite is imported into the existing Cloudflare Pages build command:
`node --test scripts/verify-webstudio-live-release.test.mjs`.

Latest qualified Preview deployment:
- PR: [#175](https://github.com/sudipdasin/sudip-das-frontend/pull/175)
- Branch: `feat/unified-github-project-explorer-20261217`
- Commit at qualification: `c0ae152947bc04f39da9d12efe457b0218ae0547`
- Deployment: `13ab852e-369c-445a-8a9f-438fbca3226d`
- Owner-designated Preview URL: https://sudip-das-frontend.pages.dev/
- Cloudflare Pages build: **130 passed, 0 failed**; deployment stage SUCCESS.

Actual owner-authenticated browser and pixel-level visual acceptance remains pending. A successful source build is not a visual approval or production-release authorization.
