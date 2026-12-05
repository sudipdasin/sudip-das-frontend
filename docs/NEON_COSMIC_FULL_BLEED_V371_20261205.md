# Neon/Cosmic background continuity — v3.71.0 (2026-12-05)

## Symptom
Owner reports the static backdrop and dynamic atmosphere missing across the right half of Neon Studio and Cosmic on production. Previous styles distribute decorative layers between a responsive `.wrap.hero` and a theme-specific art column; multiple overrides position decor relative to the constrained hero rather than the viewport.

## Intervention
- Added `neon-cosmic-full-bleed-v371.css` as the final stylesheet; only `data-theme="neon-studio"` or `data-theme="design-2"` may match.
- Full-viewport `.theme-scene` centered on the viewport with `width:100vw`, allowing current SVG reference backgrounds to fill left and right halves.
- Full-viewport opaque colored `::before` layer and full-viewport legacy moving trace `::after`; ensured the portrait, text and controls remain above passive decoration.
- Preserve existing v3.70 Cosmic SVG orbit renderer, photograph, 7 theme choices, production visitor/backend flags and reduced-motion/forced-colors fallbacks.

## Verification / limitations
- Source-only verification: 11 of 11 deterministic assertions passed (scoping, full viewport coverage, layer presence, stylesheet order, version marker, static safety, CSS block balance).
- Cloudflare account and Pages deployment v3.70 were independently read: production on `main` at commit `e331fa35679e2bd143f680d357b10413b71b9960` succeeded.
- Attempt to request Cloudflare Browser Rendering screenshot and rendered HTML returned access approval refusal; request not repeated. **No new screenshots captured.**
- Browser visual comparison, responsive overflow, animation continuity, user-approved aesthetic and two-domain HTTP content parity are **NOT YET VERIFIED**. Do not call them passed.
- No hosted GitHub Actions, CircleCI or TinyFish used. No secrets, DNS, Worker, D1, vault records, or backend logic modified.

## Acceptance matrix to complete when browser endpoint becomes available
Desktop 1440×900 and mobile 390×844 screenshots for Neon and Cosmic, then check visible full-width background all the way to the right edge, static with atmosphere Off, moving light with motion enabled, no horizontal overflow, seven-theme switch containment, and a reduced-motion comparison. Owner artistic acceptance remains explicit.

## Rollback
Revert this focused change (the v3.71 stylesheet link + CSS + metadata) to production merge `e331fa35` while preserving every pre-existing v3.70 asset. Never force-push or erase older releases.
