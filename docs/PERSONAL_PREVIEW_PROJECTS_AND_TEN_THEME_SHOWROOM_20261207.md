# Personal preview: project controls and all 10 original theme designs — 2026-12-07

## Screenshot diagnosis
The owner's actual 1735×666 screenshot of the Projects section shows three full-width, redundant project status/filter layers: native "4 of 4 projects shown", Five Engine "4 / 4 · Projects shown", and Experience "Project pathways · Showing 4 of 4 projects". The screenshot also shows a cyan filter-container edge and dark green outer area conflicting with Velvet Singularity's plum/pink styling.

## Implemented repair
Only on the official personal PREVIEW, the new personal-preview-gallery-link-v1.css suppresses the two duplicate panels and keeps the original functional discovery search, one discipline selector, sorting, Clear filters and the sole accessible live status. For a selected Velvet preview it uses matching plum/pink project background and borders. Original portfolio index.html, all legacy shared presentation engines, and the LIVE theme pointer remain untouched. A preview-only compact gallery link is injected above the hero by shared/owner-host-preview-state.mjs.

## Ten original packages and ten native personal-site theme choices
The ten original standalone packages remain immutable in webstudio/complete-themes/<id>/index.html, with ten pinned SHA-256 package manifests and a first-party ten-entry catalog. The personal homepage PREVIEW now has a separate D1 allowlist table, ws_owner_theme_preview_catalog_v1, containing all ten exact package hashes with preview-only approval. The one-at-a-time CAS-governed D1 release+selector pair still selects the initial homepage theme and its optional world/shader/effect configuration (currently Velvet Singularity). The visitor Theme Manager can now locally switch among all ten D1-allowlisted native adapters without writing D1 or changing the staged default. Each adapter re-skins the preserved personal portfolio DOM: navigation, hero composition, section surfaces, projects, experience, capabilities, private access, contact, footer and controls. The currently staged theme retains its owner-selected SVG world; other selected themes apply their native hero composition and CSS effects without changing the staged world. No visitor selection approves LIVE.

The new read-only https://sudip-das-frontend.pages.dev/preview-themes showroom lists all ten packages and previews one standalone original at a time in a bounded iframe, with desktop/tablet/mobile viewing widths and explicit Open full theme links. Only the exact designated HTTPS PREVIEW hostname can serve the function; LIVE hostname is HTTP 404. Writes receive HTTP 405. Theme IDs are allowlisted; arbitrary URL query IDs are rejected. The selected D1 homepage stage is separately labeled; it is NOT changed by browsing. No secrets, external runtime imports, D1 writes, automatic owner staging or live release publication.

Included themes: Cosmic Aurora, Noir Atelier, Prism Tide, Kinetic Pop, Emerald Sanctuary, Holo Future, Aether Canvas, Enchanted Forest, Chrono Bloom, Velvet Singularity.

## Tests and operator links
Cloudflare Pages preview branch deployment 88ec9d86-6286-4591-9369-a7f6abdeb930 at commit 1484396654d5185ca32f80db03e051bf38d765ca passed 45/45 Node tests and Cloudflare Worker compiled / Pages assets published. Added tests verify the ten manifests, D1 read-only separation, original portfolio HTML isolation, forbidden LIVE/POST requests, URL injection rejection, responsive showroom and duplicate filter suppression.

Personal homepage PREVIEW: https://sudip-das-frontend.pages.dev/
All ten original theme showroom: https://sudip-das-frontend.pages.dev/preview-themes
Owner Release Composer: https://webstudio-v2.webstudio-admin.pages.dev/admin/theme-workshop.html#manager-release
LIVE: https://sudipdas.is-a.dev/

This deployment proves source and automated test acceptance; it is not an independently authenticated post-fix browser pixel certification. Previous Cloudflare Browser Rendering 429 has not been bypassed. Do not claim the full theme packages and original preserved native portfolio overlay are the same product.

MasterCI fleet standing policy 1.0.0, governance overlay revision 0. No paid services, GitHub Actions, CircleCI, TinyFish, new credentials, or live D1 mutations. Owner LIVE publication confirmation remains distinct.
