// The file behind the editor: how it is read and written back faithfully.

import { createRequire } from "node:module"
import { randomBytes } from "node:crypto"
import { chmod, readFile, rename, rm, stat, writeFile } from "node:fs/promises"
import path from "node:path"

export type Encoding =
  | "utf-8"
  | "utf-8-bom"
  | "utf-16le"
  | "utf-16be"
  | "gbk"
  | "big5"
  | "shift_jis"
  | "euc-kr"
  | "latin1"
export type Eol = "lf" | "crlf"

/** What a file looks like on disk, so a save can put it back the same way. */
export interface Document {
  readonly path: string
  /** The text with LF line breaks and without a byte order mark. */
  readonly text: string
  readonly encoding: Encoding
  readonly eol: Eol
  readonly finalNewline: boolean
  readonly mtimeMs: number
  readonly size: number
}

export type DocumentProblem = "missing" | "directory" | "binary" | "too-large" | "unreadable"
export class DocumentError extends Error {
  constructor(
    readonly problem: DocumentProblem,
    readonly file: string,
    detail?: string,
  ) {
    super(detail ?? problem)
  }
}

/** Above `warn` the editor says so; above `refuse` it does not open the file. */
export const LIMIT = { warn: 2 * 1024 * 1024, refuse: 64 * 1024 * 1024 }

const BOM = { utf8: [0xef, 0xbb, 0xbf], utf16le: [0xff, 0xfe], utf16be: [0xfe, 0xff] }
const LEGACY: Exclude<Encoding, "utf-8" | "utf-8-bom" | "utf-16le" | "utf-16be" | "latin1">[] = [
  "gbk",
  "big5",
  "shift_jis",
  "euc-kr",
]
const ALIASES: Record<string, Encoding> = {
  utf8: "utf-8",
  "utf-8": "utf-8",
  "utf8-bom": "utf-8-bom",
  "utf-8-bom": "utf-8-bom",
  bom: "utf-8-bom",
  utf16: "utf-16le",
  "utf-16": "utf-16le",
  utf16le: "utf-16le",
  "utf-16le": "utf-16le",
  unicode: "utf-16le",
  utf16be: "utf-16be",
  "utf-16be": "utf-16be",
  ascii: "utf-8",
  "us-ascii": "utf-8",
  gb2312: "gbk",
  gbk: "gbk",
  gb18030: "gbk",
  cp936: "gbk",
  big5: "big5",
  "big5-hkscs": "big5",
  cp950: "big5",
  shift_jis: "shift_jis",
  "shift-jis": "shift_jis",
  sjis: "shift_jis",
  cp932: "shift_jis",
  "euc-kr": "euc-kr",
  euckr: "euc-kr",
  cp949: "euc-kr",
  latin1: "latin1",
  "iso-8859-1": "latin1",
  windows1252: "latin1",
  cp1252: "latin1",
}

/** The encodings offered in the editor, in the order a picker shows them. */
export const ENCODINGS: readonly Encoding[] = [
  "utf-8",
  "utf-8-bom",
  "utf-16le",
  "utf-16be",
  "gbk",
  "big5",
  "shift_jis",
  "euc-kr",
  "latin1",
]

/** The label shown for an encoding; a GBK file may really be GB2312 or GB18030, which the reader cannot tell apart. */
export const encodingLabel = (encoding: Encoding) => (encoding === "gbk" ? "GBK / GB18030" : encoding.toUpperCase())

export function normalizeEncoding(name: string | undefined): Encoding | undefined {
  if (!name) return undefined
  return ALIASES[name.trim().toLowerCase()] ?? undefined
}

const startsWith = (bytes: Uint8Array, signature: number[]) => signature.every((byte, index) => bytes[index] === byte)

/** Looks like UTF-16 without a byte order mark: every other byte is zero in the units that are ASCII. */
const utf16WithoutBom = (bytes: Uint8Array): Encoding | undefined => {
  // A short sample proves nothing, and a file of NULs is binary; the binary check comes after this one.
  const sample = Math.min(bytes.length, 4096)
  if (sample < 32) return undefined
  let evenZero = 0
  let oddZero = 0
  for (let index = 0; index < sample; index += 2) {
    if (bytes[index] === 0) evenZero++
    if (bytes[index + 1] === 0) oddZero++
  }
  const units = sample / 2
  if (evenZero >= units * 0.4 && oddZero === 0) return "utf-16be"
  if (oddZero >= units * 0.4 && evenZero === 0) return "utf-16le"
  return undefined
}

/** Decodes with a decoder that refuses anything invalid, so a wrong guess is rejected rather than garbled. */
const strict = (bytes: Uint8Array, encoding: string) => new TextDecoder(encoding, { fatal: true }).decode(bytes)

