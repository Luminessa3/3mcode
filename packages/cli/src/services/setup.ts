import { Global } from "@opencode/util/global"
import { Effect } from "effect"
import { parse, type ParseError } from "jsonc-parser"
import path from "node:path"

// The setup `3mcode ssh` gives the server it starts on another machine: the models configured on this one, with their
// keys, and its MCP servers. A provider that runs on this machine is reached from there through the connection on the
// same port, so its address reads the same on both sides and outlives a reconnect.

export type Carried = {
  /** The ids of the providers carried. */
  readonly providers: readonly string[]
  /** The ones among them that run on this machine. */
  readonly local: readonly string[]
  /** The names of the MCP servers carried. */
  readonly mcp: readonly string[]
  /** The ports on this machine those providers listen on; the remote host reaches each through its own forward. */
  readonly ports: readonly number[]
  /** The configuration as one line of ASCII JSON. */
  readonly json: string
}

const files = ["opencode.json", "opencode.jsonc"]
// What a configuration says about models: its providers, under the current key or the former one, its default models,
// and its MCP servers.
const carried = ["providers", "provider", "model", "small_model", "mcp"] as const
const address = /^baseurl$/i
const loopback = new Set(["127.0.0.1", "localhost", "0.0.0.0", "::1", "[::1]"])

/** The configuration on this machine: its global files, then what the `OPENCODE_CONFIG` and `OPENCODE_CONFIG_CONTENT` variables name. */
export const local = Effect.fn("cli.setup.local")(function* () {
  const global = yield* Global.Service
  const texts = [
    ...(yield* Effect.forEach(files, (name) => read(path.join(global.config, name)))),
    ...(process.env.OPENCODE_CONFIG ? [yield* read(process.env.OPENCODE_CONFIG)] : []),
    process.env.OPENCODE_CONFIG_CONTENT ?? "",
  ]
  return fromTexts(texts)
})

const read = (file: string) => Effect.tryPromise(() => Bun.file(file).text()).pipe(Effect.orElseSucceed(() => ""))

/** The setup in configuration texts, each layering onto the ones before it as the server layers its files. */
export function fromTexts(texts: readonly string[]) {
  const config: Record<string, unknown> = {}
  for (const text of texts) {
    const parsed = parse(substitute(text.replace(/^\uFEFF/, "")), [], { allowTrailingComma: true })
    if (!plain(parsed)) continue
    for (const key of carried) {
      const value = parsed[key]
      if (value !== undefined) config[key] = overlay(config[key], value)
    }
  }
  return fromConfig(config)
}

/** The setup a configuration names, or undefined when it names none. */
export function fromConfig(config: Record<string, unknown>): Carried | undefined {
  const named = Object.fromEntries(carried.filter((key) => config[key] !== undefined).map((key) => [key, config[key]]))
  if (!Object.keys(named).length) return
  const providers = ["providers", "provider"].flatMap((key) =>
    Object.entries((config[key] ?? {}) as Record<string, unknown>),
  )
  const ports = new Set<number>()
  const local = providers
    .filter(([, provider]) => listen(provider, (port) => ports.add(port)))
    .map(([id]) => id)
  const servers = plain(named.mcp) ? named.mcp.servers : undefined
  return {
    providers: [...new Set(providers.map(([id]) => id))],
    local,
    mcp: plain(servers) ? Object.keys(servers) : [],
    ports: [...ports],
    // ASCII, so the line reads the same whatever locale the remote host's shell has.
    json: JSON.stringify(named).replace(
      /[\u007f-\uffff]/g,
      (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`,
    ),
  }
}

// Reports the port of every base URL on this machine's loopback address in `value`, and whether there was one.
function listen(value: unknown, found: (port: number) => void): boolean {
  if (Array.isArray(value)) return value.some((item) => listen(item, found))
  if (!plain(value)) return false
  return Object.entries(value).some(([key, item]) => {
    const port = address.test(key) ? here(item) : undefined
    if (port !== undefined) found(port)
    return port !== undefined || listen(item, found)
  })
}

// The port a base URL on this machine's loopback address names.
function here(value: unknown) {
  if (typeof value !== "string") return
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return
  }
  if (!loopback.has(url.hostname)) return
  return Number(url.port) || (url.protocol === "https:" ? 443 : 80)
}

// Plain objects merge key by key, so a later file adds providers and servers and replaces only what it names.
function overlay(lower: unknown, upper: unknown): unknown {
  if (!plain(lower) || !plain(upper)) return upper
  return {
    ...lower,
    ...Object.fromEntries(
      Object.entries(upper).map(([key, value]) => [key, key in lower ? overlay(lower[key], value) : value]),
    ),
  }
}

// `{env:NAME}` in a configuration is replaced before parsing, as the server does when it reads the file itself.
function substitute(text: string) {
  if (!text.includes("{env:")) return text
  const replace = (escape: boolean) =>
    text.replace(/\{env:([^}]+)\}/g, (_, name: string) => {
      const value = process.env[name] ?? ""
      return escape ? JSON.stringify(value).slice(1, -1) : value
    })
  const raw = replace(false)
  const errors: ParseError[] = []
  parse(raw, errors, { allowTrailingComma: true })
  return errors.length ? replace(true) : raw
}

function plain(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

export * as Setup from "./setup"