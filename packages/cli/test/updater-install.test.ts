import { NodeServices } from "@effect/platform-node"
import { EffectFlock } from "@opencode/util/effect-flock"
import { LayerNode } from "@opencode/util/effect/layer-node"
import { Global } from "@opencode/util/global"
import { AppProcess } from "@opencode/util/process"
import { expect, spyOn } from "bun:test"
import { Effect, FileSystem, Layer, PlatformError, Stream } from "effect"
import { ChildProcessSpawner } from "effect/process"
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { PACKAGE, Updater } from "../src/services/updater"
import { testEffect } from "../../core/test/lib/effect"

const it = testEffect(NodeServices.layer)

type Respond = (command: { readonly command: string; readonly args: ReadonlyArray<string> }) => Partial<AppProcess.RunResult> & {
  error?: AppProcess.AppProcessError
}

function fixture(
  respond: Respond = () => ({}),
  name = PACKAGE,
  failCleanup = false,
  executableOverride?: (
    root: string,
    home: string,
  ) => Effect.Effect<string, PlatformError.PlatformError, FileSystem.FileSystem>,
  release: () => Response = () => Response.json({ version: "2.3.4", name: PACKAGE }),
) {
  return Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    const spawner = yield* ChildProcessSpawner.ChildProcessSpawner
    const root = yield* fs.makeTempDirectoryScoped({ prefix: "3mcode-updater-" })
    const execPath = process.execPath
    // npm's global layout on POSIX.
    const modules = path.join(root, "lib", "node_modules")
    const executable = executableOverride
      ? yield* executableOverride(root, path.join(root, "home"))
      : path.join(modules, ...name.split("/"), "bin", "3mcode")
    yield* fs.makeDirectory(path.dirname(executable), { recursive: true })
    yield* fs.writeFileString(executable, "binary")
    if (!executableOverride)
      yield* fs.writeFileString(
        path.join(modules, ...name.split("/"), "package.json"),
        JSON.stringify({ name, bin: { "3mcode": "bin/3mcode" } }),
      )
    const requests: string[] = []
    // The updater uses global fetch; scope this replacement to each install test.
    yield* Effect.acquireRelease(
      Effect.sync(() =>
        spyOn(globalThis, "fetch").mockImplementation(
          Object.assign(
            async (input: string | URL | Request) => {
              const url = input instanceof Request ? input.url : input.toString()
              requests.push(url)
              return release()
            },
            { preconnect: fetch.preconnect },
          ),
        ),
      ),
      (request) => Effect.sync(() => request.mockRestore()),
    )
    const global = Global.make({
      home: path.join(root, "home"),
      data: path.join(root, "data"),
      cache: path.join(root, "cache"),
      config: path.join(root, "config"),
      state: path.join(root, "state"),
      tmp: path.join(root, "tmp"),
      bin: path.join(root, "bin"),
      log: path.join(root, "log"),
      repos: path.join(root, "repos"),
    })
    const commands: string[][] = []
    const paths: Array<string | undefined> = []
    const manifest = path.join(modules, ...name.split("/"), "package.json")
    const updater = yield* Updater.Service.pipe(
      Effect.provide(Updater.layer),
      Effect.provide(
        LayerNode.compile(EffectFlock.node, {
          replacements: [Global.node.replace(Layer.succeed(Global.Service, global))],
        }),
      ),
      Effect.provideService(Global.Service, global),
      Effect.provideService(FileSystem.FileSystem, {
        ...fs,
        remove: (target, options) =>
          failCleanup && target.startsWith(global.cache)
            ? Effect.fail(
                PlatformError.systemError({
                  _tag: "PermissionDenied",
                  module: "FileSystem",
                  method: "remove",
                  pathOrDescriptor: target,
                }),
              )
            : fs.remove(target, options),
        realPath: (input) => (input === execPath ? fs.realPath(executable) : fs.realPath(input)),
      }),
      Effect.provideService(
        AppProcess.Service,
        AppProcess.Service.of({
          ...spawner,
          run: (command) =>
            Effect.suspend(() => {
              if (command._tag !== "StandardCommand") return Effect.die("Unexpected piped install command")
              const args = command.args.map(String)
              commands.push([command.command, ...args])
              paths.push(command.options.env?.PATH?.toString())
              const result = respond({ command: command.command, args })
              if (result.error) return Effect.fail(result.error)
              // Successful installs replace the running copy, which the updater verifies afterwards.
              const installed = args.find((arg) => arg.startsWith(`${name}@`))?.slice(name.length + 1)
              if (!executableOverride && installed && (result.exitCode ?? 0) === 0)
                writeFileSync(manifest, JSON.stringify({ name, version: installed, bin: { "3mcode": "bin/3mcode" } }))
              return Effect.succeed({
                command: command.command,
                exitCode: 0,
                stdout: Buffer.alloc(0),
                stderr: Buffer.alloc(0),
                stdoutTruncated: false,
                stderrTruncated: false,
                ...result,
              })
            }),
          runStream: () => Stream.die("Unexpected streaming install command"),
        }),
      ),
    )
    const prefix = yield* fs.realPath(root)
    // Windows keeps the npm on PATH and its default prefix.
    const prefixArgs = process.platform === "win32" ? [] : ["--prefix", prefix]
    return { updater, commands, paths, requests, global, fs, executable, prefix, prefixArgs }
  })
}

