/** @jsxImportSource @opentui/solid */
// The editor itself: a document area with line numbers, a status line, and a bottom area that shows the
// shortcut bar or, while something is asked of the user, the panel doing the asking, as nano does with its prompts.
// Editing is OpenTUI's textarea; what is added here is the keying a file editor needs, the highlighting, and the chrome.

import { For, Show, createMemo, createSignal, onCleanup, onMount } from "solid-js"
import { useKeyboard, useRenderer } from "@opentui/solid"
import { useTerminalDimensions } from "../util/terminal-dimensions.js"
import {
  TextAttributes,
  type ColorInput,
  decodePasteBytes,
  getTreeSitterClient,
  type KeyEvent,
  type PasteEvent,
  SyntaxStyle,
  type TextareaRenderable,
} from "@opentui/core"
import type { ResolvedTheme } from "@opencode/theme/tui"
import { filetype } from "../util/filetype.js"
import { createTuiClipboard } from "../clipboard.js"
import {
  detectIndent,
  type Document,
  type Indent,
  indentLabel,
  indentUnit,
  lineComment,
  save,
  stamp,
  toggleComment,
} from "./document.js"
import { t } from "./i18n.js"
import { label as keyLabel, matches, which } from "./keys.js"
import { defaultSearch, find, replaceAll, type Match } from "./search.js"
import {
  ConfirmPanel,
  FilePicker,
  GotoPanel,
  HelpPanel,
  PalettePanel,
  SearchPanel,
  TextPromptPanel,
} from "./overlays.js"

export type Mode =
  | "normal"
  | "search"
  | "replace"
  | "goto"
  | "palette"
  | "help"
  | "confirm"
  | "open"
  | "saveas"
  | "encoding"

export interface EditorResult {
  readonly path: string
  /** The file on disk holds the editor's text. */
  readonly saved: boolean
}

export interface EditorInput {
  readonly document: Document
  readonly theme: ResolvedTheme
  readonly syntax: SyntaxStyle | undefined
  readonly readonly?: boolean
  /** Where the cursor starts, one-based. */
  readonly line?: number
  readonly column?: number
  readonly wrap?: boolean
  /** The directory relative paths and the file picker start from. */
  readonly root: string
  /** Start with the file picker open, for an editor started without a file. */
  readonly pick?: boolean
  readonly onExit: (result: EditorResult) => void
  readonly onLoad: (path: string, encoding?: Document["encoding"]) => Promise<Document>
}

export interface Command {
  readonly id: string
  readonly title: string
  readonly keys: readonly string[]
  readonly group: "file" | "edit" | "search" | "view" | "help"
  readonly run: () => void
}

/** The keys bound to each command, as the editor shows and matches them. */
export const BINDINGS: Record<string, readonly string[]> = {
  save: ["ctrl+s"],
  saveAs: ["ctrl+shift+s"],
  quit: ["ctrl+q"],
  search: ["ctrl+f"],
  replace: ["ctrl+r"],
  next: ["f3"],
  previous: ["shift+f3"],
  goto: ["ctrl+g"],
  palette: ["ctrl+p"],
  open: ["ctrl+o"],
  help: ["f1"],
  undo: ["ctrl+z"],
  redo: ["ctrl+y"],
  comment: ["ctrl+/", "ctrl+_"],
  duplicate: ["ctrl+shift+d"],
  moveUp: ["alt+up"],
  moveDown: ["alt+down"],
  indent: ["tab"],
  outdent: ["shift+tab"],
  wrap: ["alt+w"],
  cut: ["ctrl+x"],
  copy: ["ctrl+c"],
  paste: ["ctrl+v"],
  selectAll: ["ctrl+a"],
  selectLine: ["ctrl+l"],
  trim: ["ctrl+shift+t"],
}

const SYNTAX = 1
const FIND = 2
const CURRENT = 3
const LINE = 4

const SHORTCUTS: readonly (readonly (readonly [string, string, string])[])[] = [
  [
    ["ctrl+g", "跳行", "Go to"],
    ["ctrl+f", "搜索", "Find"],
    ["ctrl+r", "替换", "Replace"],
    ["ctrl+p", "命令", "Commands"],
    ["ctrl+o", "打开", "Open"],
    ["ctrl+s", "保存", "Save"],
    ["ctrl+q", "退出", "Quit"],
  ],
  [
    ["ctrl+z", "撤销", "Undo"],
    ["ctrl+y", "重做", "Redo"],
    ["ctrl+/", "注释", "Comment"],
    ["ctrl+shift+d", "复制行", "Duplicate"],
    ["alt+up", "上移行", "Move up"],
    ["alt+down", "下移行", "Move down"],
    ["f1", "帮助", "Help"],
  ],
]

const SEARCH_SHORTCUTS: readonly (readonly [string, string, string])[] = [
  ["enter", "下一个", "next"],
  ["shift+enter", "上一个", "previous"],
  ["alt+a", "全部替换", "replace all"],
  ["esc", "关闭", "close"],
]

