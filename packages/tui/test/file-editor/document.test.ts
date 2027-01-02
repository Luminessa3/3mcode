import { expect, test } from "bun:test"
import { mkdtemp, readFile, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import {
  type Encoding,
  detectEncoding,
  detectIndent,
  DocumentError,
  encode,
  lineComment,
  load,
  normalize,
  parseTarget,
  save,
  serialize,
  shape,
  toggleComment,
  Unencodable,
} from "../../src/file-editor/document.js"

const hex = (text: string) =>
  new Uint8Array([...text.matchAll(/[0-9a-f]{2}/gi)].map((match) => Number.parseInt(match[0]!, 16)))

// 中文 in the legacy encodings, and in UTF-16 both ways round.
const ZHONGWEN = {
  gbk: hex("d6d0cec4"),
  big5: hex("a4a4a4e5"),
  "utf-16le": hex("fffe2d4e8765"),
  "utf-16be": hex("feff4e2d6587"),
  "utf-8-bom": hex("efbbbfe4b8ade69687"),
}

test("an encoding is told from the byte order mark, then strict UTF-8, then the legacy encodings", () => {
  expect(detectEncoding(ZHONGWEN["utf-8-bom"])).toBe("utf-8-bom")
  expect(detectEncoding(ZHONGWEN["utf-16le"])).toBe("utf-16le")
  expect(detectEncoding(ZHONGWEN["utf-16be"])).toBe("utf-16be")
  expect(detectEncoding(new TextEncoder().encode("plain ascii"))).toBe("utf-8")
  expect(detectEncoding(new TextEncoder().encode("中文 UTF-8"))).toBe("utf-8")
  // Bytes that are not UTF-8: GBK is what Windows writes in China, so it is tried first.
  expect(detectEncoding(ZHONGWEN.gbk)).toBe("gbk")
  // The encoding the user named wins over detection.
  expect(detectEncoding(ZHONGWEN.big5, "big5")).toBe("big5")
  expect(detectEncoding(new TextEncoder().encode("x"), "gbk")).toBe("gbk")
  // 0x80 is the euro sign to a GBK decoder, so a sample that is invalid there starts with 0xff.
  expect(detectEncoding(hex("ff3031"))).toBe("latin1")
  // UTF-16 without a mark is recognised by the zero bytes of its ASCII characters.
  const ascii = "line one\r\nline two\r\nline three\r\nline four\r\n"
  const le = new Uint8Array(Buffer.from(ascii, "utf16le"))
  const be = new Uint8Array(le.length)
  for (let index = 0; index < le.length; index += 2) {
    be[index] = le[index + 1]!
    be[index + 1] = le[index]!
  }
  expect(detectEncoding(le)).toBe("utf-16le")
  expect(detectEncoding(be)).toBe("utf-16be")
  // Too short to tell: left to the checks after, which refuse NUL bytes as binary.
  expect(detectEncoding(le.slice(0, 12))).toBe("utf-8")
})

test("every supported encoding round-trips, and one that lacks a character says so instead of writing a question mark", () => {
  // Each legacy encoding is tried with text it can hold; they overlap, but none contains all the others.
  const samples: Partial<Record<Encoding, string>> = {
    shift_jis: "\u3053\u3093\u306b\u3061\u306f",
    "euc-kr": "\uc548\ub155",
    latin1: "caf\u00e9",
  }
  const text = "const \u4f60\u597d = 'world'\n"
  for (const encoding of [
    "utf-8",
    "utf-8-bom",
    "utf-16le",
    "utf-16be",
    "gbk",
    "big5",
    "shift_jis",
    "euc-kr",
    "latin1",
  ] as const) {
    const sample = samples[encoding] ?? text
    const bytes = encode(sample, encoding)
    expect(bytes.byteLength).toBeGreaterThan(0)
    // Encoded by the library and decoded by the platform, the text comes back the same.
    const decoded = new TextDecoder(
      encoding === "utf-16be" ? "utf-16be" : encoding === "utf-8-bom" ? "utf-8" : encoding,
    ).decode(bytes)
    expect(decoded.replace(/^\ufeff/, "")).toBe(sample)
  }
  expect([...encode("\u4f60\u597d", "gbk")]).toEqual([0xc4, 0xe3, 0xba, 0xc3])
  expect(() => encode("\u4e2d", "latin1")).toThrow(Unencodable)
  expect(() => encode("\u{1f642}", "gbk")).toThrow(Unencodable)
  // A decoding TextDecoder swallows a byte order mark, so the marks are checked as bytes.
  expect([...encode("ab", "utf-8-bom").slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf])
  expect([...encode("ab", "utf-16be").slice(0, 4)]).toEqual([0xfe, 0xff, 0x00, 0x61])
  expect([...encode("ab", "utf-16le").slice(0, 4)]).toEqual([0x61, 0x00, 0x62, 0x00])
})

test("line endings and the final newline are kept as the file had them", () => {
  expect(shape("a\r\nb\r\n")).toEqual({ eol: "crlf", finalNewline: true })
  expect(shape("a\nb")).toEqual({ eol: "lf", finalNewline: false })
  expect(shape("a\r\nb\nc\r\n")).toEqual({ eol: "crlf", finalNewline: true })
  expect(normalize("a\r\nb\rc\nd")).toBe("a\nb\nc\nd")
  expect(serialize("a\nb\n", { eol: "crlf", finalNewline: true })).toBe("a\r\nb\r\n")
  expect(serialize("a\nb", { eol: "lf", finalNewline: true })).toBe("a\nb\n")
  expect(serialize("a\nb\n", { eol: "lf", finalNewline: false })).toBe("a\nb\n")
})

test("a file comes back byte for byte when saved unchanged, and a new file is created on save", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "3mcode-edit-"))
  const file = path.join(dir, "gbk.txt")
  const original = hex("d6d0cec40d0a68656c6c6f0d0a")
  await writeFile(file, original)
  const document = await load(file)
  expect(document.text).toBe("\u4e2d\u6587\nhello\n")
  expect(document.encoding).toBe("gbk")
  expect(document.eol).toBe("crlf")
  await save(document, document.text)
  expect([...new Uint8Array(await readFile(file))]).toEqual([...original])

  const fresh = await load(path.join(dir, "new", "file.md"))
  expect(fresh.text).toBe("")
  await writeFile(path.join(dir, "existing.md"), "x")
  const existing = await load(path.join(dir, "existing.md"))
  const result = await save(existing, "y\nz")
  expect(result.changedToUtf8).toBe(false)
  expect(await readFile(path.join(dir, "existing.md"), "utf8")).toBe("y\nz")
})

