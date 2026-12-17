# WebStudio Preview / LIVE deployment separation — 17 December 2026

This is the project-level deployment boundary for the personal website and WebStudio experience. The canonical detailed workflow is maintained in [PREVIEW-AND-RELEASE-BLUEPRINT.md](PREVIEW-AND-RELEASE-BLUEPRINT.md).

## Owner-facing URLs

- Preview (the only URL to share for review): **https://sudip-das-frontend.pages.dev/**
- LIVE: **https://sudipdas.is-a.dev/**

Do not share deployment-ID hosts, branch aliases, or temporary URLs.

## Deployment topology

- Preview Pages project: `sudip-das-frontend`, production branch `feat/unified-github-project-explorer-20261217`, D1 `WS_DB` only.
- LIVE Pages project: `sudip-das-frontend-live`, production branch `main`, D1 `WS_DB` plus `WS_LIVE_DB`.
- The custom LIVE domain has been associated with the new LIVE project, but Cloudflare reports CNAME missing/pending. No DNS change was made; migration is incomplete.
- The Preview project has a feature-branch deployment, but stable root-hostname routing has not yet been independently verified.

## Release contract

Feature branch → tests and exact-SHA evidence → canonical Preview URL verification → owner review → explicit owner approval → merge to `main` → separate LIVE deployment and domain/integrity verification.

No implicit merge or LIVE promotion. Preview must never mutate the LIVE release pointer. A deployment success is not proof of canonical URL routing or visual acceptance. Mark visual inspection NOT VERIFIED unless a successful authorized browser check is recorded.

## Current review scope

PR #175 is open and unmerged at recorded head `c29c362674ba3d753a92dc91d1f16cb154503293`. It changes the Project Explorer and its public evidence presentation. It does not authorize DNS, LIVE pointer, production binding or publication changes.

**Open gates:** canonical Preview root verification; LIVE custom-domain CNAME/TLS verification; visual acceptance; explicit owner approval before merge/promotion.
