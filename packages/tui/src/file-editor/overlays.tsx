/** @jsxImportSource @opentui/solid */
// The panels that open in the editor's bottom area: search and replace, go to line, the command palette,
// the file picker, a one-line prompt, the shortcut help, and a question with choices.

import { For, Show, createMemo, createSignal, onMount } from "solid-js"
import { useKeyboard } from "@opentui/solid"
import { existsSync } from "node:fs"
import { readdirSync, statSync } from "node:fs"
import path from "node:path"
import { TextAttributes, type InputRenderable } from "@opentui/core"
import type { ResolvedTheme } from "@opencode/theme/tui"
import fuzzysort from "fuzzysort"
import { t } from "./i18n.js"
import { label as keyLabel, matches } from "./keys.js"
import type { SearchOptions } from "./search.js"

export interface SearchState {
  readonly query: string
  readonly replacement: string
  readonly options: SearchOptions
  readonly matches: readonly { readonly start: number; readonly end: number }[]
  readonly current: number
  readonly error: string | undefined
}

export interface CommandLike {
  readonly id: string
  readonly title: string
  readonly keys: readonly string[]
  readonly run: () => void
}

type Theme = ResolvedTheme

const hints = (theme: Theme, items: readonly (readonly [string, string, string])[]) => (
  <box flexDirection="row">
    <For each={items}>
      {(item) => (
        <box flexDirection="row" marginRight={2}>
          <text fg={theme.text.action.primary.base} attributes={TextAttributes.BOLD}>
            {keyLabel(item[0])}
          </text>
          <text fg={theme.text.faint}> {t(item[1], item[2])}</text>
        </box>
      )}
    </For>
  </box>
)

const inputProps = (theme: Theme, placeholder: string) => ({
  flexGrow: 1,
  placeholder,
  placeholderColor: theme.text.faint,
  textColor: theme.text.base,
  focusedTextColor: theme.text.base,
  backgroundColor: "transparent" as const,
  focusedBackgroundColor: "transparent" as const,
  cursorColor: theme.text.action.primary.base,
})

/** A one-line text field that keeps its own text and reports it; setting the same text back is a no-op. */
function Field(props: { theme: Theme; value: string; placeholder: string; onInput: (value: string) => void }) {
  let field: InputRenderable | undefined
  return (
    <input
      ref={(renderable: InputRenderable) => {
        field = renderable
        if (props.value) renderable.value = props.value
        renderable.focus()
      }}
      value={props.value}
      onContentChange={() => {
        if (field && field.value !== props.value) props.onInput(field.value)
      }}
      {...inputProps(props.theme, props.placeholder)}
    />
  )
}

export function SearchPanel(props: {
  theme: Theme
  replace: boolean
  state: SearchState
  onQuery: (query: string) => void
  onReplacement: (replacement: string) => void
  onOption: (key: keyof SearchOptions) => void
  onReplace: () => void
  onReplaceAll: () => void
  shortcuts: readonly (readonly [string, string, string])[]
}) {
  const toggles = createMemo(() => {
    const { options } = props.state
    const items: { key: keyof SearchOptions; on: boolean; text: string; title: string }[] = [
      { key: "caseSensitive", on: options.caseSensitive, text: "Aa", title: t("区分大小写", "match case") },
      { key: "wholeWord", on: options.wholeWord, text: "ab", title: t("全词", "whole word") },
      { key: "regex", on: options.regex, text: ".*", title: t("正则", "regular expression") },
    ]
    return items
  })
  return (
    <box flexDirection="column">
      <box flexDirection="row">
        <text fg={props.theme.text.muted}>
          {" "}
          {t("搜索 ", "Find ")}
          {props.state.error ? t("替换 ", "Replace ") : ""}
        </text>
        <Field
          theme={props.theme}
          value={props.state.query}
          placeholder={t("输入要查找的文字", "Type to search")}
          onInput={props.onQuery}
        />
        <For each={toggles()}>
          {(item) => (
            <box
              onMouseDown={() => props.onOption(item.key)}
              backgroundColor={item.on ? props.theme.background.selection : "transparent"}
              paddingLeft={1}
              paddingRight={1}
            >
              <text
                fg={item.on ? props.theme.text.action.primary.base : props.theme.text.faint}
                attributes={item.on ? TextAttributes.BOLD : undefined}
              >
                {item.text}
              </text>
            </box>
          )}
        </For>
        <text fg={props.theme.text.faint}>
          {"  "}
          {props.state.matches.length === 0
            ? t("无匹配", "no matches")
            : `${props.state.current + 1}/${props.state.matches.length}`}
        </text>
      </box>
      <Show when={props.replace} fallback={hints(props.theme, props.shortcuts)}>
        <box flexDirection="row">
          <text fg={props.theme.text.muted}> {t("替换 ", "Replace ")}</text>
          <Field
            theme={props.theme}
            value={props.state.replacement}
            placeholder={t("替换成", "with")}
            onInput={props.onReplacement}
          />
          <text fg={props.theme.text.faint}>{"  "}</text>
          <box
            onMouseDown={props.onReplace}
            backgroundColor={props.theme.background.raised.high}
            paddingLeft={1}
            paddingRight={1}
          >
            <text fg={props.theme.text.base}>{t("替换 Replace", "Replace")}</text>
          </box>
          <text fg={props.theme.text.faint}> </text>
          <box
            onMouseDown={props.onReplaceAll}
            backgroundColor={props.theme.background.raised.high}
            paddingLeft={1}
            paddingRight={1}
          >
            <text fg={props.theme.text.base}>{t("全部替换 Replace all", "Replace all")}</text>
          </box>
        </box>
      </Show>
    </box>
  )
}

