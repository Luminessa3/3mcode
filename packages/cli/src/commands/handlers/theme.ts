import { EOL } from "node:os"
import { readFile, writeFile } from "node:fs/promises"
import { applyEdits, modify, parse } from "jsonc-parser"
import { Effect, Option } from "effect"
import { Global } from "@opencode/util/global"
import { allThemes, DEFAULT_THEME } from "@opencode/tui/theme"
import { discoverThemes } from "@opencode/tui/theme/discovery"
import { configDirectories } from "@opencode/tui/util/config-directories"
import { Commands } from "../../commands/commands"
import { Runtime } from "../../framework/runtime"
import { resolveConfigPath } from "./mcp/add"

// The 3mcode themes lead the list, the default first; everything after them is OpenCode's catalogue plus user themes.
const OURS = ["3mcode-amber", "3mcode-sky", "3mcode-sakura", "3mcode-spring"]
const LABELS: Record<string, string> = {
  "3mcode-amber": "暖橘 · amber (default)",
  "3mcode-sky": "天蓝 · sky blue",
  "3mcode-sakura": "樱花粉 · sakura pink",
  "3mcode-spring": "青春绿 · spring green",
  system: "follow the terminal palette",
}

export default Runtime.handler(
  Commands.commands.theme,
  Effect.fn("cli.theme")(function* (input) {
    const global = yield* Global.Service
    const configPath = yield* Effect.promise(() => resolveConfigPath(global.config))
    const text = yield* Effect.promise(() => readFile(configPath, "utf8").catch(() => "{}"))
    const current = readTheme(text)
    const themes: Record<string, unknown> = {
      ...allThemes(),
      ...(yield* Effect.promise(() => discoverThemes(configDirectories(global.config, process.cwd())))),
    }
    const requested = Option.getOrUndefined(input.name)
    const mode = Option.getOrUndefined(input.mode)

    if (requested === "list") return printList(themes, current.name)
    if (requested && !themes[requested])
      return yield* Effect.fail(new Error(`Unknown theme "${requested}". Run \`3mcode theme list\``))
    if (!requested && !mode) {
      process.stdout.write(
        current.name
          ? `Current theme: ${current.name}${current.mode ? ` (mode: ${current.mode})` : ""}${EOL}Switch with \`3mcode theme <name>\`; run \`3mcode theme list\` for every theme.${EOL}`
          : `No theme configured; the default is ${DEFAULT_THEME}.${EOL}Switch with \`3mcode theme <name>\`; run \`3mcode theme list\` for every theme.${EOL}`,
      )
      return
    }

    const formatting = { formattingOptions: { tabSize: 2, insertSpaces: true } }
    // Hand-edited v1 configs may still say `"theme": "opencode"`; turn that into the v2 object before editing it.
    const base = current.legacy
      ? applyEdits(text, modify(text, ["theme"], current.name === undefined ? {} : { name: current.name }, formatting))
      : text
    // Each edit applies to the previous result. Two `modify()` calls on the same text can produce overlapping
    // edits (both replace a whole `{}` document, say), which `applyEdits` either rejects or writes twice.
    let next = base
    if (requested) next = applyEdits(next, modify(next, ["theme", "name"], requested, formatting))
    if (mode) next = applyEdits(next, modify(next, ["theme", "mode"], mode, formatting))
    yield* Effect.promise(() => writeFile(configPath, next))
    if (requested) process.stdout.write(`Theme set to ${requested}${LABELS[requested] ? ` — ${LABELS[requested]}` : ""}${EOL}`)
    if (mode) process.stdout.write(`Mode set to ${mode}${EOL}`)
    process.stdout.write(`Saved to ${configPath}. The TUI applies it on the next start or with /reload.${EOL}`)
  }),
)

function readTheme(text: string) {
  const errors: Parameters<typeof parse>[1] = []
  const parsed: unknown = parse(text, errors, { allowTrailingComma: true })
  const theme = typeof parsed === "object" && parsed !== null && "theme" in parsed ? parsed.theme : undefined
  if (typeof theme === "string") return { name: theme, mode: undefined, legacy: true }
  const object = typeof theme === "object" && theme !== null && !Array.isArray(theme) ? theme : undefined
  const name = object !== undefined && "name" in object ? object.name : undefined
  const mode = object !== undefined && "mode" in object ? object.mode : undefined
  return {
    name: typeof name === "string" ? name : undefined,
    mode: typeof mode === "string" ? mode : undefined,
    legacy: theme !== undefined && object === undefined,
  }
}

function printList(themes: Record<string, unknown>, current: string | undefined) {
  const names = Object.keys(themes).toSorted((a, b) => a.localeCompare(b))
  const ours = OURS.filter((name) => names.includes(name))
  const rest = names.filter((name) => !ours.includes(name) && name !== "system")
  const mark = (name: string) => (name === current ? " (current)" : "")
  const row = (name: string, label = "") => `  ${name.padEnd(18)} ${label}${mark(name)}`
  process.stdout.write(
    [
      "3mcode themes:",
      ...ours.map((name) => row(name, LABELS[name])),
      "",
      "OpenCode themes:",
      ...rest.map((name) => row(name)),
      row("system", LABELS.system),
      "",
      `Switch with \`3mcode theme <name>\`; the default is ${DEFAULT_THEME}. Pin light or dark with \`--mode\`.`,
      "",
    ].join(EOL),
  )
}
