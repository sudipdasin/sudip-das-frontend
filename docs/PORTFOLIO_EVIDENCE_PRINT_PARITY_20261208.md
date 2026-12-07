# Portfolio — filtered evidence and printable review parity

**Checkpoint:** 2026-12-08 IST (provider build on 2026-12-07 UTC) · **Scope:** staged Portfolio Preview.

## Exact source and Cloudflare qualification

- Implementation [PR #153](https://github.com/sudipdasin/sudip-das-frontend/pull/153), squash merge `590ed6f153e3a6847155623ead3a853fd7d6c410`.
- Candidate source `bcf6ecc9eab01eb2cc7b5c4f2957e66759108ae8`, Cloudflare deployment `dbb18a00-b0c6-4ba6-acad-9d6cc556fbda` **SUCCESS**, **109/109** configured Node tests passed. Exact merged `main` Cloudflare deployment `126167e5-d2e1-4b00-9df4-e8bd1178fa75`: **SUCCESS**.
- The public evidence explorer now provides a browser-only, live-status **no matching projects** message when no reviewed README-backed project matches a visitor's query. Reset hides the empty state and restores all approved cards.
- Print/Save as PDF explicitly hides cards marked `hidden` and prints only visible evidence, with print rules preserving project limits and source provenance. It never auto-prints; the visitor must click the existing Print / Save as PDF control.
- Staged-only script and stylesheet revisions advanced to `1.3.0`. Existing query caps and no-storage/no-telemetry behavior retained. Desktop/touch design and forced-colors empty-state controls documented.
- Actual browser viewport/pixel acceptance was **not** performed by the synthetic/source regression tests. No screenshots, production theme approval, email send, subscription, provider installation or public source claims were added.

## Release separation

The unmodified LIVE portfolio `index.html` still follows the independent WebStudio production pointer. Cloudflare D1 owner Preview: `velvet-singularity`, revision `1796627325289`, staged and unapproved; LIVE: `original`, generation `2`, checked independently after feature merge. Human CI and free-only constraints retained.
