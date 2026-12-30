import { EOL } from "node:os"
import path from "node:path"
import { readFile, rm, writeFile } from "node:fs/promises"
import { Effect } from "effect"
import { Global } from "@opencode/util/global"
import { Commands } from "../../../commands/commands"
import { Runtime } from "../../../framework/runtime"
import { TraeContext } from "../../../services/trae-context"

// Mirrors the built-in MCP plugin, which reads the same file into the server's environment.
const contextFile = (config: string) => process.env.TRAE_DEPLOY_ENV ?? path.join(config, "trae-deploy.env")
const REQUIRED = ["TRAE_PROJECT_ID", "TRAE_CHAT_SESSION_ID"]

export default Runtime.handler(
  Commands.commands.trae.commands.context,
  Effect.fn("cli.trae.context")(function* (input) {
    const global = yield* Global.Service
    const file = contextFile(global.config)
    if (input.clear) {
      yield* Effect.promise(() => rm(file, { force: true }))
      process.stdout.write(`Removed ${file}${EOL}`)
      return
    }
    const current: Record<string, string> = yield* Effect.promise(() =>
      readFile(file, "utf8").then(parse, () => ({})),
    )
    if (input.status) {
      const keys = Object.keys(current).filter((key) => key.startsWith("TRAE_"))
      process.stdout.write(
        keys.length === 0
          ? `No runtime context at ${file}. Run \`3mcode trae context\` while a Trae chat session is open.${EOL}`
          : [
              `${file}`,
              ...keys.map((key) => `  ${key.padEnd(32)} ${REQUIRED.includes(key) ? "required" : ""}`),
              `  ${"status".padEnd(32)} ${REQUIRED.every((key) => current[key]) ? "complete" : "incomplete"}`,
            ].join(EOL) + EOL,
      )
      return
    }
    if (process.platform !== "win32") {
      process.stdout.write(
        [
          `Capturing works on Windows only, where TRAE runs. On ${process.platform}, put the TRAE_* variables in`,
          `${file} by hand (TRAE_PROJECT_ID and TRAE_CHAT_SESSION_ID at the least) and set TRAE_DEPLOY_EXE to a`,
          "trae-deploy binary for this platform.",
        ].join(EOL) + EOL,
      )
      return
    }
    process.stdout.write("Reading the TRAE runtime context from running processes..." + EOL)
    const found = yield* Effect.sync(() => TraeContext.capture())
    if (!found) {
      process.stdout.write(
        [
          `No running process carries the TRAE deployment context (${REQUIRED.join(", ")}).`,
          "It exists only inside a Trae chat session that has used its tools:",
          "  1. Open TRAE and sign in.",
          '  2. Tell its AI: "请确认部署功能已登录可用"',
          "  3. Keep that chat open and run `3mcode trae context` again.",
          `An existing context file is kept: ${file}`,
        ].join(EOL) + EOL,
      )
      if (!REQUIRED.every((key) => current[key])) process.exitCode = 1
      return
    }
    const sorted = Object.fromEntries(Object.entries(found.vars).toSorted(([a], [b]) => a.localeCompare(b)))
    yield* Effect.promise(() => writeFile(file, Object.entries(sorted).map(([k, v]) => `${k}=${v}`).join("\n") + "\n"))
    process.stdout.write(
      [
        `Captured ${Object.keys(sorted).length} TRAE_* variables from ${found.name} (PID ${found.pid}).`,
        `Saved to ${file}. The built-in trae-deploy MCP loads it on the next start or /reload.`,
      ].join(EOL) + EOL,
    )
  }),
)

function parse(text: string) {
  const vars: Record<string, string> = {}
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Z][A-Z0-9_]*)=(.*)$/)
    if (match) vars[match[1]] = match[2].trim().replace(/^["']|["']$/g, "")
  }
  return vars
}
