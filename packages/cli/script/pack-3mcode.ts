#!/usr/bin/env bun

// Packs the 3mcode CLI (dist/) into npm tarballs under dist/3mcode-npm:
//   3mcode-<platform>-<arch>[-baseline][-musl]  one package per built binary
//   3mcode                                        the wrapper users install; its postinstall links the binary
// Only targets present in dist/ are published, so a single-target build still yields a valid wrapper.

import { $ } from "bun"
import { existsSync } from "fs"
import { copyFile, mkdir, rm, writeFile } from "node:fs/promises"
import path from "node:path"
import { Script } from "@opencode/script"
import pkg from "../package.json"

const dir = path.resolve(import.meta.dir, "..")
const root = path.join(dir, "dist")
const outdir = path.join(root, "3mcode-npm")
const command = "3mcode"
// npm's name review rejected the unscoped `3mcode` as too close to `code`; the wrapper is scoped, the bin is not.
const wrapperName = "@sam03/3mcode"
const version = Script.version
const repository = { type: "git", url: "git+https://github.com/3m-oicoder/3mcode.git" }
const homepage = "https://github.com/3m-oicoder/3mcode#readme"
const description = "3M OIcoder (3mcode): an OpenCode-based AI coding agent for the terminal"

process.chdir(dir)
await rm(outdir, { recursive: true, force: true })
await mkdir(outdir, { recursive: true })

const built = [...new Bun.Glob("cli-*/package.json").scanSync({ cwd: root })]
  .map((file) => path.dirname(file))
  .filter((name) => name.startsWith("cli-"))
  .map((name) => name.replace(/^cli-/, ""))
  .filter((target) => existsSync(path.join(root, `cli-${target}`, "bin", binary(target))))
if (built.length === 0) throw new Error("No 3mcode binaries found under dist/. Run `bun run build` first.")

// npm's name review blocked `3mcode-darwin-x64`, so macOS packages are published under `macos`. Build output
// keeps the Node platform name (`cli-darwin-<arch>`); only the published name changes.
const packageName = (target: string) => `${command}-${target.replace(/^darwin-/, "macos-")}`

const binaries: Record<string, string> = {}
for (const target of built.toSorted()) {
  const name = packageName(target)
  const platform = target.startsWith("windows-") ? "win32" : target.startsWith("darwin-") ? "darwin" : "linux"
  const arch = target.match(/-(x64|arm64)(?:-|$)/)?.[1]
  if (!arch) throw new Error(`Cannot read the arch of target ${target}`)
  const output = path.join(outdir, name)
  await mkdir(path.join(output, "bin"), { recursive: true })
  const file = binary(target)
  await copyFile(path.join(root, `cli-${target}`, "bin", file), path.join(output, "bin", file))
  // npm packs a 1:1 copy of the directory; the tarball's mtime is irrelevant but a fixed one keeps it reproducible.
  await writeFile(
    path.join(output, "package.json"),
    JSON.stringify(
      {
        name,
        version,
        description: `${description} (${target} binary)`,
        license: pkg.license,
        repository,
        homepage,
        os: [platform],
        cpu: [arch],
        files: [`bin/${file}`],
      },
      null,
      2,
    ) + "\n",
  )
  binaries[name] = version
  console.log("packed platform", name)
}

const wrapper = path.join(outdir, "@sam03", command)
await mkdir(path.join(wrapper, "bin"), { recursive: true })
await copyFile("./bin/3mcode.cjs", path.join(wrapper, "bin", "3mcode.cjs"))
await copyFile("./script/postinstall-3mcode.mjs", path.join(wrapper, "postinstall.mjs"))
await copyFile("../../LICENSE", path.join(wrapper, "LICENSE"))
// The launcher is the bin target: it runs the postinstall's hard link when present and otherwise finds the
// platform package itself, so the command works even where npm 11 blocks install scripts.
await Bun.write(
  path.join(wrapper, "package.json"),
  JSON.stringify(
    {
      name: wrapperName,
      version,
      description,
      type: "module",
      license: pkg.license,
      repository,
      homepage,
      bin: {
        [command]: `./bin/${command}.cjs`,
      },
      files: ["bin", "postinstall.mjs"],
      scripts: { postinstall: "node ./postinstall.mjs" },
      engines: { node: ">=18" },
      // Every platform package is optional so one install command works everywhere; package managers skip the
      // ones whose os/cpu do not match and the launcher picks the installed one.
      optionalDependencies: binaries,
      keywords: ["ai", "coding-agent", "terminal", "opencode", "cli", "tui"],
    },
    null,
    2,
  ) + "\n",
)
await Bun.write(path.join(wrapper, "README.md"), Bun.file("../../README.md"))
console.log("packed wrapper", wrapperName, binaries)

for (const name of [wrapperName, ...Object.keys(binaries)]) {
  // `./` keeps npm from reading the directory name as a registry spec.
  await $`npm pack --json ./${name}`.cwd(outdir).quiet()
}
// npm pack writes next to the package directory; keep only tarballs at the top level.
const tarballs = path.join(root, "3mcode-tarballs")
await rm(tarballs, { recursive: true, force: true })
await mkdir(tarballs, { recursive: true })
for (const file of new Bun.Glob("*.tgz").scanSync({ cwd: outdir })) {
  await copyFile(path.join(outdir, file), path.join(tarballs, file))
}
console.log("tarballs in", tarballs)

function binary(target: string) {
  return target.startsWith("windows-") ? `${command}.exe` : command
}
