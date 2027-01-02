import { dlopen, FFIType, ptr, toArrayBuffer } from "bun:ffi"
import { Effect } from "effect"
import { writeFileSync } from "node:fs"
import { createDecipheriv, createHmac, createPrivateKey, createPublicKey, randomBytes, timingSafeEqual } from "node:crypto"
import { rm } from "node:fs/promises"
import os from "node:os"
import path from "node:path"

// Bitvise SSH Client saves every connection as a `.tlp` profile. The header still carries the client's former name,
// "Tunnelier x.yy"; the rest is an undocumented binary layout. The login section at the top has kept its shape across
// profile versions: a length-prefixed server address, a big-endian port, zero padding, a length-prefixed username, then
// the authentication method, a saved password in Bitvise's own encryption, and which client key to log in with.
export type Profile = {
  readonly version: string
  readonly host: string
  readonly port?: number
  readonly username?: string
  /** The profile saves a password in Bitvise's own encryption. */
  readonly password: boolean
  /** The saved password, when Bitvise encrypted it with the static-key form this reader can decrypt. */
  readonly secret?: string
  /** The client key the profile logs in with: Bitvise's store for the current Windows user, or the profile itself. */
  readonly clientKey?: { readonly store: "global" | "profile"; readonly index: number }
  /** Why that key could not be given to ssh, when it could not. */
  readonly keyError?: string
  /** A key file ssh can read: one the profile names, or the client key written out for this connection alone. */
  readonly identity?: string
  /** Removes the file `identity` names, when 3mcode wrote it out for this connection alone. */
  readonly discard?: () => Promise<unknown>
  /** A keypair file the profile names that ssh cannot read, such as Bitvise's or PuTTY's format. */
  readonly unreadable?: string
}

type Parsed = Omit<Profile, "identity" | "unreadable" | "discard" | "keyError"> & { readonly keys: readonly string[] }

// Bitvise's "static key" form (PersistableSecret encryption type 1) derives its keys from a fixed passphrase. One
// passphrase serves the passwords saved in profiles, another the client keys kept for the Windows user. Both ship
// inside BvSsh.exe, stnlc.exe and sexec.exe and have stayed the same across profile and client versions.
const PASSWORD_STATIC_KEY = "f81pd4z88h4d0ru109r7ucdp4wifuoqohflmxd3a2dklxen89ckd"
const KEYPAIR_STATIC_KEY = "udKfj132980codDSmn2sdmAs317cnvb763j2nRvb1QyaiuXcGp"

/** A saved password in Bitvise's static-key form, or undefined when the blob is of another kind or fails its check. */
export function decryptPassword(blob: Uint8Array) {
  const clear = decryptSecret(blob, PASSWORD_STATIC_KEY)
  return clear === undefined ? undefined : new TextDecoder().decode(clear)
}

/**
 * Decrypts a secret in Bitvise's static-key form, returning undefined for any other encryption type or a blob that
 * fails its integrity check. The blob is: 4 zero bytes, one flags byte, a 16-byte nonce, ciphertext whose length is the
 * remainder after a 48-byte tag, and the tag. Keys are HMAC-SHA512(nonce, static key): its first half is the AES-256-CTR
 * key, its second half keys the tag MAC and, through the tag's MAC, the 16-byte counter block. The plaintext ends in a
 * padding byte whose value is one less than the padding length.
 */
export function decryptSecret(blob: Uint8Array, staticKey: string) {
  if (blob.length < 85 || blob.length > 4096 || blob[0] !== 0 || blob[1] !== 0 || blob[2] !== 0 || blob[3] !== 0)
    return
  if (blob[4] !== 0) return
  const size = blob.length - 69
  if (size <= 0 || size % 16 !== 0) return
  const nonce = blob.subarray(5, 21)
  const tag = blob.subarray(21 + size)
  const keys = createHmac("sha512", nonce).update(staticKey).digest()
  const encryption = keys.subarray(0, 32)
  const authentication = keys.subarray(32, 64)
  const iv = createHmac("sha512", authentication).update(tag).digest().subarray(0, 16)
  const decipher = createDecipheriv("aes-256-ctr", encryption, iv)
  const padded = Buffer.concat([decipher.update(blob.subarray(21, 21 + size)), decipher.final()])
  const pad = padded[padded.length - 1]!
  const padding = pad + 1
  if (padding > padded.length || !padded.subarray(padded.length - padding).every((byte) => byte === pad)) return
  const mac = createHmac("sha512", authentication).update(blob.subarray(0, 21)).update(padded).digest()
  if (!timingSafeEqual(mac.subarray(0, 48), tag)) return
  return padded.subarray(0, padded.length - padding)
}

type Written = { readonly path: string; readonly discard: () => Promise<unknown> }

