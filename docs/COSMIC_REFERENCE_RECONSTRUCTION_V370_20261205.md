# Cosmic reference-first reconstruction — v3.70.0
Date: 2026-12-05 · Scope: **Cosmic theme only** (`data-theme="design-2"`).

## Mandate
The owner explicitly requested implementing the previously generated glossy Cosmic orbital *reference image* in the **actual live URL**, not providing another picture. The source image was a design target, NOT a replacement for the functional website.

## Implementation
- New `cosmic-reference-reconstruction-v370.js` creates an authentic browser SVG orbital layer, reads the current real portrait core coordinates and actual scale, and recalculates ring center and radius on responsive layout changes. The portrait is the existing `sudip-das-portrait.jpg` rather than a generated replacement.
- An independent spacious outer cyan/violet orbit, multiple inner circles, comet light tracks, magenta/cyan portrait rims and three starlight accents are native vector objects, never a baked static generated image. CSS animates dash offsets along actual SVG circles; no JavaScript animation loop or additional runtime services.
- Four existing technology skills reuse `webstudio-parity.js` SVG icons and semantic text: CRM & SQL, Linux tools, Systems, Creative technology. At desktop widths their circular glyph centers rest on measured outer orbit positions; labels extend outside the ring with subtle underline accents. At <=760px the labels move to a proportionate two-column legend below the portrait.
- Adds a functional/responsive bold nameplate "Sudip Das — Technology builder"; hides the old Cosmic-specific caption, preserving caption in other themes.
- `cosmic-reference-reconstruction-v370.css` applies only under Cosmic theme and uses a hard display fallback to hide its added layers whenever any other theme is active. `cosmic-reference-reconstruction-v370.js` synchronously clears its theme state on selection changes. The old photo, original links, contact backend, theme selector, language selector, and other six theme appearances remain unchanged.
- Honors Atmosphere Off, `prefers-reduced-motion`, and forced-colors. New motion is CSS-only and has no dependency on premium hosted rendering.
- HTML includes cache-busted v3.70 assets; production contact flag stays `PORTFOLIO_PREVIEW_MODE=false`. Private requests disabled only in the separate preview source.

## Human CI and visual review
- Real Chromium with the new CSS and JS injected into the genuine live DOM, screenshot observed at 1440px desktop and 390px phone. Both captured views contain the new large luminous ring, real photograph, circular skill markers, and nameplate.
- 10/10 tests: Cosmic and Neon Studio at widths 1897, 1440, 1024, 734 and 390px. All checked layout containment, no horizontal scroll, Cosmic stage present, and complete stage removal on Neon.
- 21/21 additional checks: all seven themes at widths 1440, 820, 390px; no cross-theme visual leakage, errors or viewport overflow.
- An initial switching regression was found and fixed *before* release using synchronous cleanup + independent CSS hard isolation. A cramped title plaque was moved away from the next section; southeast label wraps before crossing the viewport.
- Cloudflare Pages feature-preview latest build succeeded. Preview submission mode is disabled.
- Before claiming production acceptance, independently verify actual production main build plus both public aliases, their v3.70 marker and loaded CSS/JS assets, and real animation after compositor paint with Off/reduced-motion safeguards.

GitHub Actions and CircleCI were not run. No new credentials or access privileges added. Owner's final subjective artistic approval remains separate from automated UI tests.
