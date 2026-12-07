# Obsidian Glass native preview — GPU-less Canvas2D fallback (2026-12-07)

## Scope and compatibility
- Only `https://sudip-das-frontend.pages.dev/`, only the D1-staged and visitor-selected `velvet-singularity` when `shaderId=obsidian-glass`. Does not run on the owner's LIVE domain `https://sudipdas.is-a.dev/`; the live `original` release pointer is unchanged.
- The original reviewed `obsidian-glass` GLSL fragment has no time dependency. If the browser rejects `canvas.getContext('webgl2')`, one **static** Canvas2D image renders the same bounded 640×360 fragment mathematics (including bottom-left to top-left coordinate flip). It is never described as a WebGL2 draw: `data-ws-preview-shader-status=rendered-fallback` and `data-ws-preview-shader-backend=canvas2d-static` explicitly identify the downgrade.
- Fallback checks the complete exact canonical fragment string from `webstudio/v4-stage-shaders.json` before drawing, fails closed on source drift, and does not request new assets or load external code. Other shader IDs retain the existing native atmosphere if WebGL2 is unavailable. On switching away from Velvet, the shader canvas and backend marker are removed.
- Respect reduced motion, no repeated static CPU painting, existing client-side selection and no production publication.
 
## Actual verification
- `scripts/verify-obsidian-canvas2d-fallback.test.mjs` includes four regressions: actual pixel samples and cleanup; tampered fragment rejection; other shaders fail closed; LIVE origin cannot load preview effects. Added to existing Cloudflare build gate.
- Exact source executed against a fake browser DOM and Canvas2D image buffer in the isolated V8 harness. Pixel values at (0,0), (320,180), (200,110) and (35,46) matched a separate numerical reference derived from the reviewed GLSL. Selection away removed the canvas.
- Cloudflare Pages preview deployment `b62226a5-9bd1-4e9f-b080-5b8ba62f8732` succeeded for exact source `2cfcdd80b8104c318502d3ce1943ee3bd287995f`. This is code/build evidence only, NOT post-fix pixel QA on the deployed public domain.
- Cloudflare Browser Run endpoint returned HTTP 429 with a provider-specified long retry interval; do not retry early or route to another account to evade it. Owner inspection required after quota allows. No live D1 write, Access policy mutation, paid service, GitHub Actions or CircleCI.

## MasterCI reuse
The existing owner-only MasterCI Visual Inspection Centre should label true `webgl2/rendered` green, `canvas2d-static/rendered-fallback` amber, and missing/invalid status red. Screenshot metadata is not visual certification; owner reviews final 1440×900 and 390×844 pixels.
