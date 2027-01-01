import { expect, test } from "bun:test"
import { mkdtemp, writeFile } from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { Effect } from "effect"
import { Bitvise } from "../src/services/bitvise"

const s32 = (value: string) => {
  const head = Buffer.alloc(4)
  head.writeUInt32BE(Buffer.byteLength(value))
  return Buffer.concat([head, Buffer.from(value)])
}
const u32 = (value: number) => {
  const bytes = Buffer.alloc(4)
  bytes.writeUInt32BE(value)
  return bytes
}

// Mirrors what Bitvise 9.x writes: version, eight numbers and two flags, server, port, padding, account, password.
function profile(input: {
  readonly host: string
  readonly port: number
  readonly user?: string
  /** Length of the encrypted password; 0 leaves the password flag off. */
  readonly password?: number
  /** An encrypted password blob to write instead of the filler bytes. */
  readonly blob?: Buffer
  readonly version?: string
  readonly padding?: number
  readonly keys?: readonly string[]
}) {
  const blob = input.blob ?? Buffer.alloc(input.password ?? 117, 0x5a)
  return new Uint8Array(
    Buffer.concat([
      s32(input.version ?? "Tunnelier 9.66"),
      ...[7, 2, 2430, 517, 31, 4, 2764, 0].map(u32),
      Buffer.from([2, 0]),
      s32(input.host),
      u32(input.port),
      Buffer.alloc(input.padding ?? 11),
      ...(input.user === undefined ? [] : [s32(input.user)]),
      ...(input.password === 0 ? [Buffer.from([0])] : [Buffer.from([1]), u32(blob.length), blob]),
      ...(input.keys ?? []).map(s32),
    ]),
  )
}

test("reads the server, port, account and password flag from a Bitvise profile", () => {
  const parsed = Bitvise.parse("server.tlp", profile({ host: "198.51.100.7", port: 26112, user: "root" }))
  expect(parsed).toEqual({
    version: "Tunnelier 9.66",
    host: "198.51.100.7",
    port: 26112,
    username: "root",
    password: true,
    keys: [],
  })
})

test("profiles without a password or an account, or with other padding, still read", () => {
  const plain = profile({
    host: "example.com",
    port: 22,
    user: "deploy",
    password: 0,
    padding: 10,
    version: "Bitvise 9.99",
  })
  expect(Bitvise.parse("a.tlp", plain)).toMatchObject({
    version: "Bitvise 9.99",
    host: "example.com",
    port: 22,
    username: "deploy",
    password: false,
  })
  expect(Bitvise.parse("b.tlp", profile({ host: "example.com", port: 22 }))).toMatchObject({
    host: "example.com",
    password: true,
  })
  expect("username" in Bitvise.parse("b.tlp", profile({ host: "example.com", port: 22 }))).toBe(false)
})

test("rejects files that are not Bitvise profiles and layouts it cannot read", () => {
  expect(() => Bitvise.parse("x.tlp", new TextEncoder().encode("Host example\n  User me"))).toThrow(
    "x.tlp is not a Bitvise profile",
  )
  const unknown = new Uint8Array(Buffer.concat([s32("Tunnelier 9.99"), Buffer.alloc(64)]))
  expect(() => Bitvise.parse("x.tlp", unknown)).toThrow("Could not read the server address from x.tlp (Tunnelier 9.99)")
})

test("read picks the keypair file ssh can read and reports the one it cannot", async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "3mcode-bitvise-"))
  const pem = path.join(dir, "id_ed25519")
  const ppk = path.join(dir, "key.ppk")
  const file = path.join(dir, "server.tlp")
  await writeFile(pem, "-----BEGIN OPENSSH PRIVATE KEY-----\nabc")
  await writeFile(ppk, "PuTTY-User-Key-File-2: ssh-ed25519\n")
  await Bun.write(
    file,
    profile({ host: "198.51.100.7", port: 2222, user: "root", keys: [path.join(dir, "gone.pem"), ppk, pem] }),
  )
  expect(await Effect.runPromise(Bitvise.read(file))).toEqual({
    version: "Tunnelier 9.66",
    host: "198.51.100.7",
    port: 2222,
    username: "root",
    password: true,
    identity: pem,
    unreadable: ppk,
  })
  await expect(Effect.runPromise(Bitvise.read(path.join(dir, "missing.tlp")))).rejects.toThrow(
    `Bitvise profile not found: ${path.join(dir, "missing.tlp")}`,
  )
})

// A profile encrypted with Bitvise 9.69's static-key form for the password "s3cret pass".
const ENCRYPTED_PASSWORD = Buffer.from(
  "000000000000112233445566778899aabbccddeeff301af7fc05aaeada8c07f39465933af5a954a9cca51442a1f3b19cb79b1c43ef3e672a494951022d8314af779520f44b9f71c99d6a3f026f7678f6647e76645e20a43961710d8954265aa2ca711e439f3967931458d63b67d805f9c2f1b95648",
  "hex",
)

test("decrypts a password saved in Bitvise's static-key encryption", () => {
  const parsed = Bitvise.parse(
    "server.tlp",
    profile({ host: "198.51.100.7", port: 22, user: "root", password: ENCRYPTED_PASSWORD.length, blob: ENCRYPTED_PASSWORD }),
  )
  expect(parsed).toMatchObject({ username: "root", password: true, secret: "s3cret pass" })
})

test("leaves passwords it cannot verify or does not know undecrypted", () => {
  const tampered = Buffer.from(ENCRYPTED_PASSWORD)
  tampered[40] ^= 1
  const bad = Bitvise.parse(
    "bad.tlp",
    profile({ host: "198.51.100.7", port: 22, user: "root", password: tampered.length, blob: tampered }),
  )
  expect(bad.password).toBe(true)
  expect("secret" in bad).toBe(false)
  // The filler blob in the other fixtures starts with 0x5a, not the static-key header.
  const unknown = Bitvise.parse("unknown.tlp", profile({ host: "198.51.100.7", port: 22, user: "root" }))
  expect(unknown.password).toBe(true)
  expect("secret" in unknown).toBe(false)
})

test("isProfile recognizes Bitvise profile paths", () => {
  expect(Bitvise.isProfile("C:\\Profiles\\Server.TLP")).toBe(true)
  expect(Bitvise.isProfile("user@host")).toBe(false)
})
