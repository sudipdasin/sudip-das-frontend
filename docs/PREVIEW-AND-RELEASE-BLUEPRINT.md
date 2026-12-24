# Preview and Release Blueprint — Sudip Das Personal Website

**Status:** Owner-review workflow; Preview and LIVE are separated at the Cloudflare Pages project level. LIVE promotion remains approval-gated.  
**Last updated:** 17 December 2026

## Canonical destinations

The one and only user-facing website Preview URL is:

**https://sudip-das-frontend.pages.dev/**

The owner-designated LIVE domain is:

**https://sudipdas.is-a.dev/**

Always share only the exact Preview URL above for review, without tracking parameters. Never share deployment-ID URLs, branch aliases, or temporary build URLs with the owner. They are internal diagnostics only. Never append `utm_source=chatgpt.com`.

## Current Cloudflare project separation

| Role | Cloudflare Pages project | Production branch | D1 bindings |
|---|---|---|---|
| Preview | `sudip-das-frontend` | `feat/unified-github-project-explorer-20261217` | `WS_DB` only |
| LIVE | `sudip-das-frontend-live` | `main` | `WS_DB` and `WS_LIVE_DB` |

### Preview project

- The original `sudip-das-frontend` Pages project is now assigned to the approved feature branch for Preview.
- Its configured production and preview D1 binding sets were reconciled to `WS_DB` only; `WS_LIVE_DB` is not part of this project's intended Preview configuration.
- The owner-facing Preview URL remains exactly `https://sudip-das-frontend.pages.dev/`.
- A feature-branch deployment was created, but Cloudflare metadata had not yet confirmed that the stable root Pages hostname was serving the intended deployment/commit. **Do not announce the Preview update as available until the canonical URL is directly checked.**
- A successful deployment-ID endpoint does not prove the root URL has updated. Do not substitute a generated URL.

### Separate LIVE project

- A new Pages project, `sudip-das-frontend-live`, was created and connected to the same GitHub repository with production branch `main`.
- Its intended production bindings are `WS_DB` and `WS_LIVE_DB`.
- An initial deployment from `main` succeeded.
- The custom domain `sudipdas.is-a.dev` was detached from the original Pages project and associated with the new LIVE project.
- Cloudflare reported the custom-domain association as pending because the required CNAME record was not set. No DNS change was made.
- Therefore the LIVE domain migration is **not complete or verified**. Do not claim the custom domain is serving from the new LIVE project until DNS/CNAME, TLS and served content are checked.

## Required deployment and review flow

1. Develop on a named feature branch and keep the work in a reviewable PR.
2. Keep the Preview Pages project on the approved feature branch and isolated to `WS_DB`.
3. Run the project's authorized tests and record the exact source commit. Test evidence is not visual acceptance.
4. Inspect the canonical Preview URL itself and verify that it serves the expected commit/content. If it does not, stop and diagnose Pages routing, canonical alias, cache, Access and deployment state. Never offer a different URL.
5. Complete desktop, tablet, 390px mobile and 320px mobile visual/interaction checks. If authorized browser inspection is blocked or rate-limited, record visual QA as **BLOCKED / NOT VERIFIED**.
6. Keep the separate LIVE Pages project tracking `main`. Preview work must not mutate `WS_LIVE_DB`, the LIVE release pointer, DNS, domains, or production Access.
7. Do not merge the feature PR, change the LIVE project, or publish to the custom domain without explicit owner approval.
8. After approval, verify the merged `main` commit, LIVE deployment, custom-domain CNAME/TLS, release integrity and rollback path. Preserve the previous known-good LIVE deployment.

## Safety and access rules

- Keep Cloudflare Access protection intact; use only already-authorized inspection paths.
- Never expose tokens, credentials, private repositories, or secret values in source, logs, artifacts, chat or public documentation.
- Keep public Project Explorer data limited to public GitHub repositories and approved public evidence.
- A successful build/deployment does not prove that the canonical hostname serves that deployment.
- Keep build/test, deployment, DNS/TLS, browser/visual and owner-approval evidence as separate facts.
- Cloudflare is the hosting target for this project. Do not silently move it to Vercel or introduce another hosting provider.
- No unapproved GitHub Actions/CircleCI dispatch, automatic retry, or unattended publication.

## Current review record — 17 December 2026

- Project Explorer PR: [#175](https://github.com/sudipdasin/sudip-das-frontend/pull/175), open and unmerged.
- PR branch: `feat/unified-github-project-explorer-20261217`.
- Recorded PR head: `c29c362674ba3d753a92dc91d1f16cb154503293`.
- The PR restores one Project Explorer action in the original hero action row and integrates the four public README evidence dossiers under PROJECT EVIDENCE / 04.
- The PR does not authorize LIVE publication or DNS changes.
- Canonical Preview root verification: **PENDING / NOT VERIFIED** at this record.
- LIVE custom-domain migration: **PENDING DNS/CNAME**.
- Browser visual acceptance for the current PR: **NOT VERIFIED**.
- LIVE promotion: **NOT APPROVED**.

## Change control

Any change to the canonical Preview URL, Pages project mapping, production branch, D1 bindings, custom domain, DNS, Access policy or promotion process must be reflected in this document and the relevant PR description in the same change. Verify the canonical Preview URL before telling the owner that an update is ready for review.