const windows = process.platform === "win32" ? it.live : it.live.skip
const unix = process.platform === "win32" ? it.live.skip : it.live

const installs = [
  {
    method: "npm",
    command: (prefixArgs: string[]) => [
      "npm",
      "install",
      "--global",
      ...prefixArgs,
      "@sam03/3mcode@2.3.4-beta.1",
    ],
  },
  {
    method: "pnpm",
    command: () => ["pnpm", "add", "--global", "@sam03/3mcode@2.3.4-beta.1"],
  },
  { method: "yarn", command: () => ["yarn", "global", "add", "@sam03/3mcode@2.3.4-beta.1"] },
  { method: "vp", command: () => ["vp", "install", "-g", "@sam03/3mcode@2.3.4-beta.1"] },
] as const

installs.forEach(({ method, command }) => {
  it.live(`${method} installs the explicit version without a leading v`, () =>
    Effect.gen(function* () {
      const test = yield* fixture()
      yield* test.updater.upgrade(method, "v2.3.4-beta.1")
      expect(test.commands).toEqual([command(test.prefixArgs)])
    }),
  )
})

// Installs a 2.2.7 package at <root>/<directory>, optionally with an npm in <root>/bin.
const installed = (directory: string[], npm = false) =>
  fixture(
    () => ({}),
    PACKAGE,
    false,
    (root) =>
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem
        const pkg = path.join(root, ...directory)
        yield* fs.makeDirectory(pkg, { recursive: true })
        yield* fs.writeFileString(
          path.join(pkg, "package.json"),
          JSON.stringify({ name: PACKAGE, version: "2.2.7", bin: { "3mcode": "bin/3mcode" } }),
        )
        if (npm) {
          yield* fs.makeDirectory(path.join(root, "bin"), { recursive: true })
          yield* fs.writeFileString(path.join(root, "bin", "npm"), "npm")
        }
        return path.join(pkg, "bin", "3mcode")
      }),
  )
const npmGlobal = ["lib", "node_modules", "@sam03", "3mcode"]

// Version managers such as fnm give each Node install its own prefix, while the npm on PATH may belong to another one.
unix("npm runs from the prefix that owns the running binary with that prefix's node first on PATH", () =>
  Effect.gen(function* () {
    const test = yield* installed(npmGlobal, true)
    const npm = path.join(test.prefix, "bin", "npm")
    yield* test.updater.method()
    yield* test.updater.upgrade("npm", "2.2.7")
    const removal = test.updater.removal("npm")
    if (!removal) return yield* Effect.die("Expected npm removal command")
    yield* removal.run
    expect(test.commands[0]).toEqual([npm, "list", "-g", "--depth=0", "--prefix", test.prefix, PACKAGE])
    expect(test.commands.slice(5).map((command) => command.slice(0, 5))).toEqual([
      [npm, "install", "--global", "--prefix", test.prefix],
      [npm, "uninstall", "--global", "--prefix", test.prefix],
    ])
    const first = path.join(test.prefix, "bin") + path.delimiter
    expect(test.paths.map((value) => value?.startsWith(first) ?? false)).toEqual([
      true,
      false,
      false,
      false,
      false,
      true,
      true,
    ])
  }),
)