export function GotoPanel(props: { theme: Theme; value: string; lines: number; onInput: (value: string) => void }) {
  return (
    <box flexDirection="column">
      <box flexDirection="row">
        <text fg={props.theme.text.muted}> {t("跳到行 ", "Go to line ")}</text>
        <Field
          theme={props.theme}
          value={props.value}
          placeholder={`${t("行号 1", "line 1")}–${props.lines}`}
          onInput={props.onInput}
        />
      </box>
      {hints(props.theme, [
        ["enter", "跳转", "go"],
        ["esc", "取消", "cancel"],
      ])}
    </box>
  )
}

export function TextPromptPanel(props: {
  theme: Theme
  title: string
  value: string
  onClose: () => void
  onSubmit: (value: string) => void
}) {
  let field: InputRenderable | undefined
  useKeyboard((event) => {
    if (event.eventType === "release") return
    if (matches(event, "escape")) {
      event.preventDefault()
      props.onClose()
    } else if (matches(event, "return")) {
      event.preventDefault()
      props.onSubmit(field?.value.trim() ?? "")
    }
  })
  return (
    <box flexDirection="column">
      <box flexDirection="row">
        <text fg={props.theme.text.muted}> {props.title}</text>
        <input
          ref={(renderable: InputRenderable) => {
            field = renderable
            if (props.value) renderable.value = props.value
            renderable.gotoBufferEnd()
            renderable.focus()
          }}
          {...inputProps(props.theme, t("路径", "path"))}
        />
      </box>
      {hints(props.theme, [
        ["enter", "确定", "confirm"],
        ["esc", "取消", "cancel"],
      ])}
    </box>
  )
}