/**
 * The encoding of a file: its byte order mark first, then the one asked for, then UTF-16 by its NUL bytes, then
 * strict UTF-8, then, for files with high bytes, the legacy encodings in turn. GBK comes first among them: it is what Windows writes in China.
 */
export function detectEncoding(bytes: Uint8Array, hint?: Encoding): Encoding {
  if (startsWith(bytes, BOM.utf8)) return "utf-8-bom"
  if (startsWith(bytes, BOM.utf16le)) return "utf-16le"
  if (startsWith(bytes, BOM.utf16be)) return "utf-16be"
  if (hint) return hint
  // Before UTF-8, whose decoder accepts the NUL bytes that make UTF-16 recognisable.
  const utf16 = utf16WithoutBom(bytes)
  if (utf16) return utf16
  try {
    strict(bytes, "utf-8")
    return "utf-8"
  } catch {
    // High bytes that are not UTF-8.
  }
  for (const encoding of LEGACY) {
    try {
      strict(bytes, encoding)
      return encoding
    } catch {
      // Not this one.
    }
  }
  return "latin1"
}

const require = createRequire(import.meta.url)
const iconv = (): typeof import("iconv-lite") | undefined => {
  try {
    return require("iconv-lite")
  } catch {
    return undefined
  }
}

const stripBom = (text: string) => (text.charCodeAt(0) === 0xfeff ? text.slice(1) : text)

export function decode(bytes: Uint8Array, encoding: Encoding): string {
  switch (encoding) {
    case "utf-8-bom":
      return stripBom(new TextDecoder("utf-8").decode(bytes))
    case "utf-16le":
      return stripBom(new TextDecoder("utf-16le").decode(bytes))
    case "utf-16be": {
      const swapped = new Uint8Array(bytes.length - (bytes.length % 2))
      for (let index = 0; index < swapped.length; index += 2) {
        swapped[index] = bytes[index + 1]!
        swapped[index + 1] = bytes[index]!
      }
      return stripBom(new TextDecoder("utf-16le").decode(swapped))
    }
    case "latin1": {
      let text = ""
      for (const byte of bytes) text += String.fromCharCode(byte)
      return text
    }
    default:
      return stripBom(new TextDecoder(encoding).decode(bytes))
  }
}

export class Unencodable extends Error {
  constructor(
    readonly encoding: Encoding,
    readonly sample: string,
  ) {
    super(`not representable in ${encoding}`)
  }
}

/** Encodes text for the disk; throws for a character the legacy encoding has no code for, so the caller can decide. */
export function encode(text: string, encoding: Encoding): Uint8Array {
  switch (encoding) {
    case "utf-8":
      return new TextEncoder().encode(text)
    case "utf-8-bom": {
      const body = new TextEncoder().encode(text)
      const bytes = new Uint8Array(body.length + 3)
      bytes.set(BOM.utf8)
      bytes.set(body, 3)
      return bytes
    }
    case "utf-16le":
      return new Uint8Array(Buffer.from(text, "utf16le"))
    case "utf-16be": {
      const le = Buffer.from(text, "utf16le")
      const be = new Uint8Array(le.length + 2)
      be.set(BOM.utf16be)
      for (let index = 0; index < le.length; index += 2) {
        be[index + 2] = le[index + 1]!
        be[index + 3] = le[index]!
      }
      return be
    }
    case "latin1": {
      const bytes = new Uint8Array(text.length)
      for (let index = 0; index < text.length; index++) {
        const code = text.charCodeAt(index)
        if (code > 0xff) throw new Unencodable(encoding, text[index]!)
        bytes[index] = code
      }
      return bytes
    }
    default: {
      const library = iconv()
      if (!library) throw new Unencodable(encoding, "(iconv-lite is unavailable)")
      // A character the encoding lacks would otherwise come back as a question mark.
      const bytes = library.encode(text, encoding)
      if (stripBom(decode(bytes, encoding)) !== text) throw new Unencodable(encoding, text.slice(0, 40))
      return new Uint8Array(bytes)
    }
  }
}

export interface Shape {
  readonly eol: Eol
  readonly finalNewline: boolean
}

/** The line endings a text uses, by majority, and whether it ends with one. */
export function shape(text: string): Shape {
  let crlf = 0
  let lf = 0
  for (let index = 0; index < text.length; index++) {
    if (text[index] === "\r") {
      if (text[index + 1] === "\n") index++
      crlf++
    } else if (text[index] === "\n") lf++
  }
  const eol = crlf > lf ? "crlf" : "lf"
  return { eol, finalNewline: text.endsWith("\n") || text.endsWith("\r") }
}

/** LF line breaks throughout, so the editor works with one kind of line ending. */
export const normalize = (text: string) => text.replace(/\r\n?/g, "\n")