unix("npm only derives a prefix when the running package is that prefix's global package", () =>
  Effect.gen(function* () {
    const test = yield* installed(["lib", "node_modules", "wrapper", "node_modules", "@sam03", "3mcode"], true)
    yield* test.updater.method()
    expect(test.commands[0]).toEqual(["npm", "list", "-g", "--depth=0", PACKAGE])
    expect(test.paths[0]).toBeUndefined()
  }),
)

it.live("npm upgrades fail when the running copy keeps its old version", () =>
  Effect.gen(function* () {
    const test = yield* installed(npmGlobal)
    const error = yield* test.updater.upgrade("npm", "2.3.4").pipe(Effect.flip)
    expect(test.commands).toHaveLength(1)
    expect(error).toBeInstanceOf(Updater.UpgradeError)
    expect(error.message).toBe(
      `npm reported success, but ${yield* test.fs.realPath(test.executable)} is still version 2.2.7.`,
    )
  }),
)

const managers = [
  {
    name: "Volta",
    label: "~/.volta",
    directory: [".volta", "tools", "image", "packages", "@sam03", "3mcode", ...npmGlobal],
    command: "volta install @sam03/3mcode",
  },
  {
    name: "Volta",
    label: "custom VOLTA_HOME",
    directory: ["volta-home", "tools", "image", "packages", "@sam03", "3mcode", ...npmGlobal],
    command: "volta install @sam03/3mcode",
  },
  {
    name: "mise",
    label: "mise npm backend",
    directory: ["mise", "installs", "npm-3mcode", "2.2.7", ...npmGlobal],
    command: "mise use -g npm:@sam03/3mcode",
  },
] as const

managers.forEach((manager) => {
  it.live(`${manager.label} installs print the ${manager.name} command instead of updating in place`, () =>
    Effect.gen(function* () {
      const test = yield* installed([...manager.directory], true)
      expect(yield* test.updater.method()).toBeUndefined()
      const latest = yield* test.updater.managed()
      const pinned = yield* test.updater.managed("v2.2.6")
      expect(latest?.title).toBe(`3mcode is managed by ${manager.name}`)
      expect(latest?.command).toBe(`${manager.command}@2.3.4`)
      expect(pinned?.command).toBe(`${manager.command}@2.2.6`)
      const applied = yield* test.updater.apply("2.3.4").pipe(Effect.flip)
      expect(applied.message).toBe(`3mcode is managed by ${manager.name}. Update it with ${manager.command}@2.3.4`)
      // An explicit --method keeps its existing command, and the version check reports the untouched copy.
      const explicit = yield* test.updater.upgrade("npm", "2.3.4").pipe(Effect.flip)
      expect(explicit.message).toContain("is still version 2.2.7")
      expect(test.commands).toEqual([["npm", "install", "--global", "@sam03/3mcode@2.3.4"]])
    }),
  )
})
;[
  ["mise", "installs", "node", "24.22.2"],
  [".volta", "tools", "image", "node", "22.23.4"],
].forEach((node) => {
  it.live(`npm globals under ${node.slice(0, 3).join("/")} stay npm installs`, () =>
    Effect.gen(function* () {
      const test = yield* installed([...node, ...npmGlobal])
      expect(yield* test.updater.managed()).toBeUndefined()
      yield* test.updater.method()
      expect(test.commands).toHaveLength(5)
    }),
  )
})

