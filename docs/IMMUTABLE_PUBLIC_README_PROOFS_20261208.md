# Portfolio: Immutable public README evidence for hiring teams and clients

**Checkpoint:** 2026-12-08 IST · **Scope:** owner-staged Portfolio Preview, not LIVE.

## Source-proof architecture

[PR #157](https://github.com/sudipdasin/sudip-das-frontend/pull/157), merge `8696b8de9048346ebe9657fc52a87d1499bda15e`, supplies a fixed public Git commit for each reviewed project in addition to its Git blob SHA-1. The reviewed README link uses `github.com/sudipdasin/<repository>/blob/<commit>/README.md`. Every link was independently read back **at the exact commit** with the identical README blob reported in the 2026-12-07 public source review:

| Public repository | Immutable commit SHA | README Git blob SHA |
|---|---|---|
| LinWin | `75e365d9e53da99079ef0890a3ea7cc4c4d748d2` | `154ad84418abc72685fe395fb7e5e256578e2802` |
| ivivid | `ee73829d5c63a53dba858c5cfdfbbe793863dae2` | `2189a0381f01f6d899736d8779881d577805addd` |
| tux-steward / SysPulse | `0bdeaf375735aee5d453f46d3e1fd72371ed7619` | `898201512e45f6dfa86f5fa4bf76872a496d9570` |
| animation-studio | `e9775a63788a30531a691a2e73d12fb14a00a97d` | `3c1aab4f34c668a34a6c05485e637b308464957f` |

The first-party source validator refuses mismatched project/commit identity, unknown repositories, off-origin or credential-bearing URLs and malformed blobs. The exact commit links are shown on all four approved Preview evidence cards and included in the side-by-side project comparison, hiring/client/contributor Markdown dossier, safe CSV and plain-text source share. The original mutable `main` README link remains available for visitors wanting newer repository documentation.

## Exact qualification

- Isolated candidate commit `4384e26ec39c6711fed3e6c0a39525c8fdd986e5`, Cloudflare Pages deployment `0ff2631c-85e7-4e60-9b4a-1d1071d475e3`: **SUCCESS, 115/115 Node tests passed, 0 failed**.
- Squash merged `main` commit `8696b8de9048346ebe9657fc52a87d1499bda15e`, exact Cloudflare deployment `be69d2cb-e693-4151-b068-3e05586c7710`: **SUCCESS**.
- Preview source-case script and stylesheet are version `1.5.0`; test suite checks immutable source links, exports, original LIVE separation and mobile wrapping.

## Noncertification and privacy

This is **Git content provenance** only: no claim of independent runtime performance, authenticated visual QA, current product stability or LIVE release readiness. No client API calls, tracking, source fetch, visitor storage, release pointer update, email send, GitHub Actions, CircleCI, TinyFish or paid resource was added. D1 Preview remains `velvet-singularity`, revision `1796627325289`, staged, owner-unapproved; LIVE remains `original`, generation `2` after independent provider readback.
