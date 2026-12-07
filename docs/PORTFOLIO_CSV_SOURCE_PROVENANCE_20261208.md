# Public evidence: safe recruiter/client CSV, clipboard concurrency and source readback

**Checkpoint:** 2026-12-08 IST (Cloudflare logs 2026-12-07 UTC). Scope: staged Preview only.

## Qualifying evidence

- Feature [PR #155](https://github.com/sudipdasin/sudip-das-frontend/pull/155), squash merge `8b5e80f4a1c6aa51893dd7de312b9dd41fe9058e`.
- Exact isolated candidate `5b51ecf971b6dab812fd8eac789b1226fc447d14`, Cloudflare Pages deployment `ae2e9ec3-9886-4791-94e5-07f745f3e766`, **SUCCESS**; provider logs: **114 tests, 114 passed, zero failed**.
- Exact merged-main Cloudflare Pages deployment `03c57f82-d81b-4b29-81dd-c97e2983f3e9`, **SUCCESS**. No assertion that this separately proves signed-in owner visual behavior.

## Implemented capabilities

1. **Audience-specific CSV evidence:** one explicit visitor click exports 1–3 selected publicly documented projects. Rows include the review lens, stage, technology, README facts, current limitations, source URLs, exact reviewed Git blob SHA, source review date, and explicit `no` flags for independent runtime and LIVE release certification. UTF-8 RFC 4180-like double-quoted rows use CRLF line endings; spreadsheet-leading formula characters are escaped as inert text.
2. **Source-copy concurrency safety:** a local epoch invalidates any pending clipboard resolve/reject when a visitor changes audience, selected projects, search filter, or clears the selection. Late results cannot falsely certify a copy, re-open a private fallback, or override the newer selection status. The current clipboard denial still offers manually selectable local source text.
3. **Regression and presentation:** five tests for CSV identity, click-gated download, stale success, stale rejection, and active manual-copy fallback. Preview script and stylesheet version `1.4.0`. Added forced-colors keyboard focus for CSV control.

## Independent public source fingerprints

Fresh `main/README.md` Git blob readbacks agree with curated source pins: LinWin `154ad84418abc72685fe395fb7e5e256578e2802`; iVivid `2189a0381f01f6d899736d8779881d577805addd`; Tux Steward `898201512e45f6dfa86f5fa4bf76872a496d9570`; Animation Studio `3c1aab4f34c668a34a6c05485e637b308464957f`. These are exact public README snapshots, not release or feature-runtime certifications.

## Release boundary

The standalone LIVE `index.html` is unchanged by the feature PR. No user tracking, visitor data persistence, remote source fetch, provider setup, email transmission, production theme approval or LIVE D1 mutation was added. D1 Preview `velvet-singularity`, revision `1796627325289`, remains staged and unapproved; LIVE pointer remains `original`, generation `2`. Browser screenshot acceptance remains independent.
