import { EOL } from "node:os"
import path from "node:path"
import { existsSync } from "node:fs"
import { unlink } from "node:fs/promises"
import { Result, Effect } from "effect"
import { parse, type ParseError } from "jsonc-parser"
import { OpenCode, type IntegrationInfo, type McpServer, type PluginInfo } from "@opencode/client"
import { Service } from "@opencode/client/effect/service"
import { Global } from "@opencode/util/global"
import { Commands } from "../../commands/commands"
import { Runtime } from "../../framework/runtime"
import { ServiceConfig } from "../../services/service-config"
import { waitForPlugins } from "../../services/plugin-startup"
import { location, request } from "./auth/shared"
import { errorMessage } from "../../util/error"
import { OPENCODE_CHANNEL, OPENCODE_VERSION } from "../../version"

type Client = ReturnType<typeof OpenCode.make>
type Status = "ok" | "warn" | "fail" | "skip"
type Line = { readonly status: Status; readonly label: string; readonly detail: string }
type Section = { readonly title: string; readonly status: Status; readonly lines: ReadonlyArray<Line> }
type Report = {
  readonly version: string
  readonly channel: string
  readonly platform: string
  readonly node: string
  readonly project: string
  readonly sections: ReadonlyArray<Section>
}

const icons: Record<Status, string> = { ok: "✓", warn: "⚠", fail: "✗", skip: "○" }
const skip = (title: string): Section => ({ title, status: "skip", lines: [] })

export default Runtime.handler(
  Commands.commands.doctor,
  Effect.fn("cli.doctor")(function* (input) {
    const report = yield* collect
    process.stdout.write(input.json ? JSON.stringify(report, null, 2) + EOL : render(report))
    // A failure means something is broken; a warning means it works with caveats.
    if (report.sections.some((section) => section.status === "fail")) process.exitCode = 1
  }),
)

const collect = Effect.gen(function* () {
  const global = yield* Global.Service
  // doctor reports on a running service and never starts one: a stopped service is a finding, not a failure.
  const endpoint = yield* Service.discover({ file: yield* ServiceConfig.registrationFile(), version: undefined })
  const client = endpoint && OpenCode.make({ baseUrl: endpoint.url, headers: Service.headers(endpoint) })
  return {
    version: OPENCODE_VERSION,
    channel: OPENCODE_CHANNEL,
    platform: `${process.platform} ${process.arch}`,
    node: process.versions.node,
    project: process.cwd(),
    sections: [
      yield* paths(global),
      yield* configuration(global),
      yield* service(client),
      yield* providers(client),
      yield* mcp(client),
      yield* plugins(client),
      yield* tools,
      proxy(),
    ],
  } satisfies Report
})

const paths = (global: Global.Interface) =>
  Effect.gen(function* () {
    const entries: Array<[string, string]> = [
      ["data", global.data],
      ["config", global.config],
      ["cache", global.cache],
      ["state", global.state],
      ["bin", global.bin],
      ["log", global.log],
    ]
    const lines = yield* Effect.forEach(entries, ([label, directory]) =>
      writable(directory).pipe(
        Effect.map((result) => ({
          status: result === "writable" ? ("ok" as const) : result === "readonly" ? ("warn" as const) : ("fail" as const),
          label,
          detail: `${directory} (${result})`,
        })),
      ),
    )
    return section("Global paths", lines)
  })

const configuration = (global: Global.Interface) =>
  Effect.gen(function* () {
    const candidates = [
      ...["config.json", "opencode.json", "opencode.jsonc"].map((name) => ({
        scope: "global",
        file: path.join(global.config, name),
      })),
      ...["opencode.json", "opencode.jsonc", ".opencode/opencode.json", ".opencode/opencode.jsonc"].map((name) => ({
        scope: "project",
        file: path.join(process.cwd(), name),
      })),
    ]
    const lines = yield* Effect.forEach(candidates, (candidate) =>
      Effect.gen(function* () {
        if (!(yield* Effect.promise(() => Bun.file(candidate.file).exists()))) return
        const text = yield* Effect.promise(() => Bun.file(candidate.file).text())
        const result = validate(text)
        return result === undefined
          ? { status: "ok" as const, label: candidate.scope, detail: `${candidate.file} (valid)` }
          : { status: "fail" as const, label: candidate.scope, detail: `${candidate.file}: ${result}` }
      }),
    )
    return section("Configuration", lines.filter((line) => line !== undefined))
  })