test("a character the file's encoding cannot hold saves as UTF-8 and says so", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "3mcode-edit-"))
  const file = path.join(dir, "latin.txt")
  await writeFile(file, Buffer.from("caf\xe9", "latin1"))
  const document = await load(file)
  expect(document.encoding).toBe("latin1")
  const result = await save(document, "caf\u00e9 \u4e2d")
  expect(result).toEqual({ encoding: "utf-8", changedToUtf8: true })
  expect(await readFile(file, "utf8")).toBe("caf\u00e9 \u4e2d")
})

test("a binary file is refused and so is a directory", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "3mcode-edit-"))
  const binary = path.join(dir, "a.bin")
  await writeFile(binary, new Uint8Array([0x50, 0x4b, 0x00, 0x01]))
  await expect(load(binary)).rejects.toBeInstanceOf(DocumentError)
  await expect(load(binary)).rejects.toMatchObject({ problem: "binary" })
  await expect(load(dir)).rejects.toMatchObject({ problem: "directory" })
})

test("a file:line:column target parses, and a drive letter is not a line number", () => {
  expect(parseTarget("a.ts", "/w")).toEqual({ path: path.resolve("/w", "a.ts") })
  expect(parseTarget("a.ts:12", "/w")).toEqual({ path: path.resolve("/w", "a.ts"), line: 12 })
  expect(parseTarget("a.ts:12:5", "/w")).toEqual({ path: path.resolve("/w", "a.ts"), line: 12, column: 5 })
  expect(parseTarget("C:\\dir\\a.ts:12", "/w")).toEqual({ path: path.resolve("/w", "C:\\dir\\a.ts"), line: 12 })
  expect(parseTarget("C:\\dir\\a.ts", "/w").line).toBeUndefined()
  expect(parseTarget(" a.ts :0", "/w").line).toBeUndefined()
})

test("indentation is read from the file's own lines", () => {
  expect(detectIndent("")).toEqual({ type: "spaces", size: 4 })
  expect(detectIndent("a\n  b\n  c\n    d\n")).toEqual({ type: "spaces", size: 2 })
  expect(detectIndent("a\n    b\n    c\n")).toEqual({ type: "spaces", size: 4 })
  expect(detectIndent("a\n\tb\n\tc\n  d\n")).toEqual({ type: "tabs" })
})

test("line comments are added and removed by file type, keeping indentation", () => {
  const slash = lineComment("src/a.ts")!
  expect(slash).toEqual({ prefix: "//", suffix: "" })
  expect(toggleComment(["a", "  b"], slash)).toEqual(["// a", "  // b"])
  expect(toggleComment(["// a", "  // b", ""], slash)).toEqual(["a", "  b", ""])
  expect(toggleComment(["// a", "b"], slash)).toEqual(["// // a", "// b"])
  expect(lineComment("x.py")).toEqual({ prefix: "#", suffix: "" })
  expect(lineComment("Dockerfile")).toEqual({ prefix: "#", suffix: "" })
  expect(lineComment("x.bat")).toEqual({ prefix: "REM ", suffix: "" })
  const html = lineComment("index.html")!
  expect(toggleComment(["<p>hi</p>"], html)).toEqual(["<!-- <p>hi</p> -->"])
  expect(toggleComment(["<!-- <p>hi</p> -->"], html)).toEqual(["<p>hi</p>"])
  expect(lineComment("x.txt")).toBeUndefined()
})
