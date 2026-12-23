# Agent Instructions — Personal Website Repository

This repository is the public static delivery surface for the real personal portfolio. It is not the private development source, not the fictional WebStudio demo, and not a general-purpose admin backend.

## Mandatory start gate

1. Read this file and the central [Agent Operating Memory System](https://github.com/sudipdasin/sudip-das-profile/blob/main/docs/AGENT_OPERATING_MEMORY_SYSTEM.md).
2. Read [the canonical preview/release blueprint](docs/PREVIEW-AND-RELEASE-BLUEPRINT.md), the current owner preview register, the latest session record under docs/agent-memory/, and any linked incident/decision records.
3. Inspect branch, HEAD, working tree, open PRs, exact Cloudflare Pages project/deployment, and source SHA before relying on notes.
4. Reconcile every recorded URL and deployment against the latest explicit owner instruction and provider metadata.
5. State allowed scope, prohibited actions, and verification plan before edits.

## Non-negotiable project constraints

- The only authorised personal-site preview URL is https://sudip-das-preview.pages.dev/.
- Do not use https://sudip-das-frontend.pages.dev/ as a preview. It is explicitly excluded from preview inspection, testing, sharing, and recommendations.
- Production custom domain https://sudipdas.is-a.dev/ and production Pages environment are separate protected targets. No production code publication, DNS, Worker, database, secret, or deployment change without explicit owner approval.
- Keep the real personal website separate from the fictional WebStudio demo and private WebStudio editor. Never copy demo identities, copy, metrics, UI, or controls into the real portfolio.
- Anonymous visitors may switch visual themes for their own browser session only. Persistent/shared site, content, catalogue, settings, feature flags, and system changes require secure server-side owner authentication.
- Never put secrets, private source, credentials, or vault data in public client assets.
- GitHub Actions and CircleCI are disabled unless the owner explicitly approves. Do not use TinyFish. Cloudflare Pages build/deploy is separate from those CI systems.
- Do not merge a PR or publish a release just because checks pass. Small branches, manual verification, explicit approval.
- A source inspection or successful build is not browser/visual verification. Record exact URL, commit, deployment ID, test, and evidence.

## Mandatory end-of-session write-back

Append a timestamped session record under docs/agent-memory/sessions/, update the canonical preview/release blueprint and journal latest pointer, cross-link relevant evidence, and verify the resulting commit. Record failures, unverified items, and actions intentionally not taken. Do not claim success before provider confirmation.
