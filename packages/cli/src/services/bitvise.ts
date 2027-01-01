import { Effect } from "effect"

// Bitvise SSH Client saves every connection as a `.tlp` profile. The header still carries the client's former name,
// "Tunnelier x.yy"; the rest is an undocumented binary layout. The login section at the top has kept its shape across
// profile versions: a length-prefixed server address, a big-endian port, zero padding, a length-prefixed username, then
// a flag and the password in Bitvise's own encryption, which only Bitvise can decrypt.
export type Profile = {
  readonly version: string
  readonly host: string
  readonly port?: number
  readonly username?: string
  /** The profile saves a password in Bitvise's own encryption, so ssh has to ask for it. */
  readonly password: boolean
  /** A keypair file the profile names, when it exists and is in a format ssh can read. */
  readonly identity?: string
  /** A keypair file the profile names that ssh cannot read, such as Bitvise's or PuTTY's format. */
  readonly unreadable?: string
}

type Parsed = Omit<Profile, "identity" | "unreadable"> & { readonly keys: readonly string[] }

export const isProfile = (target: string) => /\.tlp$/i.test(target)

export const read = Effect.fn("cli.bitvise.read")(function* (file: string) {
  const bytes = yield* Effect.tryPromise({
    try: () => Bun.file(file).bytes(),
    catch: () => new Error(`Bitvise profile not found: ${file}`),
  })
  const { keys, ...profile } = parse(file, new Uint8Array(bytes))
  // The first line tells PEM, OpenSSH and PuTTY keys apart; a missing file reads as undefined.
  const heads = yield* Effect.forEach(keys, (key) =>
    Effect.tryPromise(() => Bun.file(key).slice(0, 64).text()).pipe(
      Effect.catch(() => Effect.succeed(undefined)),
      Effect.map((text) => [key, text] as const),
    ),
  )
  const identity = heads.find(([, text]) => text?.startsWith("-----BEGIN "))?.[0]
  const unreadable = heads.find(([key, text]) => text !== undefined && key !== identity)?.[0]
  return { ...profile, identity, unreadable } satisfies Profile
})

export function parse(file: string, b: Uint8Array): Parsed {
  const text = (start: number, end: number) => new TextDecoder().decode(b.slice(start, end))
  const printable = (start: number, end: number) =>
    end <= b.length && b.slice(start, end).every((byte) => byte >= 0x20 && byte < 0x7f)
  // The next length-prefixed printable string that `accept` approves of. With `padded`, only zero bytes may precede it.
  const string = (
    start: number,
    end: number,
    accept: (value: string) => boolean,
    padded = false,
  ): { readonly value: string; readonly end: number } | undefined => {
    for (let o = start; o + 4 <= Math.min(end, b.length); o++) {
      if (padded && o > start && b[o - 1] !== 0) break
      const n = u32(b, o)
      if (n < 1 || n > 253 || !printable(o + 4, o + 4 + n)) continue
      const value = text(o + 4, o + 4 + n)
      if (accept(value)) return { value, end: o + 4 + n }
    }
    return undefined
  }
  const version = u32(b, 0) <= 32 && printable(4, 4 + u32(b, 0)) ? text(4, 4 + u32(b, 0)) : ""
  if (!/^(?:Tunnelier|Bitvise) \d/.test(version)) throw new Error(`${file} is not a Bitvise profile`)
  const body = 4 + version.length
  const server = string(body, body + 64, (value) => /^[A-Za-z0-9](?:[A-Za-z0-9.:-]*[A-Za-z0-9])?$/.test(value))
  if (!server)
    throw new Error(
      `Could not read the server address from ${file} (${version}); the profile layout may be newer than this 3mcode`,
    )
  const port = u32(b, server.end)
  const user = string(server.end + 4, server.end + 68, (value) => /^[A-Za-z0-9._@\\-]{1,128}$/.test(value), true)
  // A stored password is a 1 flag and its encrypted length; Bitvise alone can decrypt it, so only its presence matters.
  // Without an account the flag sits after the padding, so zero bytes are skipped to reach it.
  let at = user?.end ?? server.end + 4
  if (!user) while (at < b.length && b[at] === 0) at++
  const length = b[at] === 1 ? u32(b, at + 1) : 0
  const password = b[at] === 1 && length >= 8 && length <= 4096 && at + 5 + length <= b.length
  return {
    version,
    host: server.value,
    ...(port >= 1 && port <= 65535 ? { port } : {}),
    ...(user ? { username: user.value } : {}),
    password,
    keys: keyPaths(b, text),
  }
}

function u32(b: Uint8Array, o: number) {
  return ((b[o]! << 24) | (b[o + 1]! << 16) | (b[o + 2]! << 8) | b[o + 3]!) >>> 0
}

// Keypair paths anywhere in the profile, found by their length prefix rather than by position. A run of text is a
// prefixed string when the byte before it, or the four bytes before it, is its length; a length byte that is itself
// printable extends the run by one, so both starts are checked.
function keyPaths(b: Uint8Array, text: (start: number, end: number) => string) {
  const keys: string[] = []
  for (let o = 0; o < b.length; ) {
    if (b[o]! < 0x20 || b[o]! === 0x7f) {
      o++
      continue
    }
    let end = o
    while (end < b.length && b[end]! >= 0x20 && b[end]! !== 0x7f) end++
    for (const start of new Set([o, o + 1])) {
      const length = end - start
      const prefixed = (b[start - 1] === length && start > 0) || (start >= 4 && u32(b, start - 4) === length)
      const value = text(start, end)
      const named = /\.(?:ppk|pem|key)$/i.test(value) || /(?:^|[\\/])id_(?:rsa|ed25519|ecdsa|dsa)$/i.test(value)
      if (prefixed && /^(?:[A-Za-z]:[\\/]|[\\/]|~[\\/])/.test(value) && named) keys.push(value)
    }
    o = end
  }
  return keys
}

export * as Bitvise from "./bitvise"
