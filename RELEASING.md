# Releasing 3mcode

Maintainer notes for cutting a release. Everything runs from a Windows/Linux/macOS host with Bun 1.4.4.

## Prerequisites

- Bun `^1.4.4` (the root `package.json` pins `packageManager`). A local install works: `npm i bun@1.4.4 --prefix .tools`, then prepend `.tools\node_modules\bun\bin` to `PATH`.
- `bun install` at the repo root once.
- ripgrep for every target is downloaded from GitHub releases on first use; behind a firewall, pre-fetch the archives with the pinned hashes from `packages/core/src/ripgrep/release.ts` into `packages/cli/.cache/ripgrep/<version>-<platform>/`.
- An npm granular access token with **Bypass 2FA** enabled and **Read and write → All packages**. Tokens without bypass get `403` on publish; bypass tokens cannot `unpublish`.

## What 3mcode changes against upstream

`FORK.json` is the record of everything 3mcode does differently from OpenCode: each path with `A` (a file only the fork has), `M` (an upstream file the fork changed) or `D` (an upstream file the fork removed), and for every `M` path the lines the fork added. The daily workflow runs `bun script/fork.ts check` right after merging upstream, so a merge that lost any of it — by itself, or through a person resolving conflicts by hand — stops the release and opens a pull request with `bun script/fork.ts report <merge>` in it, which lists each of those files the merge touched and what it lost. Upstream's workflows are left out of the record; the check only requires that none but `3mcode-sync.yml` is there.

| Command | When |
| --- | --- |
| `bun script/fork.ts snapshot` | After changing 3mcode on purpose: adds, changes or removes against upstream. Rewrites `FORK.json` from `upstream/dev` (`--upstream=remote/branch` to compare with another). Commit the result with the change. |
| `bun script/fork.ts check` | Before pushing, and in the workflow. Fails on a lost file or line, on a path that differs from upstream but is not recorded, and on an upstream workflow that came back. `--at REF` checks an older commit. |
| `bun script/fork.ts report MERGE` | After resolving a difficult merge: what the merge did to those parts, as Markdown. |

Limits worth knowing: the record keeps lines, not meaning. A merge that keeps every line but breaks how they work together is caught only by the type checks and focused tests that follow, so a change to one of the `M` files deserves a test.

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

**This is automatic.** `.github/workflows/3mcode-sync.yml` runs daily on GitHub Actions and does the whole cycle
when `upstream/dev` has new commits: merge into `main`, type checks, focused tests, build the five platforms,
smoke-test the Linux binary through the npm wrapper, publish the six packages to npm, push `main` and tag a
release. `VERSION` at the repository root is the single source of the version; the workflow bumps the patch
component, prepends a CHANGELOG entry with the merged upstream commits, rewrites the upstream version in
`packages/schema/src/upstream.ts` (the User-Agent free models check), and drops upstream's own workflows.

Nothing that needs a person is published. A merge conflict, a red check, a failed build or smoke test, or an
expired `NPM_TOKEN` pushes a `sync/<date>-<sha>` branch and opens a pull request labelled `upstream-sync` that
says what to do; while one is open, later runs wait. Resolve on that branch, merge it, and the next run releases
the version (a `VERSION` that npm does not have yet is released even when upstream has nothing new). Run the
workflow by hand from the Actions tab to test, with `publish` off for a dry run that only opens a pull request.

Secrets: `NPM_TOKEN`, a granular npm token with "Read and write" on the 3mcode packages and **Bypass 2FA**
enabled. Granular tokens expire within 90 days; renew it before then, or the run opens a pull request saying so.

For a local run of the same merge and checks, `release-scripts/sync-upstream.ps1` (outside the repository)
merges `upstream/dev` (or `-Ref <tag>`) and stops with the list of conflicted files. It merges rather than rebases
because 3mcode's history is published. Conflicts cluster in the branding files: `packages/util/src/global.ts`,
`packages/client/src/service-probe.ts`, `packages/cli/src/commands/commands.ts`, `packages/cli/src/services/*`,
`packages/tui/src/logo.ts`, the system prompts under `packages/core/src/**/system-prompt/` and
`packages/core/src/session/runner/prompt/system.txt`. Keep the 3mcode side unless upstream changed the logic
around it.

A local release: set `VERSION`, then `build-all.ps1` → `merge-pack.ps1` → `publish.ps1`.

**Releasing a hand-made change through CI instead:** commit your changes with the notes under a `## Unreleased`
heading in `CHANGELOG.md`, bump `VERSION`, push `main` and run the workflow. With no tag for that `VERSION` the
run builds and publishes it as is; if upstream also has new commits, the merge takes the next patch version and
folds the `Unreleased` notes into it.

## Checklist

- `bun typecheck` in `packages/cli`, `packages/tui`, `packages/util`, `packages/client`.
- `bun test test/updater-install.test.ts test/retained-image.test.ts` in `packages/cli` (set `TEMP` to the drive Bun lives on; hard links cannot cross volumes).
- Install the packed tarballs with `--ignore-scripts` and run `3mcode --version`: the launcher must find the platform package without the postinstall link.
- Bump `version` in `CHANGELOG.md` and keep `OPENCODE_VERSION` identical across wrapper and platform packages, or the updater sees a stale copy after upgrading.