function validate(text: string) {
  // Notepad and PowerShell 5.1 save "UTF-8" with a BOM; jsonc-parser reports that as an opaque parse error at offset 0.
  if (text.charCodeAt(0) === 0xfeff) return "starts with a UTF-8 BOM; save the file as UTF-8 without BOM"
  const errors: ParseError[] = []
  const parsed: unknown = parse(text, errors, { allowTrailingComma: true })
  if (errors.length) return `parse error ${errors[0]!.error} at offset ${errors[0]!.offset}`
  if (typeof parsed !== "object" || parsed === null) return "not a JSON object"
  return undefined
}

const service = (client: Client | undefined) =>
  Effect.gen(function* () {
    if (!client) {
      return section("Background service", [
        { status: "warn", label: "service", detail: "not running; it starts on demand with `3mcode`" },
      ])
    }
    const info = yield* request((signal) => client.server.info({ signal })).pipe(Effect.result)
    if (Result.isFailure(info)) {
      return section("Background service", [
        { status: "fail", label: "service", detail: `registered but unreachable: ${errorMessage(info.failure)}` },
      ])
    }
    const server = info.success
    return section("Background service", [
      {
        status: server.version === OPENCODE_VERSION ? "ok" : "warn",
        label: "version",
        detail:
          server.version === OPENCODE_VERSION
            ? `${server.version} (matches this client)`
            : `${server.version}; this client is ${OPENCODE_VERSION}. Run \`3mcode service restart\``,
      },
    ])
  })

const providers = (client: Client | undefined) =>
  Effect.gen(function* () {
    if (!client) return skip("Providers")
    const integrations: IntegrationInfo[] = yield* request((signal) =>
      client.integration.list({ location }, { signal }),
    ).pipe(
      Effect.map((response) => response.data),
      Effect.orElseSucceed(() => []),
    )
    const models: number = yield* request((signal) => client.model.list({ location }, { signal })).pipe(
      Effect.map((response) => response.data.length),
      Effect.orElseSucceed(() => 0),
    )
    const connected = integrations.filter((integration) => integration.connections.length > 0)
    const modelLine = { status: models > 0 ? ("ok" as const) : ("warn" as const), label: "models", detail: `${models} available` }
    if (connected.length === 0)
      return section("Providers", [
        { status: "warn", label: "credentials", detail: "none connected. Run `3mcode setup` or `3mcode auth login`" },
        modelLine,
      ])
    return section("Providers", [
      ...connected.map(
        (integration): Line => ({
          status: "ok",
          label: integration.id,
          detail: `${integration.name} (${integration.connections.map((connection) => connection.type).join(", ")})`,
        }),
      ),
      modelLine,
    ])
  })

const mcp = (client: Client | undefined) =>
  Effect.gen(function* () {
    if (!client) return skip("MCP servers")
    const servers: McpServer[] = yield* request((signal) => client.mcp.list({ location }, { signal })).pipe(
      Effect.map((response) => response.data),
      Effect.orElseSucceed(() => []),
    )
    if (servers.length === 0) return section("MCP servers", [{ status: "ok", label: "mcp", detail: "none configured" }])
    return section("MCP servers", servers.map(mcpLine))
  })

const mcpLine = (server: McpServer): Line => {
  const status = server.status.status
  if (status === "connected") return { status: "ok", label: server.name, detail: "connected" }
  if (status === "needs_auth")
    return { status: "warn", label: server.name, detail: `needs authentication: \`3mcode mcp auth ${server.name}\`` }
  if (status === "failed") return { status: "fail", label: server.name, detail: `failed: ${server.status.error}` }
  return { status: "warn", label: server.name, detail: status }
}

const plugins = (client: Client | undefined) =>
  Effect.gen(function* () {
    if (!client) return skip("Plugins")
    // Give a cold Location a moment to activate before reading.
    yield* waitForPlugins(client, location.directory).pipe(Effect.ignore)
    const list: PluginInfo[] = yield* request((signal) => client.plugin.list({ location }, { signal })).pipe(
      Effect.map((response) => response.data),
      Effect.orElseSucceed(() => []),
    )
    const failed = list.filter((plugin) => plugin.state.status === "failed")
    if (failed.length === 0)
      return section("Plugins", [{ status: "ok", label: "plugins", detail: `${list.length} loaded` }])
    return section(
      "Plugins",
      failed.map((plugin) => ({
        status: "fail",
        label: plugin.id ?? plugin.source.type,
        detail: plugin.state.status === "failed" ? plugin.state.error : "",
      })),
    )
  })

