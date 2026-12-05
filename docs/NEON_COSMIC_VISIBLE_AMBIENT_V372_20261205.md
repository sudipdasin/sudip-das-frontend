# Neon Studio + Cosmic: visible atmosphere root-cause repair (v3.72.0)
Date: 2026-12-05 · Branch: `fix/neon-cosmic-visible-atmosphere-v372-20261205`

## Owner defect
Live website retains the same apparent half-background defect after v3.71. Owner screenshot captured using v3.70 query displays a night-blue photographic horizon, mountain band, theme controls and portrait, but shows an overwhelmingly uniform treatment in portions of the page.

## Verified source diagnosis
`webstudio-visual-port.css` declares `body[data-theme] .theme-scene { z-index:-2; opacity:.32 }`. The static `main>.hero::before` pseudo-element also has `z-index:-2`, and the later v3.71 CSS *only resized* the theme-scene to full viewport width; it did **not** raise its z-index or opacity. Therefore enlarging it did not guarantee the scene was visually on top of the separate opaque backing layer. The 3.71 intervention fixed geometric extent but not paint visibility.

## New correction
`neon-cosmic-visible-atmosphere-v372.css`, loaded after v3.71:
- Neon and Cosmic only: `theme-scene` is `z-index:1; opacity:1`, with selected existing genuine SVG theme image given explicit opacity; other themes unchanged
- Native CSS gradient lights on *both* left and right areas of the full-viewport scene; lightweight animate-only pseudo elements (no JavaScript loop/service)
- Photo, technology orbit, copy and controls remain above decoration; decorative elements cannot capture pointer interactions
- Atmospheric animation stops in Off/Eco, `data-ws-motion=off`, reduced motion; forced-colors hides scene
- Existing v3.70 portrait, 7 theme choices and visitor read-only backend configuration untouched

## QA evidence and acceptance
- **16/16 source-level checks passed:** reproduced original CSS root cause; cascade order; viewport geometry retained; corrected paint order; theme image selection; left/right light coverage; 3 keyframe groups; disabled modes; reduced motion; forced colors; scoped theme selectors; pointer inertness; valid block nesting; production backend flags; build marker; no external dependencies; no privileged controls
- Cloudflare browser screenshot/content endpoints **refused authorization** in the previous chat; current invocation deliberately did not re-request. **No new production screenshots captured.**
- **Pending live verification:** 1440x900 and 390x844 actual production captures of Neon and Cosmic, static right-edge fill, animated paint in Auto/Balanced, no overflow, disabled-motion behavior, cross-theme isolation, contact/navigation functioning
- Owner subjective visual acceptance is not implied by CI, source checks, or successful Cloudflare deploy
- GitHub Actions and CircleCI were not triggered

## Rollback
Revert the v3.72 stylesheet link and file to confirmed v3.71 production commit `fd51e2c5c373edfdc1069713d22eaa9e88e486fa`, without affecting `e331fa35` v3.70 Cosmic art or other site data. No force push or DNS changes.
