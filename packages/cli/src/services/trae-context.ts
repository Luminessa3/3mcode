import { dlopen } from "bun:ffi"

export * as TraeContext from "./trae-context.js"

// The deployment CLI refuses to run without the TRAE_* context a Trae chat session injects into its children
// (`TRAE_PROJECT_ID`, `TRAE_CHAT_SESSION_ID`, ...). Nothing on disk holds it, so the only source is a live Trae
// process: its environment block sits at PEB -> ProcessParameters -> Environment, which Windows exposes through
// OpenProcess and ReadProcessMemory. Offsets are the x64 layout; other architectures fail safely and read nothing.

const PROCESS_QUERY_INFORMATION = 0x0400
const PROCESS_VM_READ = 0x0010
const PROCESS_BASIC_INFORMATION = 0
const PEB_PROCESS_PARAMETERS = 0x20n
const PARAMETERS_ENVIRONMENT = 0x80n
const PROCESS_BASIC_INFORMATION_SIZE = 48
const CHUNK = 64 * 1024
const MAX_ENV_BYTES = 1024 * 1024

type Native = {
  OpenProcess: (access: number, inherit: number, pid: number) => number | bigint | null | undefined
  ReadProcessMemory: (handle: bigint, address: bigint, buffer: Buffer, size: bigint, read: Buffer) => number
  CloseHandle: (handle: bigint) => number
  NtQueryInformationProcess: (handle: bigint, cls: number, info: Buffer, len: number, ret: Buffer) => number
}

// Loaded on first use so the module imports on every platform; these libraries exist only on Windows.
let native: Native | undefined
function libraries(): Native | undefined {
  if (process.platform !== "win32") return undefined
  native ??= {
    ...(dlopen("kernel32", {
      OpenProcess: { args: ["u32", "u32", "u32"], returns: "ptr" },
      // (hProcess, lpBaseAddress, lpBuffer, nSize, lpNumberOfBytesRead)
      ReadProcessMemory: { args: ["ptr", "ptr", "ptr", "usize", "ptr"], returns: "i32" },
      CloseHandle: { args: ["ptr"], returns: "i32" },
    }).symbols as Omit<Native, "NtQueryInformationProcess">),
    ...(dlopen("ntdll", {
      // (hProcess, ProcessInformationClass, ProcessInformation, ProcessInformationLength, ReturnLength)
      NtQueryInformationProcess: { args: ["ptr", "u32", "ptr", "u32", "ptr"], returns: "u32" },
    }).symbols as Pick<Native, "NtQueryInformationProcess">),
  }
  return native
}

/** Every `NAME=value` entry of a process's environment, or undefined when it cannot be read or this is not Windows. */
export function readEnvironment(pid: number): Record<string, string> | undefined {
  const lib = libraries()
  if (!lib) return undefined
  const opened = lib.OpenProcess(PROCESS_QUERY_INFORMATION | PROCESS_VM_READ, 0, pid)
  // A NULL handle comes back as 0, null or undefined depending on the FFI runtime.
  if (!opened || opened === 0 || opened === 0n) return undefined
  const handle = BigInt(opened)
  try {
    const info = Buffer.alloc(PROCESS_BASIC_INFORMATION_SIZE)
    const returned = Buffer.alloc(4)
    // PebBaseAddress is the second pointer-sized field of PROCESS_BASIC_INFORMATION on x64.
    if (lib.NtQueryInformationProcess(handle, PROCESS_BASIC_INFORMATION, info, PROCESS_BASIC_INFORMATION_SIZE, returned) !== 0)
      return undefined
    const parameters = readPointer(lib, handle, info.readBigUInt64LE(8) + PEB_PROCESS_PARAMETERS)
    if (parameters === undefined) return undefined
    const environment = readPointer(lib, handle, parameters + PARAMETERS_ENVIRONMENT)
    if (environment === undefined) return undefined
    return readBlock(lib, handle, environment)
  } finally {
    lib.CloseHandle(handle)
  }
}