it.live("vp removes the package from its managed global store", () =>
  Effect.gen(function* () {
    const test = yield* fixture()
    const removal = test.updater.removal("vp")
    if (!removal) return yield* Effect.die("Expected vp removal command")
    expect(removal.command).toEqual(["vp", "uninstall", "-g", PACKAGE])
    yield* removal.run
    expect(test.commands).toEqual([["vp", "uninstall", "-g", PACKAGE]])
  }),
)
;[0, 1].forEach((exitCode) => {
  it.live(`bun isolates and removes its install cache after exit ${exitCode}`, () =>
    Effect.gen(function* () {
      const test = yield* fixture((command) => {
        expect(command.command).toBe("bun")
        expect(existsSync(command.args[4])).toBe(true)
        return { exitCode, stderr: Buffer.from("bun install failed") }
      })
      const result = yield* test.updater.upgrade("bun", "v2.3.4-beta.1").pipe(Effect.flip, Effect.option)
      const cache = test.commands[0]?.[5]
      expect(cache).toStartWith(path.join(test.global.cache, "update-"))
      expect(test.commands).toEqual([["bun", "install", "--global", "--trust", "--cache-dir", cache, "@sam03/3mcode@2.3.4-beta.1"]])
      expect(yield* test.fs.readDirectory(test.global.cache)).toEqual([])
      expect(result._tag).toBe(exitCode === 0 ? "None" : "Some")
      if (result._tag === "Some") expect(result.value.message).toBe("bun install failed")
    }),
  )
})

it.live("bun ignores install cache cleanup failures", () =>
  Effect.gen(function* () {
    const test = yield* fixture(() => ({}), PACKAGE, true)
    yield* test.updater.upgrade("bun", "v2.3.4-beta.1")
    expect(test.commands).toHaveLength(1)
  }),
)

it.live("invalid version targets never execute a command or create a cache", () =>
  Effect.gen(function* () {
    const test = yield* fixture()
    yield* Effect.forEach(Updater.methods, (method) =>
      Effect.forEach(
        ["", "latest", "2.3", "01.2.3", "vv2.3.4", "2.3.4; echo unsafe", "--global", "v2.3.4\n--force"],
        (version) =>
          Effect.gen(function* () {
            const error = yield* test.updater.upgrade(method, version).pipe(Effect.flip)
            expect(error.message).toBe(`Invalid version: ${version}`)
          }),
      ),
    )
    expect(test.commands).toEqual([])
    expect(yield* test.fs.exists(test.global.cache)).toBe(false)
  }),
)

it.live("install failures expose stderr and process errors do not report success", () =>
  Effect.gen(function* () {
    const failed = yield* fixture(() => ({ exitCode: 1, stderr: Buffer.from("  registry denied access\n") }))
    const error = yield* failed.updater.upgrade("npm", "2.3.4").pipe(Effect.flip)
    expect(error.message).toBe("registry denied access")
    const missing = yield* fixture(() => ({ error: new AppProcess.AppProcessError({ command: "npm" }) }))
    const unavailable = yield* missing.updater.upgrade("npm", "2.3.4").pipe(Effect.flip)
    expect(unavailable.message).toBe("Failed to update with npm")
    expect(failed.commands).toHaveLength(1)
    expect(missing.commands).toHaveLength(1)
  }),
)
;(["npm", "pnpm", "bun", "yarn", "vp", undefined] as const).forEach((method) => {
  it.live(`method detection identifies ${method ?? "an unknown installation"}`, () =>
    Effect.gen(function* () {
      const test = yield* fixture((command) => ({
        stdout: Buffer.from(
          command.command === method
            ? method === "vp"
              ? JSON.stringify([{ name: PACKAGE, version: "2.3.4" }])
              : `${PACKAGE}@2.3.4`
            : command.command === "vp"
              ? "[]"
              : "other-tool@1.0.0",
        ),
      }))
      expect(yield* test.updater.method()).toBe(method)
      expect(test.commands).toEqual([
        ["npm", "list", "-g", "--depth=0", ...test.prefixArgs, PACKAGE],
        ["pnpm", "list", "-g", "--depth=0", PACKAGE],
        ["bun", "pm", "ls", "-g"],
        ["yarn", "global", "list"],
        ["vp", "list", "-g", "--json", PACKAGE],
      ])
    }),
  )
})

it.live("method detection tolerates unavailable package managers", () =>
  Effect.gen(function* () {
    const test = yield* fixture((command) =>
      command.command === "yarn"
        ? { stdout: Buffer.from(`${PACKAGE}@2.3.4`) }
        : { error: new AppProcess.AppProcessError({ command: command.command }) },
    )
    expect(yield* test.updater.method()).toBe("yarn")
    expect(test.commands).toHaveLength(5)
  }),
)