/** Puts the editor's text back into the file's line endings and final-newline habit. */
export const serialize = (text: string, shape: Shape) => {
  const withEol = shape.eol === "crlf" ? text.replace(/\n/g, "\r\n") : text
  if (shape.finalNewline && !withEol.endsWith(shape.eol === "crlf" ? "\r\n" : "\n"))
    return withEol + (shape.eol === "crlf" ? "\r\n" : "\n")
  return withEol
}

export interface LoadOptions {
  /** An encoding the user named, which wins over detection when the file has no byte order mark. */
  readonly encoding?: Encoding
}

export async function load(file: string, options: LoadOptions = {}): Promise<Document> {
  const absolute = path.resolve(file)
  const info = await stat(absolute).catch(() => undefined)
  // A file that does not exist yet opens as a new, empty document and is created on save.
  if (!info)
    return {
      path: absolute,
      text: "",
      encoding: options.encoding ?? "utf-8",
      eol: process.platform === "win32" ? "crlf" : "lf",
      finalNewline: true,
      mtimeMs: 0,
      size: 0,
    }
  if (info.isDirectory()) throw new DocumentError("directory", absolute)
  if (info.size > LIMIT.refuse) throw new DocumentError("too-large", absolute, `${info.size} bytes`)
  const bytes = new Uint8Array(
    await readFile(absolute).catch((cause) => {
      throw new DocumentError("unreadable", absolute, cause instanceof Error ? cause.message : String(cause))
    }),
  )
  const encoding = options.encoding ?? detectEncoding(bytes)
  // A NUL byte is the one reliable sign of a binary file; UTF-16 files are exempt, since they are full of them.
  if ((encoding === "utf-8" || encoding === "utf-8-bom") && bytes.subarray(0, 8000).includes(0))
    throw new DocumentError("binary", absolute)
  let raw: string
  try {
    raw = decode(bytes, encoding)
  } catch (cause) {
    throw new DocumentError("unreadable", absolute, cause instanceof Error ? cause.message : String(cause))
  }
  return { path: absolute, text: normalize(raw), encoding, ...shape(raw), mtimeMs: info.mtimeMs, size: info.size }
}

export interface SaveResult {
  readonly encoding: Encoding
  /** The text could not be written in the file's encoding, so it was saved as UTF-8 instead. */
  readonly changedToUtf8: boolean
}

/** Writes the file so a crash on the way leaves the old copy intact: a sibling temporary file, then a rename over it. */
export async function save(
  document: Document,
  text: string,
  options: { encoding?: Encoding; finalNewline?: boolean } = {},
): Promise<SaveResult> {
  const encoding = options.encoding ?? document.encoding
  const body = serialize(text, { eol: document.eol, finalNewline: options.finalNewline ?? document.finalNewline })
  let bytes: Uint8Array
  let changedToUtf8 = false
  try {
    bytes = encode(body, encoding)
  } catch (error) {
    if (!(error instanceof Unencodable) || encoding === "utf-8") throw error
    bytes = encode(body, "utf-8")
    changedToUtf8 = true
  }
  const temporary = path.join(
    path.dirname(document.path),
    `.${path.basename(document.path)}.3mcode-${randomBytes(4).toString("hex")}.tmp`,
  )
  await writeFile(temporary, bytes)
  if (process.platform !== "win32") await chmod(temporary, 0o644).catch(() => {})
  await rename(temporary, document.path).catch(async (cause) => {
    await rm(temporary, { force: true }).catch(() => {})
    throw cause
  })
  return { encoding: changedToUtf8 ? "utf-8" : encoding, changedToUtf8 }
}

/** The file's modification time and size now, to notice another program writing it while the editor was open. */
export async function stamp(file: string) {
  const info = await stat(file).catch(() => undefined)
  return info ? { mtimeMs: info.mtimeMs, size: info.size } : undefined
}

export interface Target {
  readonly path: string
  readonly line?: number
  readonly column?: number
}

/**
 * `file`, `file:line` or `file:line:column`, as agents and compilers report them, with one-based numbers. A drive
 * letter is not a line number, so `C:\dir\file.ts` and `C:\dir\file.ts:12` both come out right.
 */
export function parseTarget(input: string, cwd: string = process.cwd()): Target {
  const match = /^(.*?)(?::([1-9]\d*))?(?::([1-9]\d*))?$/.exec(input.trim())
  const file = match?.[1] ?? input.trim()
  const target = { path: path.resolve(cwd, file) }
  const line = match?.[2] ? Number(match[2]) : undefined
  const column = match?.[3] ? Number(match[3]) : undefined
  return line === undefined ? target : { ...target, line, ...(column === undefined ? {} : { column }) }
}

export type Indent = { readonly type: "tabs" } | { readonly type: "spaces"; readonly size: number }

