# Cosmic true-orbit correction — WebStudio v3.69.0

**Date:** 2026-12-05. **Owner screenshot:** `image(20261205-153130).png`. **Scope:** Cosmic theme (`data-theme="design-2"`) only. The owner noted three defects in v3.68: disconnected skill icons, static orbit, oversized labels and icon circles.

## Root causes and fixes

1. `hero-orbit-geometry-v340.js` already calculates exact contact positions on the genuine round outer SVG contour, publishing CSS variables `--orbit-dock-x` and `--orbit-dock-y`. The old Cosmic CSS then translated badges 35–76px away from that actual point and drew unrelated pseudo-element dots/lines. The corrected Cosmic desktop CSS puts the center of each 22px native SVG glyph precisely on the computed contour anchor with left `translate(calc(-100% + 15px),-50%)` and right `translate(-15px,-50%)`; removes fake connectors/nodes.
2. Previous desktop labels used font size 14px and 29px icons inside 50px tall pills, visually overwhelming the ring. Corrected to 10–11.5px labels, 22px glyphs, ~29px high translucent pills, restrained shadows; SVG portrait and ring profile are not changed. Existing mobile 2×2 legend remains properly sized to compensate for the legacy art `zoom:.46`.
3. Existing hero-profile renderer uses `getShapeMotionPolicy`. The Atmosphere **Auto** setting resolves to **Eco**, whose policy sets `animated:false`, making the actual SVG ring and travel stroke static. Enabled **CSS-only** animated dash-offset for Cosmic round profile whenever `data-hero-atmosphere!="off"` and `prefers-reduced-motion:no-preference`; no JS RAF, no particle load, no portrait motion. Explicit atmosphere Off and reduced motion disable it. The existing `hp-perimeter` animation moves a comet along the renderer's track, while `ws-cosmic-orbit-drift` moves the dashed outer ring.

## Real browser gates
- Public HTML with exact new CSS intercepted by Playwright/Chromium, **56/56 PASS** across all seven themes and eight viewport widths: 1897, 1693, 1440, 1024, 820, 734, 390, 360px. For Cosmic, all four labels and icons present; measured center-to-orbit anchor error <=2.7px; no badge/badge collision, viewport overflow or ticker overlap; mobile label bounds remain within their cards. The five other themes remain selectable with no page errors.
- **Actual motion confirmed after rendered frame:** comet stroke offset from -12.3952px to -20.6244px, outer ring offset from -11.8994px to -19.7995px after ~1.3 seconds. Headless Chromium may keep CSS animations *pending* before its first compositor paint; screenshots caused real playback and both offsets advanced. Do not confuse `animation-name` alone with verified movement.
- CSS computed style after explicit atmosphere Off and under `prefers-reduced-motion:reduce` gives `animation-name:none` on both orbit and comet. Portrait is unchanged.
- Cloudflare Pages preview deployment succeeded for commit `8359cc84effe3c40c657b5085a89eb9ceb6dac8e`; owner preview branch has private submission disabled. Production version uses `PORTFOLIO_PREVIEW_MODE=false`, no credentials or API changes.
- GitHub Actions/CircleCI not run; manual Chromium testing only.

## Independent production gate
Verify Cloudflare Pages latest production commit/health; on both the custom domain and Pages alias check `production-v3.69.0`, stylesheet `hero-clarity-v365.css?v=3.69.0`, exact glyph anchor contact and actual movement after paint (not just animationName). Honor reduced motion and Off. Owner final visual acceptance remains separate from automated geometric verification.
