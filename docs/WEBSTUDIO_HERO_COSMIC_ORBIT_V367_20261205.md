# WebStudio Hero Restoration — v3.67.0 · 2026-12-05

## Owner findings from uploaded screenshots
- `image(20261205-124525).png` (1892×975) and `image(20261205-124546).png` (1897×1003) show both Neon Studio and Cosmic hero columns squeezed within a 1450px max-width while succeeding value bars and cards span substantially more horizontal space.
- Cosmic technology orbit icons and all labels were deliberately hidden in the prior v3.66 repair, although the owner expects professional, legible technology skills around the portrait. Do not hide important artwork as a workaround.

## Root causes and targeted repairs
1. `hero-clarity-v365.css` contained `max-width:1450px!important` and `width:min(1450px,...)` on both themes. Replace with responsive max1760px width and 4.4vw outer gutters matching the downstream content at common desktop widths (1892, 1693).
2. `webstudio-parity.js` created Cosmic badges as anonymous single Unicode symbols, not true icon+label UI. Reuse the existing native SVG glyph and `.ws-orbit-label` generator, but keep other theme behavior unchanged.
3. `hero-clarity-v365.css` v3.66 explicitly set `display:none!important` on every Cosmic badge. Replace with styled transparent violet icon-and-text badges outside the photograph; honor the original professional-skill context.
4. `hero-orbit-geometry-v340.js` clustered three anchors on the right. Distribute the four Cosmic anchors symmetrically at -57/-140/140/57 degrees. Use outer-dock offset so badges do not cover the actual photo.
5. Mobile width <=760px: transform the four labels into a compact 2×2 legend immediately below the portrait, retaining readable glyphs and text; reserve spacing before the ticker. Other themes are unaffected.

## Verification: actual Chromium; no actions
- Candidate assets served as exact browser network replacements over the public production HTML, so the existing JS/plugin/theme infrastructure, CSS precedence and live portrait data were exercised. Loaded revised CSS, webstudio-parity.js, and hero-orbit-geometry.js from the pinned new GitHub branch. A Cloudflare Pages branch preview also built successfully, but its public URL can show Cloudflare Access login without an authenticated session; do not mistake an Access login for a visitor rendering pass.
- **12/12 candidate geometry checks**: Neon Studio and Cosmic across widths 1884, 1693, 1440, 1024, 734, 390px. No badges overlapping the portrait or one another, no out-of-viewport badges or horizontal overflow; four fully labeled Cosmic SVG badges and five preserved Neon badges.
- **28/28 cross-theme regression checks**: all seven site themes at 1892, 1024, 734, 390px. No JS page errors or horizontal overflow. All four Cosmic mobile badges visible; no overlap between mobile legend and following ticker; other themes retained expected theme selection/DOM.
- Visually inspected actual candidate screenshots at 1693px desktop and mobile; further inspected close-up Cosmic orbit with all four visually legible labeled icons outside the portrait.
- Existing production contact mode explicitly remains `window.PORTFOLIO_PREVIEW_MODE=false`; private request submissions are disabled only in the isolated preview branch.
- **Post-deployment gate:** Confirm Cloudflare Pages `main` deployment commit/HTTP, `production-v3.67.0` build marker, actual live Chromium (not injected) at both production aliases; if failing, leave a truthful report and fix/rollback. CSS JS v3.67 cache-busting query parameters must be present.
- GitHub Actions / CircleCI prohibited, not triggered. No new secrets/tokens.

## Scope limitations
These checks cover documented hero and orbit defects and basic theme compatibility. Pixel-level aesthetic sign-off remains with the owner. Unrelated first-paint Neon portrait animation stabilization and full-product back-end acceptance are outside this repair.