/** A list of titled entries filtered as the user types; the arrow keys move, Enter picks, Escape closes. */
export function PalettePanel(props: {
  theme: Theme
  title: string
  placeholder: string
  filter: string
  onFilter: (value: string) => void
  commands: readonly CommandLike[]
  onPick: (command: CommandLike) => void
  onClose: () => void
  rows?: number
}) {
  const [selected, setSelected] = createSignal(0)
  const items = createMemo(() => {
    const filter = props.filter.trim()
    const list = props.commands
    if (!filter) return list
    return ranked(fuzzysort.go(filter, list as CommandLike[], { key: "title", limit: 200 }))
  })
  const move = (delta: number) => setSelected((current) => Math.max(0, Math.min(items().length - 1, current + delta)))
  useKeyboard((event) => {
    if (event.eventType === "release") return
    if (matches(event, "escape")) {
      event.preventDefault()
      props.onClose()
    } else if (matches(event, "return")) {
      event.preventDefault()
      const command = items()[selected()]
      if (command) props.onPick(command)
    } else if (matches(event, "up")) {
      event.preventDefault()
      move(-1)
    } else if (matches(event, "down")) {
      event.preventDefault()
      move(1)
    }
  })
  const rows = props.rows ?? 7
  return (
    <box flexDirection="column" border={false}>
      <box flexDirection="row">
        <text fg={props.theme.text.muted}>
          {" "}
          {props.title}
          {": "}
        </text>
        <Field
          theme={props.theme}
          value={props.filter}
          placeholder={props.placeholder}
          onInput={(value) => {
            props.onFilter(value)
            setSelected(0)
          }}
        />
        <text fg={props.theme.text.faint}>
          {"  "}
          {t("↑↓ 选择  Enter 执行  Esc 关闭", "↑↓ move  Enter run  Esc close")}
        </text>
      </box>
      <Show when={items().length === 0}>
        <text fg={props.theme.text.faint}>
          {"  "}
          {t("没有匹配的项", "Nothing matches")}
        </text>
      </Show>
      <For each={items().slice(0, rows)}>
        {(command, index) => (
          <box
            flexDirection="row"
            backgroundColor={index() === selected() ? props.theme.background.selection : "transparent"}
          >
            <text fg={index() === selected() ? props.theme.text.action.primary.base : props.theme.text.faint}>
              {index() === selected() ? " › " : "   "}
            </text>
            <text fg={props.theme.text.base} attributes={index() === selected() ? TextAttributes.BOLD : undefined}>
              {command.title}
            </text>
            <box flexGrow={1} />
            <text fg={props.theme.text.faint}>{command.keys.map(keyLabel).join(", ")}</text>
          </box>
        )}
      </For>
    </box>
  )
}

// fuzzysort's result object is indexed by count rather than being an array; its best matches come first.
function ranked<T>(results: { readonly total: number; readonly [index: number]: { readonly obj: T } }): T[] {
  const items: T[] = []
  for (let index = 0; index < results.total; index++) items.push(results[index]!.obj)
  return items
}
const IGNORED = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  "out",
  ".next",
  ".nuxt",
  "target",
  "vendor",
  ".venv",
  "venv",
  "__pycache__",
  ".turbo",
  ".cache",
  "coverage",
  ".idea",
  ".vscode-server",
])
const LIMIT = 5000

/** The files under a directory: what git tracks when it is a repository, otherwise a walk that skips build directories. */
export function listFiles(root: string): string[] {
  if (existsSync(path.join(root, ".git"))) {
    const result = Bun.spawnSync(["git", "ls-files", "--cached", "--others", "--exclude-standard"], {
      cwd: root,
      stdout: "pipe",
      stderr: "ignore",
    })
    if (result.exitCode === 0) {
      const files = new TextDecoder()
        .decode(result.stdout)
        .split("\n")
        .filter(Boolean)
        .map((file) => file.trim())
      // Paths with special characters come quoted; the quoting is removed rather than unescaped, which is right for the common case of spaces.
      return files
        .map((file) => (file.startsWith('"') && file.endsWith('"') ? file.slice(1, -1) : file))
        .slice(0, LIMIT)
    }
  }
  const files: string[] = []
  const walk = (directory: string, depth: number) => {
    if (depth > 12 || files.length >= LIMIT) return
    let entries: string[] = []
    try {
      entries = readdirSync(directory)
    } catch {
      return
    }
    for (const entry of entries.sort()) {
      if (IGNORED.has(entry) || entry === ".git") continue
      const full = path.join(directory, entry)
      let info
      try {
        info = statSync(full)
      } catch {
        continue
      }
      if (info.isDirectory()) walk(full, depth + 1)
      else if (info.isFile()) files.push(path.relative(root, full).split(path.sep).join("/"))
      if (files.length >= LIMIT) return
    }
  }
  walk(root, 0)
  return files.sort()
}

export function FilePicker(props: {
  theme: Theme
  root: string
  filter?: string
  onPick: (file: string) => void
  onClose: () => void
}) {
  const [filter, setFilter] = createSignal("")
  const [files, setFiles] = createSignal<string[] | undefined>()
  onMount(() => setFiles(listFiles(props.root)))
  const items = createMemo(() => {
    const all = files()
    if (!all) return []
    const query = filter().trim()
    if (!query) return all.slice(0, 500)
    const results = fuzzysort.go(query, all, { limit: 200 })
    const found: string[] = []
    for (let index = 0; index < results.total; index++) found.push(results[index]!.target)
    return found
  })
  return (
    <PalettePanel
      theme={props.theme}
      title={t("打开 ", "Open ")}
      placeholder={files() ? t("输入文件名过滤…", "Type to filter files…") : t("正在列出文件…", "Listing files…")}
      filter={filter()}
      onFilter={setFilter}
      commands={items().map((file) => ({
        id: file,
        title: file,
        keys: [],
        run: () => props.onPick(path.resolve(props.root, file)),
      }))}
      onPick={(command) => command.run()}
      onClose={props.onClose}
      rows={8}
    />
  )
}