function readPointer(lib: Native, handle: bigint, address: bigint): bigint | undefined {
  const buffer = Buffer.alloc(8)
  if (!read(lib, handle, address, buffer)) return undefined
  return buffer.readBigUInt64LE(0)
}

/** Reads `buffer.length` bytes at `address`; true only when every byte arrived. */
function read(lib: Native, handle: bigint, address: bigint, buffer: Buffer) {
  return readCount(lib, handle, address, buffer) === buffer.length
}

/**
 * How many bytes of `buffer` were read. A range that runs into an uncommitted page fails after a partial copy and
 * reports what did arrive (page-sized, so always whole UTF-16 units); `count` stays zero when nothing did.
 */
function readCount(lib: Native, handle: bigint, address: bigint, buffer: Buffer) {
  const count = Buffer.alloc(8)
  const ok = lib.ReadProcessMemory(handle, address, buffer, BigInt(buffer.length), count)
  if (ok) return buffer.length
  const got = Number(count.readBigUInt64LE(0))
  return got > 0 && got <= buffer.length ? got : 0
}

// UTF-16 `NAME=value` entries separated by NUL, ended by an empty entry. Chunks are read until that shows up.
function readBlock(lib: Native, handle: bigint, address: bigint): Record<string, string> | undefined {
  const bytes: Buffer[] = []
  for (let offset = 0n; offset < MAX_ENV_BYTES; offset += BigInt(CHUNK)) {
    const chunk = Buffer.alloc(CHUNK)
    const got = readCount(lib, handle, address + offset, chunk)
    // Keep a partial chunk: the environment may end where the process's committed memory does.
    if (got === 0) break
    bytes.push(chunk.subarray(0, got))
    const text = Buffer.concat(bytes).toString("utf16le")
    const end = text.indexOf("\0\0")
    if (end !== -1) return parse(text.slice(0, end))
    if (got < CHUNK) break
  }
  return bytes.length ? parse(Buffer.concat(bytes).toString("utf16le")) : undefined
}

function parse(block: string): Record<string, string> {
  const vars: Record<string, string> = {}
  for (const entry of block.split("\0")) {
    if (!entry) break
    const eq = entry.indexOf("=")
    if (eq > 0) vars[entry.slice(0, eq)] = entry.slice(eq + 1)
  }
  return vars
}

/** Every process the current user can see, from `tasklist`; the context holder is usually a `node.exe` that a Trae chat session spawned, not a `Trae*.exe`. */
export function processes() {
  if (process.platform !== "win32") return []
  const result = Bun.spawnSync(["tasklist", "/FO", "CSV", "/NH"], { stdout: "pipe", stderr: "ignore" })
  if (result.exitCode !== 0) return []
  return result.stdout
    .toString()
    .split(/\r?\n/)
    .flatMap((line) => {
      const match = line.match(/^"([^"]+)","(\d+)"/)
      return match ? [{ pid: Number(match[2]), name: match[1] }] : []
    })
}

/**
 * The `TRAE_*` context from a live process that carries it. A Trae chat session injects the variables into the
 * children it spawns for tools, so only those have them; the one with the most variables wins. Reading every
 * process takes a few seconds and is read-only (PROCESS_QUERY_INFORMATION | PROCESS_VM_READ). Windows only.
 */
export function capture() {
  const candidates = processes().flatMap((process) => {
    const env = readEnvironment(process.pid)
    if (!env?.TRAE_PROJECT_ID || !env?.TRAE_CHAT_SESSION_ID) return []
    const vars = Object.fromEntries(Object.entries(env).filter(([key]) => key.startsWith("TRAE_")))
    return [{ pid: process.pid, name: process.name, vars }]
  })
  return candidates.toSorted((a, b) => Object.keys(b.vars).length - Object.keys(a.vars).length)[0]
}
