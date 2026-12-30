export * as TraeDeployPlugin from "./trae-deploy.js"

import { define } from "@opencode/plugin/effect/plugin"
import { Global } from "@opencode/util/global"
import { Effect } from "effect"
import { readFile } from "node:fs/promises"
import path from "node:path"
import { TraeDeploy } from "../trae-deploy.js"

export const NAME = "trae-deploy"

/** Where `3mcode trae context` stores the runtime context; `TRA_DEPLOY_ENV` overrides the location. */
export const contextFile = (config: string) =>
  process.env.TRAE_DEPLOY_ENV ?? path.join(config, "trae-deploy.env")

/**
 * The `TRAE_*` runtime context the deployment CLI insists on (`TRAE_PROJECT_ID` and `TRAE_CHAT_SESSION_ID` at the
 * least). It comes from a Trae chat session, so it cannot ship with 3mcode: `3mcode trae context` captures it
 * from a running Trae into `trae-deploy.env`, and this reads it back. Returns `{}` when the file is absent.
 */
export async function readContext(file: string): Promise<Record<string, string>> {
  const text = await readFile(file, "utf8").catch(() => "")
  const vars: Record<string, string> = {}
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Z][A-Z0-9_]*)=(.*)$/)
    if (match) vars[match[1]] = match[2].trim().replace(/^["']|["']$/g, "")
  }
  return vars
}

/**
 * Ships the TRAE one-click deployment MCP inside 3mcode: the bundle is embedded in the binary, extracted to the
 * cache on first use and started over stdio. It reuses the login of a locally installed TRAE IDE; the only
 * setup is the runtime context in `trae-deploy.env`. A `trae-deploy` entry in the user's own config still wins,
 * which is how `mcp.servers.trae-deploy.disabled: true` turns it off.
 */
export const Plugin = define({
  id: "3mcode.trae-deploy",
  effect: Effect.fn(function* (ctx) {
    const global = yield* Global.Service
    const runtime = TraeDeploy.runtime()
    if (!runtime) {
      yield* Effect.logWarning("built-in trae-deploy MCP skipped: neither node nor bun is on PATH")
      return
    }
    const server = yield* Effect.tryPromise({
      try: () => TraeDeploy.materialize(global.cache),
      catch: (cause) => new Error(`could not extract the built-in trae-deploy bundle: ${cause}`),
    }).pipe(Effect.catch((error) => Effect.logWarning(error.message).pipe(Effect.as(undefined))))
    if (!server) return
    const environment = yield* Effect.promise(() => readContext(contextFile(global.config)))
    if (!environment.TRAE_PROJECT_ID)
      yield* Effect.logInfo("trae-deploy has no runtime context yet; run `3mcode trae context` with TRAE running")
    yield* ctx.mcp.transform((editor) => {
      if (!editor.get(NAME)) editor.set(NAME, { type: "local", command: [runtime, server], environment })
    })
  }),
})
