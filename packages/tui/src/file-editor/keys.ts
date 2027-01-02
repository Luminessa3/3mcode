// The editor's keys, written as they are shown in the shortcut bar: "ctrl+s", "shift+f3", "alt+up", "f1".

export interface Stroke {
  readonly name: string
  readonly ctrl: boolean
  readonly shift: boolean
  readonly alt: boolean
  readonly meta: boolean
  readonly super: boolean
}

export const parse = (key: string): Stroke => {
  const parts = key.toLowerCase().split("+")
  const name = parts.pop() ?? key
  const has = (modifier: string) => parts.includes(modifier)
  return {
    name: ALIASES[name] ?? name,
    ctrl: has("ctrl"),
    shift: has("shift"),
    alt: has("alt") || has("option"),
    meta: has("meta"),
    super: has("super") || has("cmd") || has("win"),
  }
}

// Key names as terminals send them, and the names people write.
const ALIASES: Record<string, string> = {
  esc: "escape",
  enter: "return",
  pgup: "pageup",
  pgdn: "pagedown",
  "page-up": "pageup",
  "page-down": "pagedown",
  ins: "insert",
  del: "delete",
  space: "space",
  arrowup: "up",
  arrowdown: "down",
  arrowleft: "left",
  arrowright: "right",
}

const ARROWS: Record<string, string> = { up: "↑", down: "↓", left: "←", right: "→" }
const NAMES: Record<string, string> = {
  escape: "Esc",
  return: "Enter",
  tab: "Tab",
  backspace: "⌫",
  delete: "Del",
  space: "Space",
  insert: "Ins",
  home: "Home",
  end: "End",
  pageup: "PgUp",
  pagedown: "PgDn",
}

/** A key for the shortcut bar: "Ctrl+S", "Shift+F3", "Alt+↑", "Esc". */
export const label = (key: string) => {
  const stroke = parse(key)
  const parts: string[] = []
  if (stroke.ctrl) parts.push("Ctrl")
  if (stroke.alt) parts.push("Alt")
  if (stroke.shift) parts.push("Shift")
  if (stroke.meta) parts.push("Meta")
  if (stroke.super) parts.push(process.platform === "win32" ? "Win" : process.platform === "darwin" ? "Cmd" : "Super")
  const name = ARROWS[stroke.name] ?? NAMES[stroke.name] ?? stroke.name.toUpperCase()
  return [...parts, name].join("+")
}

/** Whether a key event is this stroke. A letter pressed with Shift arrives with the flag or, from older terminals, as the uppercase letter; both read as Shift. */
// OpenTUI names the Alt key "option", after the macOS name; both spellings are read.
export interface KeyEventLike {
  readonly name: string
  readonly ctrl?: boolean
  readonly shift?: boolean
  readonly alt?: boolean
  readonly option?: boolean
  readonly meta?: boolean
  readonly super?: boolean
}

export const matches = (event: KeyEventLike, key: string): boolean => {
  const stroke = parse(key)
  const name = event.name.toLowerCase()
  const shifted = Boolean(event.shift) || (event.name.length === 1 && event.name !== name)
  return (
    name === stroke.name &&
    Boolean(event.ctrl) === stroke.ctrl &&
    shifted === stroke.shift &&
    Boolean(event.alt ?? event.option) === stroke.alt &&
    Boolean(event.meta) === stroke.meta &&
    Boolean(event.super) === stroke.super
  )
}

/** The first of the keys that the event is, or undefined. */
export const which = (event: Parameters<typeof matches>[0], keys: readonly string[]) =>
  keys.find((key) => matches(event, key))