const tools = Effect.gen(function* () {
  const version = (command: string) => {
    const found = Bun.which(command)
    if (!found) return undefined
    const result = Bun.spawnSync([found, "--version"], { stdout: "pipe", stderr: "ignore" })
    return result.exitCode === 0 ? result.stdout.toString().trim().split(/\r?\n/)[0] : undefined
  }
  const git = version("git")
  const bun = version("bun")
  const lines: Line[] = [
    { status: git ? "ok" : "warn", label: "git", detail: git ?? "not found on PATH; snapshots and worktrees need it" },
    { status: "ok", label: "node", detail: `v${process.versions.node}` },
    ...(bun ? [{ status: "ok" as const, label: "bun", detail: `bun ${bun}` }] : []),
    { status: "ok", label: "ripgrep", detail: "bundled" },
  ]
  if (process.platform === "win32") {
    // A bare `bash` on PATH is often the WSL launcher (system32\bash.exe or the Store shim), which cannot run
    // Git-style shell commands against Windows paths; prefer Git for Windows' bash next to git.exe, whichever
    // of its layouts git.exe is on PATH from (cmd, mingw64\bin, mingw32\bin or bin).
    const git = Bun.which("git")
    const gitBash = git
      ? [0, 1, 2, 3, 4]
          .map((up) => path.join(path.dirname(git), ...Array.from({ length: up }, () => ".."), "bin", "bash.exe"))
          .find((candidate) => existsSync(candidate))
      : undefined
    const wslShims = [
      path.join(process.env.SystemRoot ?? "C:\\Windows", "System32", "bash.exe"),
      path.join(process.env.LOCALAPPDATA ?? "", "Microsoft", "WindowsApps", "bash.exe"),
    ]
    const bash = gitBash ?? Bun.which("bash")
    const wsl = bash ? wslShims.some((shim) => shim.toLowerCase() === bash.toLowerCase()) : false
    lines.push({
      status: bash && !wsl ? "ok" : "warn",
      label: "shell",
      detail:
        bash && !wsl
          ? `Git Bash at ${bash}`
          : wsl
            ? "only the WSL bash is on PATH; install Git for Windows for agents' shell commands"
            : "Git Bash not found; some agents' shell commands expect it",
    })
  }
  return section("Tools", lines)
})

const proxy = (): Section => {
  const vars = ["HTTP_PROXY", "HTTPS_PROXY", "http_proxy", "https_proxy"]
  const set = vars.filter((name) => process.env[name])
  if (set.length === 0) return section("Proxy", [{ status: "ok", label: "proxy", detail: "none configured" }])
  const noProxy = [process.env.NO_PROXY, process.env.no_proxy].filter(Boolean).join(",")
  const local = /127\.0\.0\.1|localhost/.test(noProxy)
  return section("Proxy", [
    ...set.map(
      (name): Line => ({
        status: "ok",
        label: name,
        detail: process.env[name]!.replace(/\/\/[^@/]*@/, "//<redacted>@"),
      }),
    ),
    {
      status: local ? "ok" : "warn",
      label: "NO_PROXY",
      detail: local ? "covers 127.0.0.1" : "does not list 127.0.0.1; the local service bypasses the proxy regardless",
    },
  ])
}

const writable = (directory: string) =>
  Effect.promise(async () => {
    const probe = path.join(directory, `.3mcode-doctor-${process.pid}`)
    try {
      await Bun.write(probe, "")
      await unlink(probe)
      return "writable" as const
    } catch (error) {
      if ((error as { code?: string }).code === "ENOENT") return "missing" as const
      return "readonly" as const
    }
  })

function section(title: string, lines: ReadonlyArray<Line>): Section {
  const status = lines.some((line) => line.status === "fail")
    ? "fail"
    : lines.some((line) => line.status === "warn")
      ? "warn"
      : lines.length === 0 || lines.every((line) => line.status === "skip")
        ? "skip"
        : "ok"
  return { title, status, lines }
}

function render(report: Report) {
  const header = [
    `3mcode ${report.version} (${report.channel})  ${report.platform}  node ${report.node}`,
    `project ${report.project}`,
    "",
  ]
  const body = report.sections.flatMap((item) => [
    `${icons[item.status]} ${item.title}`,
    ...item.lines.map((line) => `  ${icons[line.status]} ${line.label.padEnd(16)} ${line.detail}`),
    "",
  ])
  const checked = report.sections.filter((item) => item.status !== "skip")
  const failed = checked.filter((item) => item.status === "fail").length
  const warned = checked.filter((item) => item.status === "warn").length
  const tail =
    failed > 0
      ? `${failed} section(s) failed, ${warned} warning(s). Fix the ✗ items above.`
      : warned > 0
        ? `No failures, ${warned} warning(s).`
        : "All checks passed."
  return [...header, ...body, tail, `New to 3mcode? Run \`3mcode guide start\`, or /guide in the TUI.`, ""].join(EOL)
}