// Writes Bitvise's client key number `index` from its store for the current Windows user to a private file ssh can
// read, for as long as one connection needs it.
function writeGlobalKey(index: number): Written {
  if (process.platform !== "win32")
    throw new Error("Bitvise keeps these keys in the Windows registry, protected for the Windows user who created them")
  const file = path.join(os.tmpdir(), `3mcode-bitvise-key-${randomBytes(8).toString("hex")}`)
  writeFileSync(file, openGlobalKey(index), { mode: 0o600 })
  // OpenSSH refuses a private key that other accounts can read, and a temporary directory does not always inherit
  // restrictions tight enough: give the file to this user alone.
  Bun.spawnSync(["icacls", file, "/inheritance:r", "/grant:r", `${os.userInfo().username}:F`])
  return { path: file, discard: () => rm(file, { force: true }) }
}

// Bitvise's global keypairs live in the current user's registry under Software\Bitvise\Keypairs as "Keypair_<n>":
// seven bytes of Bitvise's own, then the length of a DPAPI blob that only the creating user's processes can open. That
// holds a byte, the key's comment, the public key as an SSH blob, and the private key in the static-key encryption.
function openGlobalKey(index: number) {
  const stored = registryValue("Software\\Bitvise\\Keypairs", `Keypair_${index}`)
  if (stored === undefined) throw new Error(`Bitvise has no global keypair ${index} for this Windows user`)
  const clear = unprotect(stored.subarray(9, 9 + ((stored[7]! << 8) | stored[8]!)))
  const field = ((at) => () => {
    const value = clear.subarray(at + 4, at + 4 + u32(clear, at))
    at += 4 + value.length
    return value
  })(1)
  const comment = new TextDecoder().decode(field())
  const publicBlob = field()
  const secret = decryptSecret(field(), KEYPAIR_STATIC_KEY)
  if (secret === undefined)
    throw new Error(`Bitvise's global keypair ${index} ("${comment}") is encrypted in a form this 3mcode cannot open`)
  const type = new TextDecoder().decode(publicBlob.subarray(4, 4 + u32(publicBlob, 0)))
  // The private part names the public key, then carries the 32-byte seed followed by that same public key.
  const public_ = secret.subarray(4, 4 + u32(secret, 0))
  const at = 4 + u32(secret, 0)
  const private_ = secret.subarray(at + 4, at + 4 + u32(secret, at))
  const seed = private_.subarray(0, 32)
  const key = createPrivateKey({ key: { kty: "OKP", crv: "Ed25519", d: seed.toString("base64url"), x: public_.toString("base64url") }, format: "jwk" })
  const derived = type === "ssh-ed25519" ? (createPublicKey(key).export({ format: "jwk" }) as { x: string }).x : undefined
  if (derived !== public_.toString("base64url") || !public_.equals(publicBlob.subarray(4 + type.length + 4)) || !public_.equals(private_.subarray(32)))
    throw new Error(
      type === "ssh-ed25519"
        ? `Bitvise's global keypair ${index} ("${comment}") is not laid out as expected`
        : `Bitvise's global keypair ${index} ("${comment}") is a ${type} key, which this 3mcode cannot yet give to ssh`,
    )
  return opensshKey(type, publicBlob, public_, seed, comment)
}

/** An ssh-ed25519 key in the OpenSSH private key format, unencrypted: the one every ssh reads. */
export function opensshKey(type: string, publicBlob: Uint8Array, key: Uint8Array, seed: Uint8Array, comment: string) {
  const string = (bytes: Uint8Array) => {
    const out = Buffer.alloc(4 + bytes.length)
    out.writeUInt32BE(bytes.length)
    Buffer.from(bytes).copy(out, 4)
    return out
  }
  const check = randomBytes(4)
  const section = Buffer.concat([
    check,
    check,
    string(Buffer.from(type)),
    // The section names the key's own bytes, not the blob that wraps its type.
    string(key),
    string(Buffer.concat([Buffer.from(seed), Buffer.from(key)])),
    string(Buffer.from(comment)),
  ])
  const padding = Buffer.from(Array.from({ length: (8 - (section.length % 8)) % 8 || 8 }, (_, index) => index + 1))
  const count = Buffer.alloc(4)
  count.writeUInt32BE(1)
  const body = Buffer.concat([
    Buffer.from("openssh-key-v1\0"),
    string(Buffer.from("none")),
    string(Buffer.from("none")),
    string(Buffer.alloc(0)),
    count,
    string(publicBlob),
    string(Buffer.concat([section, padding])),
  ])
  return `-----BEGIN OPENSSH PRIVATE KEY-----\n${body.toString("base64").match(/.{1,70}/g)!.join("\n")}\n-----END OPENSSH PRIVATE KEY-----\n`
}

