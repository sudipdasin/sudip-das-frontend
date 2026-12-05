# Central backup policy — WebStudio / owner override (2026-12-05)

Applies to `sudipdasin/sudip-das-frontend` and its authorized workspaces. The authoritative controller is [MasterCI](https://github.com/sudipdasin/CI-Master-Control/blob/main/docs/DIRECT_NATIVE_GITHUB_VAULT_BLUEPRINT_20261205.md); the backup and independent Git recovery implementation is in [GCCC](https://github.com/sudipdasin/GitHub-Apps/blob/main/docs/DIRECT_NATIVE_GITHUB_VAULT_V2_20261205.md).

## Default: directly browsable native Git backups

- **Only central online destination:** the owner's private [GitHub Central Backup Vault](https://github.com/sudipdasin/GitHub-Central-Backup-Vault), numeric repository ID `1478444343`. No new per-project backup repositories, GitHub forks, mandatory D1 staging or intermediate persistent storage.
- Use owner-authorized native Git transfer preserving *reachable source Git objects* and *advertised refs* (branches, annotated tags, and mapped supported refs) into immutable, namespaced Vault refs. Keep snapshot files browsable on a dedicated GitHub branch; index manifests on Vault `main`. Do not force-push or modify source refs.
- Catalog path convention: `backups/native-git/<owner>--<repo>/<YYYYMMDDTHHMMSSZ>__repoid-<id>__sha-<head12>__run-<id>/`. Each manifest records source repository ID, full HEAD/ref OIDs, ref inventory SHA-256, coverage/exclusions, browse link, verification and recovery instructions. An archive ZIP alone is not a native Git mirror.
- Do **not** require application-layer encryption or ZIP for standard direct private-GitHub native Git backups. Use authenticated encryption when exporting/importing outside the protected online Git backup, as owner-directed. For offline portable complete Git history prefer a verified `git bundle` with hash manifest; ZIP may optionally package these.
- Preserve all earlier encrypted Vault archives and historical receipts without deletion or renaming of original objects. Friendly indexes may be added, but are not an independent backup.
- Before critical repair, merge, release or source ref mutation require an independent local recovery plus verified online backup, original commit/ref comparison, Git integrity verification, explicit owner acceptance and a reversible plan. An uploaded manifest, a successful API response or a staged archive is not proof of restoration.
- **Coverage limit:** native Git history does **not** by itself include Git LFS contents, submodule repositories, releases and attachments, issues/PR discussions, wiki, cloud workspaces, settings, private credentials, signing keys or uncommitted files. Inventory and back up each accessible class separately; explicitly mark inaccessible classes. Never claim complete hosted workspace recovery from Git history alone.
- Owner-only operations, least-privilege existing credentials, no plaintext secret transfer, no unattended destruction, no new paid services, **GitHub Actions OFF, CircleCI OFF**. Cloudflare Connect is the preferred existing provider control tool when Cloudflare services are involved; it is not required in the native-Git data path.

## Current verification state

As of the checkpoint on 2026-12-05, the GCCC native Git engine and independent restore tool are implemented and exercised with disposable local fixtures, but **no live private Central Vault native Git snapshot and independent production restore are certified**. The Vault's legacy encrypted backups are preserved. This file updates WebStudio policy only: it is **not evidence of a newly executed backup**.

WebStudio public publishing must never include LifeSphere private Vault contents, credentials or private site build sources. LifeSphere's own sensitive-data encryption policy remains separate and always applies.
