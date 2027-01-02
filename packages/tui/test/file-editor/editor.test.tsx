import { expect, test } from "bun:test"
/** @jsxImportSource @opentui/solid */
import { testRender } from "@opentui/solid"
import { mkdtemp, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { tmpdir } from "node:os"

// The editor's wording follows the system language; the tests read English.
process.env.OPENCODE_LANG = "en"

import type { EditorResult } from "../../src/file-editor/editor.js"
const { FileEditor } = await import("../../src/file-editor/editor.js")
const { load } = await import("../../src/file-editor/document.js")
const themeModule = await import("../../src/theme/index.js")
const { resolveThemeDocument } = await import("@opencode/theme/tui")

const theme = resolveThemeDocument(
  themeModule.parseTheme(themeModule.allThemes()[themeModule.DEFAULT_THEME]!, themeModule.DEFAULT_THEME),
  "dark",
)

async function start(
  content = "const a = 1\nconst b = 2\nconst c = 3\n",
  options: { line?: number; readonly?: boolean; width?: number } = {},
) {
  const dir = await mkdtemp(path.join(tmpdir(), "3mcode-editor-"))
  const file = path.join(dir, "sample.ts")
  await writeFile(file, content)
  const document = await load(file)
  const exit = Promise.withResolvers<EditorResult>()
  const app = await testRender(
    () => (
      <FileEditor
        document={document}
        theme={theme}
        syntax={undefined}
        root={dir}
        line={options.line}
        readonly={options.readonly}
        onExit={exit.resolve}
        onLoad={(path) => load(path)}
      />
    ),
    { width: options.width ?? 60, height: 10 },
  )
  await app.renderOnce()
  const frame = () => app.captureCharFrame()
  // The mock takes key codes by their names; arrows and the like have named codes, letters and symbols go as typed.
  const codes: Record<string, string> = {
    down: "ARROW_DOWN",
    up: "ARROW_UP",
    left: "ARROW_LEFT",
    right: "ARROW_RIGHT",
    escape: "ESCAPE",
    return: "RETURN",
  }
  const key = async (name: string, modifiers?: { ctrl?: boolean; shift?: boolean }) => {
    app.mockInput.pressKey(codes[name] ?? name, modifiers)
    await app.renderOnce()
  }
  const type = async (text: string) => {
    await app.mockInput.typeText(text)
    await app.renderOnce()
  }
  return { app, exit, file, frame, key, type, dispose: () => app[Symbol.asyncDispose]() }
}

test("the editor shows the file with line numbers, a status line and the shortcut bar", async () => {
  const editor = await start(undefined, { width: 120 })
  try {
    expect(editor.frame()).toContain("const a = 1")
    expect(editor.frame()).toContain("const c = 3")
    expect(editor.frame()).toContain("Ln 1, Col 1")
    expect(editor.frame()).toContain("Ctrl+S")
    expect(editor.frame()).toContain("Quit")
    expect(editor.frame()).toContain("3 lines")
  } finally {
    await editor.dispose()
  }
})

test("typing edits, Ctrl+S saves to the file, Ctrl+Q quits", async () => {
  const editor = await start()
  try {
    await editor.type("x")
    expect(editor.frame()).toContain("xconst a = 1")
    expect(editor.frame()).toContain("● sample.ts")
    await editor.key("s", { ctrl: true })
    // Saving is asynchronous; the status line says when it is done.
    await editor.app.waitForFrame((frame) => frame.includes("Saved"))
    expect(await readFile(editor.file, "utf8")).toBe("xconst a = 1\nconst b = 2\nconst c = 3\n")
    await editor.key("q", { ctrl: true })
    expect(await editor.exit.promise).toEqual({ path: editor.file, saved: true })
  } finally {
    await editor.dispose()
  }
})

test("quitting with unsaved changes asks; Escape stays, Quit without saving leaves the file alone", async () => {
  const editor = await start()
  try {
    await editor.key("down")
    await editor.type("y")
    expect(editor.frame()).toContain("yconst b = 2")
    await editor.key("q", { ctrl: true })
    expect(editor.frame()).toContain("There are unsaved changes")
    expect(editor.frame()).toContain("Save and quit")
    await editor.key("escape")
    expect(editor.frame()).toContain("yconst b = 2")
    await editor.key("q", { ctrl: true })
    await editor.key("right")
    await editor.key("return")
    expect(await editor.exit.promise).toEqual({ path: editor.file, saved: false })
    expect(await readFile(editor.file, "utf8")).toBe("const a = 1\nconst b = 2\nconst c = 3\n")
  } finally {
    await editor.dispose()
  }
})

test("Ctrl+/ comments the line, Ctrl+Z undoes, Ctrl+Y redoes, Tab indents", async () => {
  const editor = await start()
  try {
    await editor.key("/", { ctrl: true })
    expect(editor.frame()).toContain("// const a = 1")
    await editor.key("z", { ctrl: true })
    expect(editor.frame()).toContain(" const a = 1")
    expect(editor.frame()).not.toContain("// const a = 1")
    await editor.key("y", { ctrl: true })
    expect(editor.frame()).toContain("// const a = 1")
    await editor.key("z", { ctrl: true })
    await app_tab(editor)
    expect(editor.frame()).toContain("    const a = 1")
  } finally {
    await editor.dispose()
  }
})

async function app_tab(editor: Awaited<ReturnType<typeof start>>) {
  editor.app.mockInput.pressTab()
  await editor.app.renderOnce()
}

test("Ctrl+F finds and counts, Enter moves to the next match, Escape closes the panel", async () => {
  const editor = await start("alpha beta\ngamma alpha\n")
  try {
    await editor.key("f", { ctrl: true })
    await editor.type("alpha")
    expect(editor.frame()).toContain("1/2")
    await editor.key("return")
    expect(editor.frame()).toContain("2/2")
    await editor.key("escape")
    expect(editor.frame()).not.toContain("Type to search")
  } finally {
    await editor.dispose()
  }
})

test("a line given on start is where the cursor is, and read-only refuses edits", async () => {
  const editor = await start("one\ntwo\nthree\n", { line: 2, readonly: true })
  try {
    expect(editor.frame()).toContain("Ln 2, Col 1")
    expect(editor.frame()).toContain("read-only")
    await editor.type("z")
    expect(editor.frame()).not.toContain("ztwo")
  } finally {
    await editor.dispose()
  }
})
