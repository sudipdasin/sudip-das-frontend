## Optional TinyFish and Firecrawl account routing — 2027-01-01

TinyFish and Firecrawl are approved for bounded public-web research and non-conflicting inspection. Select an explicit already-connected account through the tool's `link_id`; check balance/allowance, billing window and scope before metered work. Switch to another already-connected eligible account if needed and recheck. Record sanitized usage receipts; never expose account IDs, emails, tokens, cookies or private user/site data. Bound calls; quotas do not pool. No paid top-ups, auto-reload, upgrades, overages, quota evasion or credential transfer.

**Existing LIVETHEME/Forest route remains binding:** canonical browser screenshots and visual capture use Cloudflare Browser Run with the Kitesurf backend. Do not substitute TinyFish or Firecrawl for this route. They may assist research or non-conflicting checks only. Preserve preview/live separation, exact-source provenance, backup/rollback and explicit production-promotion gates. No live theme changes, deployments or production mutations are authorized by provider availability.

# Preview and LIVE Deployment Separation

## Environment ownership

- LIVE remains on the Cloudflare Pages project `sudip-das-frontend` production environment.
- Production branch: `main`.
- LIVE domain: `sudipdas.is-a.dev`.
- LIVE project production D1 bindings: `WS_DB` and `WS_LIVE_DB`.
- Dedicated Preview project: `sudip-das-preview`.
- Dedicated Preview URL: https://sudip-das-preview.pages.dev/
- Preview project's production branch: `feat/unified-github-project-explorer-20261217`.
- Preview project D1 bindings: `WS_DB` only; never attach `WS_LIVE_DB`.

## Operating rules

1. Keep LIVE's production settings, domain, DNS records, production bindings, and deployments unchanged during Preview work.
2. Push Preview changes only to `feat/unified-github-project-explorer-20261217`.
3. Review changes at https://sudip-das-preview.pages.dev/ before merging.
4. Never change the LIVE Pages production branch to a feature branch.
5. Never promote Preview to LIVE without a separate, explicit release instruction.
6. The Preview project is independently provisioned and owns its own `pages.dev` hostname; no LIVE domain or LIVE project alias is moved.
7. Keep Preview data access limited to `WS_DB`; do not attach production-only bindings or secrets.

## Isolation boundary

The dedicated Preview Pages project is separate from the LIVE Pages project. Its production deployment tracks the approved feature branch and has only the non-LIVE `WS_DB` binding. The LIVE project continues to track `main` and retains its own production configuration, including `WS_LIVE_DB`.

## Current feature scope

The active Preview branch contains the unified Project Explorer and the four approved project evidence entries: DayWrap, SysPulse, LinWin, and animation-studio.
