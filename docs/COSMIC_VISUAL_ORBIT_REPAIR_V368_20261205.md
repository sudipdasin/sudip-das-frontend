# Cosmic-only hero visual correction — v3.68.0

Date: 2026-12-05. Target: production `sudipdas.is-a.dev`. Scope: **Cosmic** (`data-theme="design-2"`) only; maintain Neon Studio and five other themes.

## Owner reference
Latest attached `image(20261205-150353).png` (719×606). The four technology badges were technically restored by v3.67, but appeared as separate UI pills detached from the orbital portrait; lettering and circular ring still needed refinement.

## Verified root causes and repairs
- `hero-clarity-v365.css` Cosmic badge typography was overly small, disconnected, and generic. Refined translucent violet badges, increased label clarity and strengthened native SVG ring contrast without changing the photograph or portrait shape.
- Badges were positioned outside the photograph for face clearance. Added short luminous connecting segments terminating at the **portrait rim** with small orbit nodes. The first implementation allowed connectors to cross the face: corrected to 12–13px segments and offset nodes; compare with core bounds to keep portrait unobscured.
- At mobile widths `hero-art` uses CSS `zoom: .46` from existing site layout; a nominal 10px label rendered ~6px high and `Creative technology` escaped its pill. Increased mobile chip/icon font dimensions proportionally and enabled flex shrink + balanced two-line word wrapping, with reserved space before the ticker.
- During a theme switch, badges can briefly appear before the profile/geometry renderer has assigned `data-orbit-dock`. Scoped `visibility:hidden` to undocked Cosmic badges only; docking reveals all four. All other theme selections retain the original behavior.

## Test gates
- On real public production HTML with **the candidate CSS supplied via browser routing**, Chromium tested 7 themes × 7 widths (1897, 1693, 1440, 1024, 734, 390, 360), **49/49 passed**.
- Cosmic assertions: four real labeled SVG icons, visible labels fully inside badges, no badge/picture or badge/badge overlap, no horizontal overflow, no ticker collision on mobile, and connector/node pseudoelements visible at desktop widths. Wait for `data-hero-profile=round` plus four assigned `data-orbit-dock` values before settled-state checks.
- A separate immediate first-paint check confirmed the transient unpositioned initial state, motivating the hide-until-docked guard.
- Candidate preview deployment with Cloudflare Pages succeeded; Access-protected preview may redirect unauthenticated testers.
- No new tokens, no GitHub Actions/CircleCI, no backend or private contact flow changes. Production `PORTFOLIO_PREVIEW_MODE=false`.

## Release gate
Before claiming live success, verify Pages production deployment commit, both public domains' `production-v3.68.0` marker and cache-busted CSS, plus independent Chromium on both live URLs without injecting candidate CSS. Owner visual/aesthetic approval remains distinct from browser geometry tests.