export function FileEditor(props: EditorInput) {
  const renderer = useRenderer()
  const dimensions = useTerminalDimensions()
  const clipboard = createTuiClipboard(renderer)
  let input: TextareaRenderable | undefined
  let syntaxTimer: ReturnType<typeof setTimeout> | undefined
  let messageTimer: ReturnType<typeof setTimeout> | undefined
  let highlightVersion = 0
  let disposed = false
  let confirmResolve: ((choice: number) => void) | undefined

  const [doc, setDoc] = createSignal(props.document)
  const [readonly] = createSignal(props.readonly ?? false)
  const [dirty, setDirty] = createSignal(false)
  const [version, setVersion] = createSignal(0)
  const [cursor, setCursor] = createSignal({ row: 0, col: 0 })
  const [wrap, setWrap] = createSignal(props.wrap ?? true)
  const [mode, setMode] = createSignal<Mode>(props.pick ? "open" : "normal")
  const [unopened, setUnopened] = createSignal(props.pick ?? false)
  const [message, setMessage] = createSignal<{ text: string; error?: boolean } | undefined>()
  const [indent, setIndent] = createSignal<Indent>(detectIndent(props.document.text))
  const [search, setSearch] = createSignal({
    query: "",
    replacement: "",
    options: defaultSearch(),
    matches: [] as readonly Match[],
    current: 0,
    error: undefined as string | undefined,
  })
  const [confirm, setConfirm] = createSignal<{ text: string; choices: readonly string[] } | undefined>()
  const [gotoValue, setGotoValue] = createSignal("")
  const [paletteFilter, setPaletteFilter] = createSignal("")

  const language = createMemo(() => filetype(doc().path))
  const comment = createMemo(() => lineComment(doc().path))
  const name = createMemo(() => doc().path.split(/[\\/]/).pop() ?? doc().path)
  const lines = createMemo(() => {
    version()
    return input?.plainText.split("\n") ?? doc().text.split("\n")
  })
  const lineCount = createMemo(() => lines().length)
  // A file ending with a newline shows an empty line after its last one, where the cursor can go; it is not counted.
  const fileLines = createMemo(() => lineCount() - (lineCount() > 1 && (lines().at(-1) ?? "") === "" ? 1 : 0))
  const gutterWidth = createMemo(() => Math.max(3, String(lineCount()).length + 1))
  const text = () => input?.plainText ?? doc().text

  // The terminal title is a nicety; without a terminal session to title, as in a test, it is skipped.
  const title = (text: string) => {
    try {
      renderer.setTerminalTitle(text)
    } catch {
      // Nothing to title.
    }
  }

  const say = (text: string, error = false) => {
    clearTimeout(messageTimer)
    setMessage({ text, error })
    messageTimer = setTimeout(() => setMessage(undefined), 4000)
  }

  // The theme's syntax style, or one of the editor's own when the theme made none.
  let ownSyntax: SyntaxStyle | undefined
  const syntax = () => props.syntax ?? (ownSyntax ??= SyntaxStyle.create(renderer.nativeScene))
  const styleId = (name: string) => syntax()?.resolveStyleId(name) ?? null
  const ownStyle = (name: string, style: { fg?: ColorInput; bg?: ColorInput; bold?: boolean }) => {
    const library = syntax()
    if (!library) return null
    if (styleId(name) === null) library.registerStyle(name, style)
    return styleId(name)
  }
  const theme = () => props.theme
  const findMatch = ownStyle("editor.find.match", { bg: theme().find.background.match, fg: theme().find.text.current })
  const findCurrent = ownStyle("editor.find.current", {
    bg: theme().find.background.current,
    fg: theme().find.text.current,
    bold: true,
  })
  const currentLine = ownStyle("editor.current-line", { bg: theme().background.raised.base })

  // ----- highlighting ---------------------------------------------------------------------------

  const paintCurrentLine = () => {
    if (!input || currentLine === null) return
    input.removeHighlightsByRef(LINE)
    const { row } = input.logicalCursor
    const start = input.editBuffer.getLineStartOffset(row)
    input.addHighlightByCharRange({
      start,
      end: start + input.editBuffer.measureText(lines()[row] ?? ""),
      styleId: currentLine,
      hlRef: LINE,
    })
  }

  const selectMatch = (index: number) => {
    const state = search()
    const match = state.matches[index]
    if (!input || !match) return
    const buffer = input.editBuffer
    input.setSelection(buffer.stringIndexToCellOffset(match.start), buffer.stringIndexToCellOffset(match.end))
    setSearch({ ...state, current: index })
    paintSearch()
  }

  const paintSearch = () => {
    if (!input) return
    input.removeHighlightsByRef(FIND)
    input.removeHighlightsByRef(CURRENT)
    if (findMatch === null || findCurrent === null) return
    const state = search()
    if (mode() !== "search" && mode() !== "replace") return
    const view = input
    const buffer = view.editBuffer
    state.matches.forEach((match, index) => {
      const start = buffer.stringIndexToCellOffset(match.start)
      const end = buffer.stringIndexToCellOffset(match.end)
      if (end <= start) return
      const current = index === state.current
      view.addHighlightByCharRange({
        start,
        end,
        styleId: current ? findCurrent : findMatch,
        hlRef: current ? CURRENT : FIND,
      })
    })
  }

  const paintSyntax = async () => {
    const type = language()
    const content = text()
    if (!input || !props.syntax || !type || !content || content.length > 400_000) return
    const mine = ++highlightVersion
    try {
      const client = getTreeSitterClient()
      await client.initialize()
      if (disposed || mine !== highlightVersion) return
      const response = await client.highlightOnce(content, type)
      if (disposed || mine !== highlightVersion) return
      input.removeHighlightsByRef(SYNTAX)
      const buffer = input.editBuffer
      for (const [from, to, group] of response.highlights ?? []) {
        const id = styleId(group) ?? styleId(group.split(".")[0] ?? group)
        if (id === null || from === undefined || to === undefined) continue
        input.addHighlightByCharRange({
          start: buffer.stringIndexToCellOffset(from),
          end: buffer.stringIndexToCellOffset(to),
          styleId: id,
          hlRef: SYNTAX,
        })
      }
    } catch {
      // Grammars download on first use; without a network the text stays plain.
    }
  }

  const scheduleSyntax = () => {
    clearTimeout(syntaxTimer)
    syntaxTimer = setTimeout(() => void paintSyntax(), 150)
  }

  const refreshSearch = () => {
    const state = search()
    if (mode() !== "search" && mode() !== "replace") return
    if (!state.query) {
      setSearch({ ...state, matches: [], current: 0, error: undefined })
      paintSearch()
      return
    }
    try {
      const matches = find(text(), state.query, state.options)
      setSearch({
        ...state,
        matches,
        current: Math.min(state.current, Math.max(0, matches.length - 1)),
        error: undefined,
      })
    } catch (error) {
      setSearch({ ...state, matches: [], error: error instanceof Error ? error.message : String(error) })
    }
    paintSearch()
  }

  // ----- text helpers -----------------------------------------------------------------------------

  const unit = () => indentUnit(indent())

  /** The lines a selection spans, or the cursor's line: [first, last]. */
  const selectedRows = (): [number, number] => {
    if (!input) return [0, 0]
    const range = input.getSelection()
    if (!range) return [input.logicalCursor.row, input.logicalCursor.row]
    const buffer = input.editBuffer
    const content = text()
    const rowOf = (cell: number) => content.slice(0, buffer.cellOffsetToStringIndex(cell)).split("\n").length - 1
    const start = rowOf(range.start)
    const end = rowOf(range.end)
    return [Math.min(start, end), Math.max(start, end)]
  }

  /** Rewrites whole lines [from, to] as one undo step and puts the cursor at (row, col). */
  const replaceLines = (from: number, to: number, replacement: readonly string[], row = from, col = 0) => {
    if (!input) return
    const all = lines()
    input.replaceText([...all.slice(0, from), ...replacement, ...all.slice(to + 1)].join("\n"))
    input.setCursor(row, Math.max(0, Math.min(col, input.editBuffer.measureText(replacement[row - from] ?? ""))))
  }

  const insert = (value: string) => {
    if (readonly() || !input) return
    input.deleteSelection()
    input.insertText(value)
  }

  // ----- editing commands -----------------------------------------------------------------------

  /** A new line with the indentation of the one above, one level more after an open bracket; inside `{|}` it opens a block. */
  const newline = () => {
    if (!input || readonly()) return
    const { row, col } = input.logicalCursor
    const line = lines()[row] ?? ""
    const before = line.slice(0, col)
    const after = line.slice(col)
    const lead = /^[ \t]*/.exec(before)?.[0] ?? ""
    const opener = /[{[(:=]\s*$/.exec(before)
    if (opener && /^\s*[}\])]/.test(after)) {
      input.deleteSelection()
      input.insertText(`\n${lead}${unit()}\n${lead}`)
      input.setCursor(row + 1, input.editBuffer.measureText(lead + unit()))
      return
    }
    input.deleteSelection()
    input.insertText(`\n${lead}${opener ? unit() : ""}`)
  }

  /** Brackets and quotes close themselves; a closing one over its twin steps past it; around a selection they wrap. */
  const autoClose = (event: KeyEvent): boolean => {
    if (!input || readonly()) return false
    const pairs: Record<string, string> = { "(": ")", "[": "]", "{": "}", '"': '"', "'": "'", "`": "`" }
    const typed = event.name
    if (!pairs[typed] || event.ctrl || event.meta || event.option) return false
    const { row, col } = input.logicalCursor
    const line = lines()[row] ?? ""
    const next = line[col] ?? ""
    const selected = input.getSelectedText()
    const isWord = (char: string) => /[\p{L}\p{N}_]/u.test(char)
    if (selected) {
      event.preventDefault()
      input.deleteSelection()
      input.insertText(typed + selected + pairs[typed])
      input.setCursor(input.logicalCursor.row, Math.max(0, input.logicalCursor.col - 1))
      return true
    }
    if (")]}\"'`".includes(typed) && next === typed) {
      event.preventDefault()
      input.moveCursorRight()
      return true
    }
    // A quote next to a word is an apostrophe or the end of a string, not an opening one.
    if ((typed === '"' || typed === "'") && (isWord(next) || isWord(line[col - 1] ?? ""))) return false
    event.preventDefault()
    input.insertText(typed + pairs[typed])
    input.setCursor(row, col + input.editBuffer.measureText(typed))
    return true
  }

  const indentLines = (outdent: boolean) => {
    if (!input || readonly()) return
    const [from, to] = selectedRows()
    const u = unit()
    const other = indent().type === "tabs" ? "    " : "\t"
    const remove = (line: string) =>
      line.startsWith(u)
        ? line.slice(u.length)
        : line.startsWith(other)
          ? line.slice(other.length)
          : line.replace(/^[ \t]/, "")
    const replaced = lines()
      .slice(from, to + 1)
      .map((line) => (outdent ? remove(line) : line.trim() === "" ? line : u + line))
    const { row, col } = input.logicalCursor
    replaceLines(from, to, replaced, row, outdent ? Math.max(0, col - u.length) : col + u.length)
  }

  const toggleCommentLines = () => {
    if (!input || readonly() || !comment()) return
    const [from, to] = selectedRows()
    const { row, col } = input.logicalCursor
    replaceLines(from, to, toggleComment(lines().slice(from, to + 1), comment()!), row, col)
  }

  const duplicateLine = () => {
    if (!input || readonly()) return
    const [from, to] = selectedRows()
    const { col } = input.logicalCursor
    input.setCursor(to, input.editBuffer.measureText(lines()[to] ?? ""))
    input.insertText(
      `\n${lines()
        .slice(from, to + 1)
        .join("\n")}`,
    )
    input.setCursor(to + 1, col)
  }

  const moveLine = (down: boolean) => {
    if (!input || readonly()) return
    const [from, to] = selectedRows()
    const all = lines()
    if ((!down && from === 0) || (down && to >= all.length - 1)) return
    const block = all.slice(from, to + 1)
    const { col } = input.logicalCursor
    if (down) replaceLines(from, to + 1, [...block, all[to + 1]!], from + 1, col)
    else replaceLines(from - 1, to, [all[from - 1]!, ...block], from - 1, col)
  }

  const trimTrailing = () => {
    if (!input || readonly()) return
    const all = lines()
    const replaced = all.map((line) => line.replace(/[ \t]+$/, ""))
    if (replaced.every((line, index) => line === all[index])) return say(t("没有行尾空白", "No trailing whitespace"))
    const { row, col } = input.logicalCursor
    replaceLines(0, all.length - 1, replaced, row, Math.min(col, replaced[row]?.length ?? 0))
    say(t("已去掉行尾空白", "Trailing whitespace removed"))
  }

  const selectLine = () => {
    if (!input) return
    const row = input.logicalCursor.row
    const start = input.editBuffer.getLineStartOffset(row)
    input.setSelection(start, start + input.editBuffer.measureText(lines()[row] ?? ""))
  }

  const copy = async () => {
    if (!input) return
    if (!input.getSelectedText()) selectLine()
    const selected = input.getSelectedText()
    await clipboard.write(selected).catch(() => {})
    say(t("已复制", "Copied"))
  }

  const cut = async () => {
    if (!input || readonly()) return
    if (!input.getSelectedText()) selectLine()
    await clipboard.write(input.getSelectedText()).catch(() => {})
    input.deleteSelection()
    say(t("已剪切", "Cut"))
  }

  const paste = async () => {
    if (readonly()) return
    const content = await clipboard.read().catch(() => undefined)
    if (content?.data) insert(content.data.replace(/\r\n?/g, "\n"))
  }

  // ----- file commands --------------------------------------------------------------------------

  const ask = (text: string, choices: readonly string[]) =>
    new Promise<number>((resolve) => {
      confirmResolve = resolve
      setConfirm({ text, choices })
      setMode("confirm")
    })

  const answer = (choice: number) => {
    setConfirm(undefined)
    setMode("normal")
    input?.focus()
    confirmResolve?.(choice)
    confirmResolve = undefined
  }

  const saveNow = async (as?: string) => {
    if (!input || readonly()) return false
    const current = doc()
    const target = as
      ? as.includes(path.sep)
        ? path.resolve(props.root, as)
        : path.resolve(path.dirname(current.path), as)
      : current.path
    const disk = await stamp(target).catch(() => undefined)
    if (
      target === current.path &&
      disk &&
      current.size > 0 &&
      (disk.mtimeMs !== current.mtimeMs || disk.size !== current.size)
    ) {
      const choice = await ask(t("文件在编辑器之外被修改了。覆盖它？", "The file changed on disk. Overwrite it?"), [
        t("覆盖", "Overwrite"),
        t("取消", "Cancel"),
      ])
      if (choice !== 0) return false
    }
    try {
      const result = await save({ ...current, path: target }, text())
      setDoc({
        ...current,
        path: target,
        encoding: result.encoding,
        mtimeMs: (await stamp(target).catch(() => undefined))?.mtimeMs ?? 0,
        size: (await stamp(target).catch(() => undefined))?.size ?? 0,
      })
      setDirty(false)
      title(`${target} — 3mcode edit`)
      say(
        result.changedToUtf8
          ? t(
              `有 ${current.encoding.toUpperCase()} 放不下的字符，已保存为 UTF-8`,
              `Saved as UTF-8: some characters are not in ${current.encoding.toUpperCase()}`,
            )
          : t("已保存", "Saved"),
      )
      return true
    } catch (error) {
      say(t("保存失败：", "Could not save: ") + (error instanceof Error ? error.message : String(error)), true)
      return false
    }
  }

  const finish = (saved: boolean) => {
    disposed = true
    clearTimeout(syntaxTimer)
    clearTimeout(messageTimer)
    props.onExit({ path: doc().path, saved })
  }

  const quit = async () => {
    if (!dirty()) return finish(!dirty())
    const choice = await ask(t("文件有未保存的修改。", "There are unsaved changes."), [
      t("保存并退出", "Save and quit"),
      t("不保存退出", "Quit without saving"),
      t("取消", "Cancel"),
    ])
    if (choice === 0 && (await saveNow())) finish(true)
    else if (choice === 1) finish(false)
  }

  const openFile = async (target: string, encoding?: Document["encoding"]) => {
    if (dirty()) {
      const choice = await ask(t("文件有未保存的修改。", "There are unsaved changes."), [
        t("保存并继续", "Save and continue"),
        t("放弃修改", "Discard changes"),
        t("取消", "Cancel"),
      ])
      if (choice === 2) return
      if (choice === 0 && !(await saveNow())) return
    }
    const file = target.includes(path.sep) || !target.startsWith("~") ? path.resolve(props.root, target) : target
    try {
      const next = await props.onLoad(file, encoding)
      input?.setText(next.text)
      setUnopened(false)
      setDoc(next)
      setDirty(false)
      setVersion((value) => value + 1)
      setIndent(detectIndent(next.text))
      setSearch({ ...search(), query: "", replacement: "", matches: [], current: 0, error: undefined })
      title(`${next.path} — 3mcode edit`)
      say(t("已打开 ", "Opened ") + next.path)
      input?.gotoLineHome()
      scheduleSyntax()
      paintCurrentLine()
    } catch (error) {
      say(
        t("打不开 ", "Could not open ") + file + "：" + (error instanceof Error ? error.message : String(error)),
        true,
      )
    }
  }

  // ----- search -----------------------------------------------------------------------------------

  const openSearch = (withReplace: boolean) => {
    const selected = input?.getSelectedText()
    const state = search()
    setSearch({ ...state, query: selected && !selected.includes("\n") ? selected : state.query })
    setMode(withReplace ? "replace" : "search")
    refreshSearch()
  }

  const jump = (direction: 1 | -1) => {
    const state = search()
    if (state.matches.length === 0) return
    selectMatch((state.current + direction + state.matches.length) % state.matches.length)
  }

  const replacementFor = (matched: string, state: ReturnType<typeof search>) =>
    state.options.regex
      ? matched.replace(new RegExp(state.query, state.options.caseSensitive ? "" : "i"), state.replacement)
      : state.replacement

  const replaceCurrent = () => {
    const state = search()
    const match = state.matches[state.current]
    if (!input || readonly() || !match) return
    const buffer = input.editBuffer
    input.setSelection(buffer.stringIndexToCellOffset(match.start), buffer.stringIndexToCellOffset(match.end))
    input.deleteSelection()
    input.insertText(replacementFor(text().slice(match.start, match.end), state))
    scheduleSyntax()
    // The next match now has this one's index; the list is read again after the change has settled.
    setTimeout(() => {
      refreshSearch()
      const next = search()
      if (next.matches.length > 0) selectMatch(Math.min(state.current, next.matches.length - 1))
    }, 0)
  }

  const replaceEvery = () => {
    const state = search()
    if (!input || readonly() || state.matches.length === 0) return
    const { row, col } = input.logicalCursor
    input.replaceText(replaceAll(text(), state.query, state.options, state.replacement))
    input.setCursor(row, col)
    setSearch({ ...state, matches: [], current: 0 })
    say(t(`已替换 ${state.matches.length} 处`, `Replaced ${state.matches.length} matches`))
    scheduleSyntax()
  }

  // ----- commands & keys ------------------------------------------------------------------------

  const commands = createMemo<Command[]>(() => [
    { id: "save", title: t("保存", "Save file"), keys: BINDINGS.save, group: "file", run: () => void saveNow() },
    {
      id: "saveAs",
      title: t("另存为…", "Save as…"),
      keys: BINDINGS.saveAs,
      group: "file",
      run: () => setMode("saveas"),
    },
    { id: "open", title: t("打开文件…", "Open file…"), keys: BINDINGS.open, group: "file", run: () => setMode("open") },
    { id: "quit", title: t("退出", "Quit"), keys: BINDINGS.quit, group: "file", run: () => void quit() },
    { id: "undo", title: t("撤销", "Undo"), keys: BINDINGS.undo, group: "edit", run: () => input?.undo() },
    { id: "redo", title: t("重做", "Redo"), keys: BINDINGS.redo, group: "edit", run: () => input?.redo() },
    {
      id: "comment",
      title: t("切换行注释", "Toggle line comment"),
      keys: BINDINGS.comment,
      group: "edit",
      run: toggleCommentLines,
    },
    {
      id: "duplicate",
      title: t("复制当前行", "Duplicate line"),
      keys: BINDINGS.duplicate,
      group: "edit",
      run: duplicateLine,
    },
    {
      id: "moveUp",
      title: t("上移行", "Move line up"),
      keys: BINDINGS.moveUp,
      group: "edit",
      run: () => moveLine(false),
    },
    {
      id: "moveDown",
      title: t("下移行", "Move line down"),
      keys: BINDINGS.moveDown,
      group: "edit",
      run: () => moveLine(true),
    },
    {
      id: "indent",
      title: t("缩进行", "Indent lines"),
      keys: BINDINGS.indent,
      group: "edit",
      run: () => indentLines(false),
    },
    {
      id: "outdent",
      title: t("减少缩进", "Outdent lines"),
      keys: BINDINGS.outdent,
      group: "edit",
      run: () => indentLines(true),
    },
    {
      id: "selectLine",
      title: t("选中当前行", "Select line"),
      keys: BINDINGS.selectLine,
      group: "edit",
      run: selectLine,
    },
    {
      id: "selectAll",
      title: t("全选", "Select all"),
      keys: BINDINGS.selectAll,
      group: "edit",
      run: () => input?.selectAll(),
    },
    {
      id: "trim",
      title: t("去掉行尾空白", "Trim trailing whitespace"),
      keys: BINDINGS.trim,
      group: "edit",
      run: trimTrailing,
    },
    { id: "cut", title: t("剪切", "Cut"), keys: BINDINGS.cut, group: "edit", run: () => void cut() },
    { id: "copy", title: t("复制", "Copy"), keys: BINDINGS.copy, group: "edit", run: () => void copy() },
    { id: "paste", title: t("粘贴", "Paste"), keys: BINDINGS.paste, group: "edit", run: () => void paste() },
    { id: "search", title: t("搜索", "Find"), keys: BINDINGS.search, group: "search", run: () => openSearch(false) },
    {
      id: "replace",
      title: t("替换", "Replace"),
      keys: BINDINGS.replace,
      group: "search",
      run: () => openSearch(true),
    },
    { id: "next", title: t("下一个匹配", "Next match"), keys: BINDINGS.next, group: "search", run: () => jump(1) },
    {
      id: "previous",
      title: t("上一个匹配", "Previous match"),
      keys: BINDINGS.previous,
      group: "search",
      run: () => jump(-1),
    },
    {
      id: "goto",
      title: t("跳到行…", "Go to line…"),
      keys: BINDINGS.goto,
      group: "search",
      run: () => {
        setGotoValue("")
        setMode("goto")
      },
    },
    {
      id: "wrap",
      title: t("切换自动换行", "Toggle word wrap"),
      keys: BINDINGS.wrap,
      group: "view",
      run: () => setWrap(!wrap()),
    },
    {
      id: "encoding",
      title: t("重新以编码打开…", "Reload with encoding…"),
      keys: [],
      group: "view",
      run: () => {
        setPaletteFilter("")
        setMode("encoding")
      },
    },
    {
      id: "palette",
      title: t("命令面板", "Command palette"),
      keys: BINDINGS.palette,
      group: "view",
      run: () => {
        setPaletteFilter("")
        setMode("palette")
      },
    },
    {
      id: "help",
      title: t("快捷键帮助", "Keyboard shortcuts"),
      keys: BINDINGS.help,
      group: "help",
      run: () => setMode("help"),
    },
  ])

  const run = (id: string) =>
    commands()
      .find((command) => command.id === id)
      ?.run()

  const closePanel = () => {
    // Started without a file and nothing picked: closing the picker is leaving.
    if (unopened()) return finish(false)
    setMode("normal")
    paintSearch()
    input?.focus()
  }

  useKeyboard((event) => {
    if (event.eventType === "release" || mode() !== "normal") return
    const entry = Object.entries(BINDINGS).find(([, keys]) => which(event, keys))
    if (!entry) return
    event.preventDefault()
    event.stopPropagation()
    const [id] = entry
    // Ctrl+C copies a selection and quits otherwise; Ctrl+X cuts a selection and quits otherwise.
    if ((id === "copy" || id === "cut") && !input?.getSelectedText()) return void quit()
    run(id)
  })

  useKeyboard((event) => {
    if (event.eventType === "release") return
    const current = mode()
    if (current === "search" || current === "replace") {
      if (matches(event, "escape")) return closePanel()
      if (matches(event, "return")) {
        event.preventDefault()
        return jump(event.shift ? -1 : 1)
      }
      if (matches(event, "f3")) return jump(1)
      if (matches(event, "shift+f3")) return jump(-1)
      if (current === "replace" && matches(event, "alt+return")) return replaceCurrent()
      if (current === "replace" && matches(event, "alt+a")) return replaceEvery()
    } else if (current === "goto") {
      if (matches(event, "escape")) return closePanel()
      if (matches(event, "return")) {
        event.preventDefault()
        const value = Number(gotoValue())
        closePanel()
        if (Number.isFinite(value) && value > 0) input?.gotoLine(Math.min(value, lineCount()) - 1)
      }
    }
  })

  onMount(() => {
    title(`${doc().path} — 3mcode edit`)
    scheduleSyntax()
    paintCurrentLine()
  })

  onCleanup(() => {
    disposed = true
    clearTimeout(syntaxTimer)
    clearTimeout(messageTimer)
  })

  const onContent = () => {
    setVersion((value) => value + 1)
    setDirty(text() !== doc().text)
    scheduleSyntax()
    if (mode() === "search" || mode() === "replace") refreshSearch()
  }

  const onCursor = () => {
    if (!input) return
    setCursor({ row: input.logicalCursor.row, col: input.logicalCursor.col })
    paintCurrentLine()
  }

  const onKeyDown = (event: KeyEvent) => {
    if (readonly()) {
      if (
        ["return", "tab", "backspace", "delete"].includes(event.name) ||
        (event.name.length === 1 && !event.ctrl && !event.meta && !event.option)
      )
        event.preventDefault()
      return
    }
    if (event.name === "return" && !event.ctrl && !event.meta && !event.option) {
      event.preventDefault()
      newline()
    } else if (event.name === "tab") {
      // Shift+Tab is matched separately by the bindings; Tab itself indents.
      if (!event.shift) {
        event.preventDefault()
        indentLines(false)
      }
    } else autoClose(event)
  }

  const onPaste = (event: PasteEvent) => {
    if (readonly()) return event.preventDefault()
    const value = decodePasteBytes(event.bytes).replace(/\r\n?/g, "\n")
    if (!value) return
    event.preventDefault()
    insert(value)
  }

  const bottom = createMemo(() => {
    const current = mode()
    if (current === "search" || current === "replace") return "search"
    return current
  })
  // A prompt takes the shortcut bar's two lines; a list or the help takes more of the screen.
  // The shortcut bar shows as many of its items as the width holds, first things first.
  const fitting = (items: readonly (readonly [string, string, string])[]) => {
    const width = dimensions().width
    let used = 1
    const shown: (readonly [string, string, string])[] = []
    for (const item of items) {
      used += keyLabel(item[0]).length + 1 + t(item[1], item[2]).length + 2
      if (used > width) break
      shown.push(item)
    }
    return shown
  }
  const bottomHeight = createMemo(() => {
    const room = Math.max(6, dimensions().height - 4)
    const current = bottom()
    if (current === "help") return Math.min(24, room)
    if (current === "palette" || current === "open" || current === "encoding") return Math.min(12, room)
    if (current === "confirm") return 3
    return 2
  })

  return (
    <box width="100%" height="100%" flexDirection="column" backgroundColor={theme().background.base}>
      <box flexGrow={1} flexShrink={1} flexDirection="row">
        <line_number fg={theme().text.faint} minWidth={gutterWidth()} paddingRight={1}>
          <textarea
            ref={(renderable: TextareaRenderable) => {
              input = renderable
              renderable.setText(doc().text)
              if (props.line) renderable.gotoLine(Math.min(props.line, lines().length) - 1)
              if (props.column) renderable.setCursor(renderable.logicalCursor.row, Math.max(0, props.column - 1))
              renderable.focus()
            }}
            flexGrow={1}
            textColor={theme().text.base}
            focusedTextColor={theme().text.base}
            backgroundColor={theme().background.base}
            focusedBackgroundColor={theme().background.base}
            selectionBg={theme().background.selection}
            selectionFg={theme().text.selection}
            cursorColor={theme().text.action.primary.base}
            syntaxStyle={syntax()}
            wrapMode={wrap() ? "word" : "none"}
            scrollMargin={3}
            onContentChange={onContent}
            onCursorChange={onCursor}
            onKeyDown={onKeyDown}
            onPaste={onPaste}
          />
        </line_number>
      </box>
      <box height={1} flexDirection="row" backgroundColor={theme().background.raised.base}>
        <text fg={dirty() ? theme().text.feedback.warning.base : theme().text.base} attributes={TextAttributes.BOLD}>
          {dirty() ? " ● " : "   "}
          {name()}{" "}
        </text>
        <Show when={readonly()}>
          <text fg={theme().text.muted}>{t("只读 ", "read-only ")}</text>
        </Show>
        <Show when={message()}>
          <text fg={message()!.error ? theme().text.feedback.error.base : theme().text.feedback.success.base}>
            {message()!.text}
            {"  "}
          </text>
        </Show>
        <box flexGrow={1} />
        <Show when={(mode() === "search" || mode() === "replace") && search().query}>
          <text fg={theme().text.muted}>
            {search().matches.length === 0
              ? t("无匹配  ", "no matches  ")
              : `${search().current + 1}/${search().matches.length}  `}
          </text>
        </Show>
        <text fg={theme().text.muted}>
          {t("行", "Ln")} {cursor().row + 1}, {t("列", "Col")} {cursor().col + 1} {fileLines()} {t("行", "lines")}{" "}
          {encodingLabel(doc().encoding)} {doc().eol.toUpperCase()} {indentLabel(indent())}{" "}
          {wrap() ? t("自动换行", "wrap") : t("不换行", "no wrap")}{" "}
        </text>
      </box>
      <box height={bottomHeight()} flexDirection="column" backgroundColor={theme().background.raised.base}>
        <Show when={bottom() === "normal"}>
          <For each={SHORTCUTS}>
            {(row) => (
              <box flexDirection="row">
                <For each={fitting(row)}>
                  {(item) => (
                    <box flexDirection="row" marginRight={2}>
                      <text fg={theme().text.action.primary.base} attributes={TextAttributes.BOLD}>
                        {keyLabel(item[0])}
                      </text>
                      <text fg={theme().text.muted}> {t(item[1], item[2])}</text>
                    </box>
                  )}
                </For>
              </box>
            )}
          </For>
        </Show>
        <Show when={bottom() === "search"}>
          <SearchPanel
            theme={theme()}
            replace={mode() === "replace"}
            state={search()}
            onQuery={(query) => {
              setSearch({ ...search(), query })
              refreshSearch()
            }}
            onReplacement={(replacement) => setSearch({ ...search(), replacement })}
            onOption={(key) => {
              const state = search()
              setSearch({ ...state, options: { ...state.options, [key]: !state.options[key] } })
              refreshSearch()
            }}
            onReplace={replaceCurrent}
            onReplaceAll={replaceEvery}
            shortcuts={SEARCH_SHORTCUTS}
          />
        </Show>
        <Show when={bottom() === "goto"}>
          <GotoPanel theme={theme()} value={gotoValue()} lines={lineCount()} onInput={setGotoValue} />
        </Show>
        <Show when={bottom() === "palette"}>
          <PalettePanel
            theme={theme()}
            title={t("命令", "Commands")}
            placeholder={t("输入命令名…", "Type a command…")}
            filter={paletteFilter()}
            onFilter={setPaletteFilter}
            commands={commands()}
            onPick={(command) => {
              closePanel()
              command.run()
            }}
            onClose={closePanel}
          />
        </Show>
        <Show when={bottom() === "encoding"}>
          <PalettePanel
            theme={theme()}
            title={t("重新以编码打开", "Reload with encoding")}
            placeholder={t("编码…", "Encoding…")}
            filter={paletteFilter()}
            onFilter={setPaletteFilter}
            commands={ENCODINGS.map((encoding) => ({
              id: encoding,
              title: `${encodingLabel(encoding)}${encoding === doc().encoding ? t("（当前）", " (current)") : ""}`,
              keys: [],
              group: "view" as const,
              run: () => void openFile(doc().path, encoding),
            }))}
            onPick={(command) => {
              closePanel()
              command.run()
            }}
            onClose={closePanel}
          />
        </Show>
        <Show when={bottom() === "open"}>
          <FilePicker
            theme={theme()}
            root={props.root}
            onPick={(file) => {
              closePanel()
              void openFile(file)
            }}
            onClose={closePanel}
          />
        </Show>
        <Show when={bottom() === "saveas"}>
          <TextPromptPanel
            theme={theme()}
            title={t("另存为：", "Save as:")}
            value={doc().path}
            onClose={closePanel}
            onSubmit={(value) => {
              closePanel()
              void saveNow(value.trim())
            }}
          />
        </Show>
        <Show when={bottom() === "help"}>
          <HelpPanel theme={theme()} commands={commands()} onClose={closePanel} />
        </Show>
        <Show when={bottom() === "confirm" && confirm()}>
          <ConfirmPanel theme={theme()} text={confirm()!.text} choices={confirm()!.choices} onPick={answer} />
        </Show>
      </box>
    </box>
  )
}

import path from "node:path"
import { ENCODINGS, encodingLabel } from "./document.js"