/** How the file indents, by majority among its indented lines; four spaces when nothing says. */
export function detectIndent(text: string): Indent {
  let tabs = 0
  const spaces = new Map<number, number>()
  for (const line of text.split("\n").slice(0, 5000)) {
    const lead = /^[ \t]+/.exec(line)?.[0]
    if (!lead) continue
    if (lead.includes("\t")) tabs++
    else spaces.set(lead.length, (spaces.get(lead.length) ?? 0) + 1)
  }
  const widest = [...spaces.entries()].sort((a, b) => b[1] - a[1])[0]
  if (tabs > 0 && tabs >= (widest?.[1] ?? 0)) return { type: "tabs" }
  const size = widest ? ([2, 4, 8].includes(widest[0]) ? widest[0] : Math.ceil(widest[0] / 2) * 2) : 4
  return { type: "spaces", size }
}

export const indentUnit = (indent: Indent) => (indent.type === "tabs" ? "\t" : " ".repeat(indent.size))

export const indentLabel = (indent: Indent) => (indent.type === "tabs" ? "Tab" : `Spaces: ${indent.size}`)

/** Line comments by file extension; a block comment is not attempted. */
const LINE_COMMENTS: Record<string, string> = {
  ".js": "//",
  ".jsx": "//",
  ".ts": "//",
  ".tsx": "//",
  ".mjs": "//",
  ".cjs": "//",
  ".mts": "//",
  ".cts": "//",
  ".json": "//",
  ".jsonc": "//",
  ".css": "//",
  ".scss": "//",
  ".less": "//",
  ".go": "//",
  ".rs": "//",
  ".java": "//",
  ".kt": "//",
  ".kts": "//",
  ".swift": "//",
  ".cs": "//",
  ".cpp": "//",
  ".cc": "//",
  ".c": "//",
  ".h": "//",
  ".hpp": "//",
  ".zig": "//",
  ".nim": "//",
  ".d": "//",
  ".php": "//",
  ".groovy": "//",
  ".scala": "//",
  ".dart": "//",
  ".vue": "//",
  ".svelte": "//",
  ".sql": "--",
  ".lua": "--",
  ".hs": "--",
  ".elm": "--",
  ".ada": "--",
  ".vhdl": "--",
  ".py": "#",
  ".rb": "#",
  ".sh": "#",
  ".bash": "#",
  ".zsh": "#",
  ".fish": "#",
  ".pl": "#",
  ".r": "#",
  ".jl": "#",
  ".yaml": "#",
  ".yml": "#",
  ".toml": "#",
  ".cfg": "#",
  ".conf": "#",
  ".ini": ";",
  ".properties": "#",
  ".tf": "#",
  ".dockerfile": "#",
  ".mk": "#",
  ".cmake": "#",
  ".nix": "#",
  ".ex": "#",
  ".exs": "#",
  ".gd": "#",
  ".ps1": "#",
  ".bat": "REM ",
  ".cmd": "REM ",
  ".asm": ";",
  ".pas": "//",
  ".clj": ";;",
  ".erl": "%",
  ".fs": "//",
  ".vb": "'",
  ".bas": "'",
  ".md": "<!-- ",
  ".html": "<!-- ",
  ".htm": "<!-- ",
  ".xml": "<!-- ",
  ".svg": "<!-- ",
}
const BASENAMES: Record<string, string> = { dockerfile: "#", makefile: "#", ".gitignore": "#", ".env:": "#" }
const BLOCK_END = " -->"

/** Adds the comment prefix to each line, or removes it when every line already has it, keeping indentation. */
export function toggleComment(
  lines: readonly string[],
  comment: { readonly prefix: string; readonly suffix: string },
): readonly string[] {
  const open = comment.prefix.trim()
  const close = comment.suffix.trim()
  const commented = (line: string) => {
    const text = line.trim()
    return text === "" || (text.startsWith(open) && (close === "" || text.endsWith(close)))
  }
  if (lines.every(commented)) {
    return lines.map((line) => {
      if (line.trim() === "") return line
      const start = line.length - line.trimStart().length
      let inner = line.slice(start + open.length)
      if (close) inner = inner.slice(0, inner.lastIndexOf(close))
      return line.slice(0, start) + inner.replace(/^ /, "").replace(/ $/, "")
    })
  }
  return lines.map((line) => {
    if (line.trim() === "") return line
    const start = line.length - line.trimStart().length
    return line.slice(0, start) + open + " " + line.trimStart() + (close ? " " + close : "")
  })
}

/** The line-comment prefix for a file, or undefined when its lines take no comment. */
export function lineComment(file: string): { readonly prefix: string; readonly suffix: string } | undefined {
  const name = path.basename(file).toLowerCase()
  const start = LINE_COMMENTS[path.extname(name)] ?? (name in BASENAMES ? BASENAMES[name] : undefined)
  if (start === undefined) return undefined
  return start.startsWith("<!--") ? { prefix: start, suffix: BLOCK_END } : { prefix: start, suffix: "" }
}
