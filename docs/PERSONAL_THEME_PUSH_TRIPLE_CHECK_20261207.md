# Personal theme push — triple-checked compatibility and scene fidelity · 2026-12-07

## Exact user requirement
Any of the ten owner-approved WebStudio themes must be stageable through the one protected Theme Manager, visible in the personal preview's theme selector, carry its requested design/layout/color/world/effect/shader/motion, and preserve the existing user's personal data, panels, links, tools and permissions.

## Independent parts — never conflate
1. **Original portable full theme showroom:** All ten original standalone HTML packages are browsable at https://sudip-das-frontend.pages.dev/preview-themes. These packages preserve their original complete **standalone** DOM and appearance; by themselves they do **not** embed or automatically migrate the owner's existing portfolio DOM and private panels.
2. **Native portfolio theme preview:** Only one D1-approved theme at a time is added to the existing original seven theme choices on https://sudip-das-frontend.pages.dev/. The existing original personal website HTML is preserved, with original user data, portrait, project cards, contact/private-access panels, navigation and first-party plugin scripts. Ten adapted theme-specific layouts and colors are defined in personal-native-worlds-v1.css (not the standalone HTML).
3. **LIVE:** https://sudipdas.is-a.dev/ uses a separate D1 release pointer and two owner confirmations; preview pushes and read-only showroom interactions never authorize LIVE.

## Defect found by triple-check and repair
The native portfolio preview already passed the owner-approved backgroundId as a data attribute, but no renderer actually consumed the chosen original WebStudio SVG scene. The selected background was NOT visually applied. This repair extracts exactly the **33 original SVG worlds** from the ten immutable, first-party standalone packages to static public paths under webstudio/native-preview-worlds/<theme>/<world>.svg. Each extracted SVG is an exact source copy (verified in build tests); scripts, external URLs, active elements and foreignObject are rejected. The alias 'scene' maps to each original theme's first source world. No original packages were modified.

The new personal-native-preview-world-v1.js is injected ONLY into the official selected-stage preview, not the original LIVE HTML. It preloads the exact allowlisted world SVG, places a noninteractive decorative layer behind all original portfolio content and controls, records applied/loading/unavailable state, and removes it on theme changes. The existing first-party shader draws over the SVG layer; content and panels stay above both. The world artwork is genuine original, but is not a copy of the standalone theme's full animated theater/DOM. New preview-only CSS adds layering and keeps input/panel pointer events intact.

The selected preview's verified bundle now also carries a read-only plugin and element inventory in HTML data attributes. These do not install new plugins or inject arbitrary HTML. Existing five shipped personal-site plugin modules remain under their previous activation/visitor safety controls; all fifteen element kinds are an approved schema inventory, not fifteen dynamically generated new UI components.

## Triple verification matrix
- Source catalog: 10 themes, 33 theme-specific world choices, exact original-package SVG content and paths, validated enum IDs.
- Preview D1 readback: one stage+selector pair, same revision and ID, reject mismatch; the original static HTML and key user/panel markers remain in *all 10 x 3 representative world scenarios*.
- Browser-adapter unit simulation: every one of the 10 themes with its default scene and alternative world loads the exact first-party SVG path, adds only a pointer-events-none background, and removes it on switching back to another theme. Shader, original data and plugin scripts are not replaced.
- All tests are in scripts/verify-native-ten-theme-world-panel-matrix.test.mjs and the existing Cloudflare Pages Node build gate.
- Separate owner staging API test (WebStudio repo): exercises 43 successive authorized, revision-checked pushes (10 defaults + all 33 original worlds) and validates atomic double-row readback, all selected effects/shaders/motion, elements/plugins list, and absence of live approval. This is simulated D1, NOT 43 actual Cloudflare stage mutations. No production/previews D1 state was changed during tests.

## Honest remaining limits
- A full standalone design's DOM, specialized bespoke components, all backdrop animations, advanced shader behavior, plugin-specific interactive modules and effects are **not guaranteed** to be reproduced identically inside the preserved native personal shell. The native version is an **adaptation** with theme-specific layout and colors, now with original selected world artwork.
- WebGL2 shaders depend on real browser GPU support; the previously reviewed Obsidian Glass has a bounded static Canvas2D fallback, not full animation equivalence. Other shader presets may be unavailable on some browsers.
- Five existing personal site plugin modules remain included. Merely listing them in the release inventory does not mean every standalone-theme-specific plugin or every new asset/widget has been transplanted or functionally certified.
- Static HTML and unit tests demonstrate no replacement of the original user data/panels, but not that every control remains visibly positioned or usable under all viewport combinations. Actual owner-browser desktop/mobile interaction tests and visual screenshots remain pending because public retrieval and Cloudflare Browser Rendering quota are unavailable.

## Source/deploy/rollback
Portfolio base main 8f3108d1bf22652787ec19330ba9cc8cba9fcd97; release from feature branch fix/personal-theme-world-fidelity-matrix-20261207. No source edits to index.html, standalone packages, LIVE D1 or owner approval APIs. Earlier live pointer original generation 2. Maintain earlier successful Cloudflare main deployment as rollback. Free-only Cloudflare, Human CI, no GitHub Actions/CircleCI/TinyFish, no new secret, no auto theme/live publication.

Do not represent native portfolio appearance as a pixel-identical standalone site. Every operator-facing success claim must distinguish source/asset integrity, actual stage receipt, browser/world/shader runtime and owner visual acceptance.


## One-click staged open and honest local health report

After the owner stages any one of the ten supported themes, the PREVIEW homepage now contains **Show staged design** linking to `https://sudip-das-frontend.pages.dev/?theme=<verified-id>`. The server accepts an explicit auto-open only when a **single** theme query value equals the *current* D1-verified staged ID; a stale ID, duplicate ID, unknown ID or missing stage never activates a nonauthorized theme. The narrow, first-party `personal-preview-staged-open-v1.js` waits for the complete original page and all deferred theme-engine listeners before dispatching the visitor selector's existing `change` event once. It makes no D1, local-storage, production-publish or plugin mutations and does not replace the user's default/live homepage HTML.

A compact, collapsible **Preview health** panel in the preview banner reports actual browser DOM presence for the six critical source panels, currently selected stage, original WebStudio world asset state (`loading/applied/unavailable/inactive`), shader mode (`rendered` true WebGL2, `rendered-fallback` static Canvas2D, `unavailable`), and **declared** plugin/element inventory counts. These signals never claim visual screenshot perfection or fully operational standalone-theme plugins. Dynamic status updates are local MutationObserver/selector events with no tracking, network or persistent state; diagnostic fields are read-only and preview-host-only.

Build gate `scripts/verify-staged-direct-open.test.mjs` checks the exact D1 stage gate, duplicate query rejection, DOM preservation, one-time selector event, runtime status and absence of persistence/network APIs. It joins the existing 49/49 original-world and data-panel checks. The exact validated branch deployment `dedd5825-6431-4ff6-b541-258155ecd458` was **SUCCESS with 52/52 tests**. A post-merge Cloudflare main deployment, independent owner-authenticated browser click test, pixel screenshots and individual plugin runtime acceptance remain separate final gates.
