# Portfolio — private inquiry clipboard race hardening

**Checkpoint:** 2026-12-07 · **Visitor scope:** D1-staged Preview only · **LIVE content/release:** unchanged

## Verified implementation

- [PR #151](https://github.com/sudipdasin/sudip-das-frontend/pull/151), exact squash merge `a067edaf0f686f63da666cde99cb012d039029ef`.
- Exact isolated Cloudflare Pages candidate `dcb4aa60044ec913930ce943ddb783bdb2c97812`, deployment `58df3138-d198-47dd-816a-9fc5b2ae7f6c`, SUCCESS with **109/109 automated tests passed** (Cloudflare build logs).
- Exact merged `main` Cloudflare Pages deployment `4340fcb0-f575-4041-87c0-47157e394750`: SUCCESS.
- `personal-preview-opportunity-brief-v1.js` rev 1.2.0 changes only the staged Preview-local inquiry. On every change/reset a local epoch invalidates the current brief, clears its text and disables copy, download and email. Delayed clipboard grant/denial cannot revive an old draft or overwrite the changed/cleared status. A visitor explicitly builds and reviews their draft, and keyboard focus enters the generated local preview.
- Three new regression tests cover (1) late success after editing, (2) late denial after reset, and (3) active denial leading to manual local copy without navigation.
- The isolated early candidates with 3/109 failing tests were rejected; the cause was test fixtures missing a required inquiry purpose, not an approval or publication bypass. The fixture was fixed and exact final build fully passed.
- Original public `index.html`, source project facts, WebStudio D1 release pointer, existing contact email and LIVE hostname are unchanged. No telemetry, visitor storage, automatic send, data collection, GitHub Actions, CircleCI, TinyFish or paid service.

## Acceptance boundaries

The browser-copy async source tests execute under the configured Cloudflare build gate. They do not certify physical desktop/mobile pixel quality or authenticated owner interactions. A real visitor opening their email client remains an explicit action and cannot be confused with server-side submission. Owner Preview `velvet-singularity` rev `1796627325289` remains `staged` and unapproved; LIVE `original`, generation `2`, verified from separate Cloudflare D1 readback after the merge.
