# Cosmic and Neon Studio visual regression repair — v3.65.1

**State:** Exact-branch QA qualified; **not merged to main**, **not deployed to live Cloudflare**. Preserve owner-approved Neon Studio and Cosmic identities. Production `https://sudipdas.is-a.dev` remained `production-v3.62.1` during the 2026-12-03 checks.

## Evidence-based defects

The uploaded 1727px screenshot showed “Creative technology” broken into narrow vertical letter fragments. Chromium measured its visible label width about 54px at 1727, and only about 32px at 820, despite the normal text requiring substantially more width. CSS in `hero-orbit-geometry-v340.css` constrained noncentral dock width via `--orbit-dock-space` and forced `overflow-wrap:anywhere`; other style sheets also impose orbit and profile geometry. Earlier Cosmic v3.63 dynamic medallion geometry compounded Smart Landing viewport-fit feedback, with repeated stage height oscillation. The live Cosmic still served narrow pills and a nameplate overlap because none of those fixes were deployed.

At ~820px the shared navigation CTA extended to x829 on an 820px screen, producing 9px horizontal overflow. On the initial desktop paint, original orbit geometry temporarily located all five Neon icons to the right until its renderer completed docking; hiding badges until their polar positions are correct avoids this visual jump. At 390px, the lower Neon glyph touched the caption. At 1280px, a full single-line Creative label could intersect the left-hand CTA; two complete words on separate lines are preferable.

## Isolated changes

- `cosmic-layout-stable-v364.css`: scoped deterministic Cosmic portrait stage and circular satellites, without the old dynamic resize observer.
- `smart-landing-v333.js`: deterministic fit mode on Cosmic and Neon only, leaving the other five theme-fit strategies intact.
- `neon-orbit-label-repair-v365.css`: scoped Neon full-word label sizing, no arbitrary word breaks, CSS-only medium viewport corrections, 1280px label clearance, mobile last badge caption clearance; hide badges until the original geometry is ready.
- `neon-orbit-readiness-v365.js`: only checks existing polar positions, never changes them; after at least 550ms of settling, reveals all five once `a,c,e` are right of portrait center and `b,d` are left. Fails closed if geometry never settles; no network access.
- `shared-navigation-responsive-v365.css`: uses the existing `Menu`/links dropdown from 601–860px rather than clipping the CTA; applies across seven themes.
- `scripts/human-ci-theme-visual-v365.cjs`: reusable Playwright browser check for theme switching, navigation and horizontal overflow across seven themes × four responsive widths. No GitHub Actions, CircleCI or TinyFish.

The v3.63 repair stylesheet/JavaScript were removed in the earlier Cosmic branch. No image, translation dictionary, contact backend, CAPTCHA, private credential or provider DNS settings were modified.

## Acceptance evidence

- 28/28 responsive theme/viewport cases at widths 390, 820, 1280 and 1727; menu opens on all seven themes at 820px; no horizontal overflow.
- 60/60 Neon/Cosmic cases in English, Hindi, Bengali, Spanish, French, German, Portuguese, Arabic RTL, Chinese and Japanese at 390, 820 and 1727; no measured chip/caption collisions or document overflow.
- Neon mobile icon/caption clearance at 320, 360, 375, 390, 414, 480, 600 and 650; 8/8.
- Neon five-orbit readiness test at 390, 820, 1100, 1280, 1440 and 1727: early layout is hidden until the original renderer finishes; after settling all five badges appear on the correct sides.
- Actual settled desktop screenshot and geometry at 1727 preserve the original cyan/purple Neon rings, circular photo and five icon visual identity, with full legible labels. The Cosmic portrait still occupies its stable stage.
- The local browser emits Cloudflare Turnstile 110200 on unauthorized localhost; do not qualify the live contact form or CAPTCHA from these UI-only tests.

These are scoped source/sandbox tests, not a production certification. No functional claim about a deployed URL follows unless the exact deployment and live page are separately verified. All verified diagnostics reside on the authorized Vercel audit workspace and in the central Testing repository.

## Central Vault and release gates

The public v3.62.1 snapshot (125 static files, 19,026,302-byte archive) remains persistently stored and restored on Vercel Drive `personal_live_snapshots`. Plain SHA-256 `9d8febe6ed77261ae56418e886fd320ef1d426daed3fbe236eafd3c027cc6077`; encrypted ciphertext SHA-256 `666319760ac59d47cfbbbf9a4bf6cb901522a791e05344d5bfb25176b71566ad`. The archive has **not** been uploaded to GitHub Central Backup Vault or independently restored from there; separate Cloudflare/backend data are not included. The existing MasterCI generic token encountered Release POST 403. The recommended short-lived GitHub App credentials and read-only trigger preflight are implemented on a MasterCI isolated branch, not activated by these website commits.

Owner integration: [MasterCI dedicated GitHub App setup](https://github.com/sudipdasin/CI-Master-Control/blob/feat/rc27-vault-resilient-transport-20261203/docs/VAULT_GITHUB_APP_OWNER_SETUP.md) and [Central Vault transport contract](https://github.com/sudipdasin/CI-Master-Control/blob/feat/rc27-vault-resilient-transport-20261203/docs/CENTRAL_VAULT_TRANSPORT_V2.md). Owner must install app on only `sudipdasin/GitHub-Central-Backup-Vault`, provide private-key/IDs to protected MasterCI server variables, validate independent policy probe, and obtain a vault-origin encrypted artifact restoration receipt. Vercel reported HTTP 402 `api-deployments-free-per-day`, Render rejected a new static service at Hobby's 25-service cap. Neither blocker grants permission to bypass quota, pay or replace third-party services. Keep production unchanged until vault gate satisfied and owner acceptance obtained.