// The Windows calls, through the C interface: the registry, and DPAPI, which protects data to the user account. They
// are loaded when first needed, on the only platform that has them.
let windows: ReturnType<typeof loadWindows> | undefined
function loadWindows() {
  const arg = { ptr: FFIType.ptr, u32: FFIType.u32 }
  return {
    advapi32: dlopen("advapi32.dll", {
      RegOpenKeyExW: { args: [arg.ptr, arg.ptr, arg.u32, arg.u32, arg.ptr], returns: arg.u32 },
      RegQueryValueExW: { args: [arg.ptr, arg.ptr, arg.ptr, arg.ptr, arg.ptr, arg.ptr], returns: arg.u32 },
      RegCloseKey: { args: [arg.ptr], returns: arg.u32 },
    }).symbols,
    crypt32: dlopen("crypt32.dll", {
      CryptUnprotectData: { args: [arg.ptr, arg.ptr, arg.ptr, arg.ptr, arg.ptr, arg.u32, arg.ptr], returns: arg.u32 },
    }).symbols,
    kernel32: dlopen("kernel32.dll", { LocalFree: { args: [arg.ptr], returns: arg.ptr } }).symbols,
  }
}
const HKEY_CURRENT_USER = 0x80000001
const KEY_READ = 0x20019
const wide = (text: string) => ptr(Buffer.from(`${text}\0`, "utf16le"))
const view = (bytes: Uint8Array) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)

// A REG_BINARY value of the current user's registry, or undefined when there is none.
function registryValue(subKey: string, value: string) {
  const lib = (windows ??= loadWindows())
  const handle = new Uint8Array(8)
  if (lib.advapi32.RegOpenKeyExW(HKEY_CURRENT_USER, wide(subKey), 0, KEY_READ, ptr(handle)) !== 0) return
  const key = view(handle).getBigUint64(0, true)
  const size = new Uint8Array(4)
  const kind = new Uint8Array(4)
  const found = lib.advapi32.RegQueryValueExW(key, wide(value), null, ptr(kind), null, ptr(size)) === 0
  const length = view(size).getUint32(0, true)
  const data = new Uint8Array(length)
  view(size).setUint32(0, length, true)
  // Through this interface, a null pointer argument is not the same as a place to write: the type goes to a buffer.
  const read = found && length > 0 && lib.advapi32.RegQueryValueExW(key, wide(value), null, ptr(kind), ptr(data), ptr(size)) === 0
  lib.advapi32.RegCloseKey(key)
  return read ? data : undefined
}

// DPAPI's DATA_BLOB, little-endian like everything Windows lays out here: a length, then a pointer on the next 8-byte boundary.
function blob(data?: Uint8Array) {
  const bytes = new Uint8Array(16)
  if (data) {
    view(bytes).setUint32(0, data.length, true)
    view(bytes).setBigUint64(8, BigInt(ptr(data)), true)
  }
  return bytes
}

// Opens data that DPAPI protected for this user. The call's return value does not come back through this interface, so
// the result is judged by what it wrote.
function unprotect(data: Uint8Array) {
  const lib = (windows ??= loadWindows())
  const input = blob(data)
  const output = blob()
  lib.crypt32.CryptUnprotectData(ptr(input), null, null, null, null, 1, ptr(output))
  const length = view(output).getUint32(0, true)
  const address = view(output).getBigUint64(8, true)
  // The buffer toArrayBuffer returns is the memory itself, which goes back with LocalFree: copy it out first.
  const clear = new Uint8Array(toArrayBuffer(Number(address), 0, length).slice(0))
  lib.kernel32.LocalFree(address)
  return clear
}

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
  const fileIdentity = heads.find(([, text]) => text?.startsWith("-----BEGIN "))?.[0]
  const unreadable = heads.find(([key, text]) => text !== undefined && key !== fileIdentity)?.[0]
  const clientKey = profile.clientKey
  const written =
    clientKey?.store === "global"
      ? yield* Effect.try({ try: () => writeGlobalKey(clientKey.index), catch: (cause) => cause as Error }).pipe(
          Effect.orElseSucceed((error) => ({ error: error.message })),
        )
      : undefined
  return {
    ...profile,
    ...(written && "error" in written ? { keyError: written.error } : {}),
    identity: written && "path" in written ? written.path : fileIdentity,
    ...(written && "discard" in written ? { discard: written.discard } : {}),
    unreadable,
  } satisfies Profile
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
  // The authentication method follows the account: 1 for a password, 2 for a client key. A 1 carries the password's
  // encrypted length and bytes; the [0,85) range is rejected because the shortest static-key blob is a header, a nonce,
  // one cipher block and a tag. Either way, where the client key lives comes after that block: 0 in Bitvise's store for
  // the current Windows user, 1 in the profile itself; then its number there.
  // Without an account the method sits after the padding, so zero bytes are skipped to reach it.
  let at = user?.end ?? server.end + 4
  if (!user) while (at < b.length && b[at] === 0) at++
  const method = b[at]
  const length = method === 1 || method === 2 ? u32(b, at + 1) : 0
  const stored = at + 5 + length <= b.length
  const password = method === 1 && length >= 8 && length <= 4096 && stored
  const secret = password ? decryptPassword(b.subarray(at + 5, at + 5 + length)) : undefined
  const clientKey =
    method === 2 && stored && at + 7 + length <= b.length
      ? { store: b[at + 5 + length] === 0 ? ("global" as const) : ("profile" as const), index: b[at + 6 + length]! }
      : undefined
  return {
    version,
    host: server.value,
    ...(port >= 1 && port <= 65535 ? { port } : {}),
    ...(user ? { username: user.value } : {}),
    password,
    ...(secret === undefined ? {} : { secret }),
    ...(clientKey === undefined ? {} : { clientKey }),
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
