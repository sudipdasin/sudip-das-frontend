# Preview and LIVE Deployment Separation

## Environment ownership

- LIVE remains on the Cloudflare Pages project `sudip-das-frontend` production environment.
- Production branch: `main`.
- LIVE domain: `sudipdas.is-a.dev`.
- Production D1 bindings: `WS_DB` and `WS_LIVE_DB`.
- Preview branch: `feat/unified-github-project-explorer-20261217`.
- Preview deployments are enabled only for that allow-listed branch.
- Preview D1 bindings remain limited to `WS_DB`; never attach `WS_LIVE_DB` to Preview.

## Operating rules

1. Keep all production settings, domains, DNS records, production bindings, and production deployments unchanged during Preview work.
2. Push Preview changes only to the allow-listed feature branch.
3. Review the resulting Cloudflare Pages deployment as a Preview deployment before merging.
4. Never change the Pages production branch to a feature branch.
5. Never promote a Preview deployment to production without a separate, explicit release instruction.
6. The project apex `sudip-das-frontend.pages.dev` belongs to the Pages project's production deployment. Do not use it as a branch Preview alias while LIVE is hosted by the same Pages project.
7. Use Cloudflare's branch-specific Preview deployment URL for review. It is separate from the production apex and custom LIVE domain.

## Isolation boundary

Cloudflare Pages Preview and Production have separate deployment environments and D1 binding configurations. The Preview environment must not receive production-only bindings or secrets. Any future request to move the exact project apex to Preview requires a separately approved architecture change because it is currently the production alias.

## Current feature scope

The active Preview branch contains the unified Project Explorer and the four approved project evidence entries: DayWrap, SysPulse, LinWin, and animation-studio.