export function HelpPanel(props: { theme: Theme; commands: readonly CommandLike[]; onClose: () => void }) {
  useKeyboard((event) => {
    if (event.eventType === "release") return
    if (matches(event, "escape") || matches(event, "f1")) {
      event.preventDefault()
      props.onClose()
    }
  })
  const groups = createMemo(() => {
    const order = ["file", "edit", "search", "view", "help"]
    const byGroup = new Map<string, CommandLike[]>()
    for (const command of props.commands) {
      const group = (command as { group?: string }).group ?? "help"
      byGroup.set(group, [...(byGroup.get(group) ?? []), command])
    }
    return order.flatMap((group) => {
      const list = byGroup.get(group)
      if (!list) return []
      const heading =
        {
          file: t("文件", "File"),
          edit: t("编辑", "Edit"),
          search: t("搜索", "Search"),
          view: t("视图", "View"),
          help: t("帮助", "Help"),
        }[group] ?? group
      return [{ id: `#${group}`, title: heading, keys: [], run: () => {} }, ...list]
    })
  })
  return (
    <box flexDirection="column">
      <box flexDirection="row">
        <text fg={props.theme.text.base} attributes={TextAttributes.BOLD}>
          {" "}
          {t("快捷键", "Keyboard shortcuts")}
        </text>
        <box flexGrow={1} />
        <text fg={props.theme.text.faint}>{t("  Esc 关闭", "  Esc close")}</text>
      </box>
      <For each={groups()}>
        {(command) => (
          <box flexDirection="row">
            <text
              fg={command.id.startsWith("#") ? props.theme.text.action.primary.base : props.theme.text.base}
              attributes={TextAttributes.BOLD}
              width={26}
            >
              {command.id.startsWith("#") ? command.title : command.keys.map(keyLabel).join(", ")}
            </text>
            <text fg={command.id.startsWith("#") ? props.theme.text.faint : props.theme.text.muted}>
              {command.id.startsWith("#") ? "" : command.title}
            </text>
          </box>
        )}
      </For>
    </box>
  )
}

/** A question with choices; the arrows choose, Enter confirms, Escape takes the last choice, which is the way out. */
export function ConfirmPanel(props: {
  theme: Theme
  text: string
  choices: readonly string[]
  onPick: (index: number) => void
}) {
  const [selected, setSelected] = createSignal(0)
  useKeyboard((event) => {
    if (event.eventType === "release") return
    if (matches(event, "escape")) {
      event.preventDefault()
      props.onPick(props.choices.length - 1)
    } else if (matches(event, "return")) {
      event.preventDefault()
      props.onPick(selected())
    } else if (matches(event, "left") || matches(event, "up")) {
      event.preventDefault()
      setSelected((current) => Math.max(0, current - 1))
    } else if (matches(event, "right") || matches(event, "down")) {
      event.preventDefault()
      setSelected((current) => Math.min(props.choices.length - 1, current + 1))
    }
  })
  return (
    <box flexDirection="column">
      <text fg={props.theme.text.base}> {props.text}</text>
      <box flexDirection="row">
        <text> </text>
        <For each={props.choices}>
          {(choice, index) => (
            <box
              onMouseDown={() => props.onPick(index())}
              backgroundColor={
                index() === selected() ? props.theme.text.action.primary.base : props.theme.background.raised.high
              }
              paddingLeft={2}
              paddingRight={2}
              marginRight={1}
            >
              <text
                fg={index() === selected() ? props.theme.background.base : props.theme.text.base}
                attributes={index() === selected() ? TextAttributes.BOLD : undefined}
              >
                {index() === selected() ? "› " : ""}
                {choice}
              </text>
            </box>
          )}
        </For>
      </box>
      {hints(props.theme, [
        ["left", "选择", "choose"],
        ["right", "选择", "choose"],
        ["enter", "确定", "confirm"],
        ["esc", "取消", "cancel"],
      ])}
    </box>
  )
}