it.live("vp detection ignores no-match output that repeats the package name", () =>
  Effect.gen(function* () {
    const test = yield* fixture((command) => ({
      stdout: Buffer.from(command.command === "vp" ? `No global packages matching '${PACKAGE}'.` : ""),
    }))
    expect(yield* test.updater.method()).toBeUndefined()
  }),
)

it.live("only the OpenCode package layout is treated as an installed copy", () =>
  Effect.gen(function* () {
    const test = yield* fixture((command) => ({ stdout: Buffer.from(`${PACKAGE}@2.3.4`) }), "some-other-tool")
    expect(yield* test.updater.method()).toBeUndefined()
    expect(test.commands).toEqual([])
    expect(test.updater.removal("npm")).toBeUndefined()
  }),
)

it.live("the postinstall hard link beside the Node launcher is the installed copy", () =>
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    const test = yield* fixture(
      (command) => ({ stdout: Buffer.from(command.command === "npm" ? `${PACKAGE}@2.3.4` : "") }),
      PACKAGE,
      false,
      (root) =>
        Effect.gen(function* () {
          // npm's layout: `bin` names the launcher, the postinstall links the real binary next to it.
          const bin = path.join(root, "lib", "node_modules", "@sam03", "3mcode", "bin")
          yield* fs.makeDirectory(bin, { recursive: true })
          yield* fs.writeFileString(
            path.join(path.dirname(bin), "package.json"),
            JSON.stringify({ name: PACKAGE, version: "2.2.7", bin: { "3mcode": "./bin/3mcode.cjs" } }),
          )
          yield* fs.writeFileString(path.join(bin, "3mcode.cjs"), "launcher")
          yield* fs.writeFileString(path.join(bin, "3mcode.exe"), "binary")
          return path.join(bin, "3mcode.exe")
        }),
    )
    expect(yield* test.updater.method()).toBe("npm")
  }),
)

it.live("a binary run straight from the platform package is detected through the wrapper beside it", () =>
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem
    const test = yield* fixture(
      (command) => ({ stdout: Buffer.from(command.command === "npm" ? `${PACKAGE}@2.3.4` : "") }),
      PACKAGE,
      false,
      (root) =>
        Effect.gen(function* () {
          const platform = path.join(root, "lib", "node_modules", "3mcode-windows-x64", "bin")
          const wrapper = path.join(root, "lib", "node_modules", "@sam03", PACKAGE.split("/")[1])
          yield* fs.makeDirectory(platform, { recursive: true })
          yield* fs.makeDirectory(wrapper, { recursive: true })
          yield* fs.writeFileString(path.join(path.dirname(platform), "package.json"), JSON.stringify({ name: "3mcode-windows-x64", version: "2.2.7" }))
          yield* fs.writeFileString(path.join(wrapper, "package.json"), JSON.stringify({ name: PACKAGE, version: "2.2.7" }))
          return path.join(platform, "3mcode.exe")
        }),
    )
    expect(yield* test.updater.method()).toBe("npm")
    // The post-upgrade check reads the wrapper's manifest, which the fixture leaves at 2.2.7.
    const error = yield* test.updater.upgrade("npm", "2.3.4").pipe(Effect.flip)
    expect(error.message).toContain("is still version 2.2.7")
  }),
)

it.live("latest reads the package's latest dist-tag from the npm registry", () =>
  Effect.gen(function* () {
    const test = yield* fixture()
    expect(yield* test.updater.latest("npm")).toBe("2.3.4")
    expect(test.requests).toEqual(["https://registry.npmjs.org/@sam03%2F3mcode/latest"])
  }),
)

it.live("a registry error names the registry and the package", () =>
  Effect.gen(function* () {
    const test = yield* fixture(undefined, PACKAGE, false, undefined, () => new Response("not found", { status: 404 }))
    const error = yield* test.updater.latest("npm").pipe(Effect.flip)
    expect(error).toBeInstanceOf(Updater.UpgradeError)
    if (!(error instanceof Updater.UpgradeError)) return
    expect(error.title).toBe("Could not check for 3mcode updates")
    expect(error.detail).toBe("The registry https://registry.npmjs.org returned HTTP 404 for @sam03/3mcode.")
    expect(error.retry).toContain("OPENCODE_UPDATE_REGISTRY")
  }),
)

