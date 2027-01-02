/** @jsxImportSource @opentui/solid */
// Starting the editor: the renderer, the user's theme, and the editor component, kept apart from the chat TUI.

import { render } from "@opentui/solid"
import { createCliRenderer, type CliRenderer, type SyntaxStyle, type TerminalColors } from "@opentui/core"
import { generateSyntax, resolveThemeDocument, themeModes, type ResolvedTheme } from "@opencode/theme/tui"
import { Global } from "@opencode/util/global"
import {
  DEFAULT_THEME,
  allThemes,
  getOpenCodeTheme,
  isThemeSource,
  parseTheme,
  type ThemeDocumentSource,
} from "../theme/index.js"
import { discoverThemes } from "../theme/discovery.js"
import { generateSystem, terminalMode } from "../theme/system.js"
import { configDirectories } from "../util/config-directories.js"
import { destroyRenderer } from "../util/renderer.js"
import path from "node:path"
import { load, normalizeEncoding, parseTarget, type Document } from "./document.js"
import { FileEditor, type EditorResult } from "./editor.js"

export interface RunEditorInput {
  /** A path, optionally `path:line` or `path:line:column`; empty to start with the file picker. */
  readonly file: string
  /** An encoding named by the user, which wins over detection when the file has no byte order mark. */
  readonly encoding?: string
  readonly readonly?: boolean
  readonly wrap?: boolean
  /** The theme the user configured, as `opencode.json` states it. */
  readonly theme?: { readonly name?: string; readonly mode?: "dark" | "light" }
  readonly stdin?: NodeJS.ReadStream
}

export interface RunEditorResult {
  readonly path: string
  /** The file on disk holds the editor's text. */
  readonly saved: boolean
  /** The line and column the cursor was on, one-based. */
  readonly line: number
  readonly column: number
}

/** Opens the file in the terminal editor and resolves when the user quits it. */
export async function runEditor(input: RunEditorInput): Promise<RunEditorResult> {
  const pick = !input.file.trim()
  const target = pick ? { path: path.join(process.cwd(), "Untitled.txt") } : parseTarget(input.file)
  // Without a file the editor starts in its file picker; until one is chosen there is nothing to save.
  const document: Document = pick
    ? {
        path: target.path,
        text: "",
        encoding: "utf-8",
        eol: process.platform === "win32" ? "crlf" : "lf",
        finalNewline: true,
        mtimeMs: 0,
        size: 0,
      }
    : await load(target.path, { encoding: normalizeEncoding(input.encoding) })
  const renderer = await createCliRenderer({
    stdin: input.stdin,
    exitOnCtrlC: false,
    useMouse: true,
    useKittyKeyboard: {},
    autoFocus: false,
    targetFps: 60,
    clearOnShutdown: true,
    screenMode: "alternate-screen",
    consoleMode: "disabled",
  })
  const palette = await renderer.getPalette({ size: 256 }).catch(() => undefined)
  const mode =
    (palette && terminalMode(palette)) ??
    renderer.themeMode ??
    (await renderer.waitForThemeMode(300)) ??
    input.theme?.mode ??
    "dark"
  const theme = await resolveTheme(renderer, input.theme?.name, palette, mode)
  renderer.setBackgroundColor(theme.background.base)
  renderer.setSelectionColors(theme.background.selection, theme.text.selection)
  renderer.setTerminalTitle(`${document.path} — 3mcode edit`)

  const result: Partial<EditorResult> = {}
  let position = { line: target.line ?? 1, column: target.column ?? 1 }
  await render(
    () => (
      <FileEditor
        document={document}
        theme={theme}
        syntax={theme.highlight}
        root={process.cwd()}
        pick={pick}
        readonly={input.readonly}
        wrap={input.wrap}
        line={target.line}
        column={target.column}
        onExit={(exit) => {
          Object.assign(result, exit)
          destroyRenderer(renderer)
        }}
        onLoad={(path, encoding) => load(path, { encoding })}
      />
    ),
    renderer,
  ).catch(() => {})
  await renderer.closed.catch(() => {})
  return { path: result.path ?? document.path, saved: result.saved ?? false, ...position }
}

/** The theme's colors, and the syntax style made from them for the text; the theme's own `syntax` field is its color table. */
export type EditorTheme = ResolvedTheme & { readonly highlight: SyntaxStyle | undefined }

/** The configured theme by name, from the built-in catalogue or the user's own; OpenCode's theme when the name is unknown. */
async function resolveTheme(
  renderer: CliRenderer,
  name: string | undefined,
  colors: TerminalColors | undefined,
  mode: "dark" | "light",
): Promise<EditorTheme> {
  const requested = name ?? DEFAULT_THEME
  const source = await themeSource(requested, colors, mode).catch(() => undefined)
  const resolved =
    source === undefined
      ? resolveThemeDocument(parseTheme(getOpenCodeTheme()), mode)
      : (() => {
          const document = parseTheme(source, requested)
          return resolveThemeDocument(
            document,
            themeModes(document).includes(mode) ? mode : (themeModes(document)[0] ?? mode),
          )
        })()
  return { ...resolved, highlight: renderer.isDestroyed ? undefined : generateSyntax(resolved, renderer.nativeScene) }
}

async function themeSource(
  name: string,
  colors: TerminalColors | undefined,
  mode: "dark" | "light",
): Promise<ThemeDocumentSource | undefined> {
  if (name === "system") return colors ? generateSystem(colors, mode) : undefined
  const custom = await discoverThemes(
    configDirectories(process.env.OPENCODE_CONFIG_DIR ?? Global.Path.config, process.cwd()),
  )
  const source = custom[name] ?? allThemes()[name]
  return source !== undefined && isThemeSource(source) ? source : undefined
}

export type { Document }
