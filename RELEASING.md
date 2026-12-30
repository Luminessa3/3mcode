# Releasing 3mcode

Maintainer notes for cutting a release. Everything runs from a Windows/Linux/macOS host with Bun 1.4.4.

## Prerequisites

- Bun `^1.4.4` (the root `package.json` pins `packageManager`). A local install works: `npm i bun@1.4.4 --prefix .tools`, then prepend `.tools\node_modules\bun\bin` to `PATH`.
- `bun install` at the repo root once.
- ripgrep for every target is downloaded from GitHub releases on first use; behind a firewall, pre-fetch the archives with the pinned hashes from `packages/core/src/ripgrep/release.ts` into `packages/cli/.cache/ripgrep/<version>-<platform>/`.
- An npm granular access token with **Bypass 2FA** enabled and **Read and write → All packages**. Tokens without bypass get `403` on publish; bypass tokens cannot `unpublish`.

## Names

| What | Value |
| --- | --- |
| Wrapper package | `@sam03/3mcode` — npm rejected unscoped `3mcode` as too close to `code` |
| Command | `3mcode` (the `bin` entry; unchanged by the package name) |
| Platform packages | `3mcode-windows-x64`, `3mcode-linux-x64`, `3mcode-linux-arm64`, `3mcode-macos-x64`, `3mcode-macos-arm64` — `macos` because `3mcode-darwin-x64` trips npm's spam detection |
| Update source | `https://registry.npmjs.org/@sam03%2F3mcode/latest`, override with `OPENCODE_UPDATE_REGISTRY` |

## Steps

```powershell
$env:PATH = "<repo>\.tools\node_modules\bun\bin;" + $env:PATH
$env:OPENCODE_CHANNEL = "latest"
$env:OPENCODE_VERSION = "1.0.3"            # wrapper and platform packages must share this version

cd packages\cli
# One target at a time: the build script wipes its output directory on start.
foreach ($t in "windows-x64","linux-x64","linux-arm64","darwin-x64","darwin-arm64") {
  $env:OPENCODE_TARGET = $t
  bun run build --skip-web-ui --skip-install --outdir=dist-all-$t   # drop --skip-install on a fresh checkout
}
# Merge into dist/, then pack: dist/3mcode-tarballs/*.tgz
Copy-Item dist-all-*/cli-* dist/ -Recurse -Force
bun run pack:3mcode
```

Publish platform tarballs first, the wrapper (`sam03-3mcode-<version>.tgz`) last:

```powershell
npm publish 3mcode-windows-x64-1.0.3.tgz --//registry.npmjs.org/:_authToken=$env:NPM_PUBLISH_TOKEN
# ... every platform ...
npm publish sam03-3mcode-1.0.3.tgz --//registry.npmjs.org/:_authToken=$env:NPM_PUBLISH_TOKEN
```

npm **stages** every publish: the CLI prints `+ name@version` immediately, but `https://registry.npmjs.org/<name>` shows the version only after a few minutes (`0.0.0-stage` marks a package still in the queue). Poll the registry before concluding a publish failed, and never republish the same version.

## Staying current with OpenCode

`release-scripts/sync-upstream.ps1` merges `upstream/dev` (or `-Ref <tag>`) into the fork, runs the type checks and
the focused tests, and stops with the list of files when the merge conflicts. It merges rather than rebases because
3mcode's history is published. Conflicts cluster in the branding files: `packages/util/src/global.ts`,
`packages/client/src/service-probe.ts`, `packages/cli/src/commands/commands.ts`, `packages/cli/src/services/*`,
`packages/tui/src/logo.ts`, the system prompts under `packages/core/src/**/system-prompt/` and
`packages/core/src/session/runner/prompt/system.txt`. Keep the 3mcode side unless upstream changed the logic around it.

After a clean merge: add a `CHANGELOG.md` entry, bump `OPENCODE_VERSION` in `build-all.ps1` and `merge-pack.ps1`, then
`build-all.ps1` → `merge-pack.ps1` → `publish.ps1`.

## Checklist

- `bun typecheck` in `packages/cli`, `packages/tui`, `packages/util`, `packages/client`.
- `bun test test/updater-install.test.ts test/retained-image.test.ts` in `packages/cli` (set `TEMP` to the drive Bun lives on; hard links cannot cross volumes).
- Install the packed tarballs with `--ignore-scripts` and run `3mcode --version`: the launcher must find the platform package without the postinstall link.
- Bump `version` in `CHANGELOG.md` and keep `OPENCODE_VERSION` identical across wrapper and platform packages, or the updater sees a stale copy after upgrading.