// Links are named opencode-upgrade-<pid>-<random>.exe; read them from inside the installer run.
const links = (directory: string) =>
  existsSync(directory) ? readdirSync(directory).filter((name) => name.startsWith("opencode-")) : []
const upgradeLinks = (directory: string) =>
  links(directory).filter((name) => name.startsWith(`opencode-upgrade-${process.pid}-`))

windows("windows keeps a second link to the running binary in the cache while the installer runs", () =>
  Effect.gen(function* () {
    const layout = { executable: "", cache: "" }
    const test = yield* fixture(() => {
      expect(readFileSync(layout.executable, "utf8")).toBe("binary")
      const held = upgradeLinks(layout.cache)
      expect(held).toHaveLength(1)
      expect(readFileSync(path.join(layout.cache, held[0]), "utf8")).toBe("binary")
      return {}
    })
    layout.executable = test.executable
    layout.cache = test.global.cache
    yield* test.fs.makeDirectory(test.global.cache, { recursive: true })
    // pid 999999999 does not exist; pid 4 is System, alive but not openable (EPERM).
    yield* test.fs.writeFileString(path.join(test.global.cache, "opencode-upgrade-999999999-dead.exe"), "exited")
    yield* test.fs.writeFileString(path.join(test.global.cache, "opencode-service-4-aa.exe"), "inaccessible")
    yield* test.updater.upgrade("bun", "2.3.4")
    expect(test.commands).toHaveLength(1)
    // The installed path never disappears; the extra link is released and only dead ones are swept.
    expect(yield* test.fs.readFileString(test.executable)).toBe("binary")
    expect(links(test.global.cache)).toEqual(["opencode-service-4-aa.exe"])
  }),
)

windows("windows releases the link when the installer fails", () =>
  Effect.gen(function* () {
    const layout = { cache: "" }
    const test = yield* fixture(() => {
      expect(upgradeLinks(layout.cache)).toHaveLength(1)
      return { exitCode: 1, stderr: Buffer.from("registry denied access") }
    })
    layout.cache = test.global.cache
    const error = yield* test.updater.upgrade("npm", "2.3.4").pipe(Effect.flip)
    expect(error.message).toBe("registry denied access")
    expect(yield* test.fs.readFileString(test.executable)).toBe("binary")
    expect(links(test.global.cache)).toEqual([])
  }),
)

windows("windows keeps the uninstall link in the temporary directory, not the removed cache", () =>
  Effect.gen(function* () {
    const layout = { tmp: "" }
    const test = yield* fixture(() => {
      expect(upgradeLinks(layout.tmp)).toHaveLength(1)
      return {}
    })
    layout.tmp = test.global.tmp
    yield* test.fs.makeDirectory(test.global.cache, { recursive: true })
    const removal = test.updater.removal("bun")
    if (!removal) return yield* Effect.die("Expected bun removal command")
    yield* removal.run
    expect(test.commands).toEqual([["bun", "remove", "--global", PACKAGE]])
    expect(links(test.global.cache)).toEqual([])
    expect(links(test.global.tmp)).toEqual([])
  }),
)

windows("windows leaves a source checkout's runtime alone", () =>
  Effect.gen(function* () {
    const layout = { cache: "" }
    const test = yield* fixture(() => {
      expect(links(layout.cache)).toEqual([])
      return {}
    }, "not-3mcode")
    layout.cache = test.global.cache
    yield* test.updater.upgrade("bun", "2.3.4")
    expect(test.commands).toHaveLength(1)
  }),
)

unix("other platforms never link the running binary", () =>
  Effect.gen(function* () {
    const layout = { cache: "" }
    const test = yield* fixture(() => {
      expect(links(layout.cache)).toEqual([])
      return {}
    })
    layout.cache = test.global.cache
    yield* test.updater.upgrade("bun", "2.3.4")
    expect(yield* test.fs.readFileString(test.executable)).toBe("binary")
  }),
)
