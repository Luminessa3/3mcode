import { expect, test } from "bun:test"
import { generateKeyPairSync } from "node:crypto"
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
  /** The whole authentication block in place of the password's: method, password block, client key. */
  readonly auth?: readonly number[]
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
      ...(input.auth
        ? [Buffer.from(input.auth)]
        : input.password === 0
          ? [Buffer.from([0])]
          : [Buffer.from([1]), u32(blob.length), blob]),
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


test("reads a profile that logs in with a client key, and where that key lives", () => {
  const stored = Bitvise.parse(
    "key.tlp",
    profile({ host: "10.18.22.27", port: 22, user: "userleoli", auth: [2, 0, 0, 0, 0, 0, 1] }),
  )
  expect(stored).toMatchObject({ username: "userleoli", password: false, clientKey: { store: "global", index: 1 } })
  expect("secret" in stored).toBe(false)
  // A key kept in the profile itself, and a password saved next to the key, both stay where the layout puts them.
  expect(
    Bitvise.parse("own.tlp", profile({ host: "10.18.22.27", port: 22, user: "userleoli", auth: [2, 0, 0, 0, 0, 1, 2] }))
      .clientKey,
  ).toEqual({ store: "profile", index: 2 })
  expect(
    Bitvise.parse(
      "both.tlp",
      profile({
        host: "10.18.22.27",
        port: 22,
        user: "userleoli",
        auth: [2, 0, 0, 0, 117, ...Buffer.alloc(117, 0x5a), 0, 3],
      }),
    ),
  ).toMatchObject({ password: false, clientKey: { store: "global", index: 3 } })
})

test("opens the static-key form under the passphrase that serves client keys", () => {
  // Encrypts 32 bytes of public key and 64 of seed and public key for the nonce 00112233…eeff.
  const clear = Bitvise.decryptSecret(
    Buffer.from(
      "000000000000112233445566778899aabbccddeeff838f03b4f28bacdb91332f38b74bc51d4c5375bd4f31e95dae22398649d508660a2773f56c0a645587fed6d1470bbc6afb6e61a0414afda1b26c253b2a5ea06cf936cd7c652a7d9a6ca643946e22a57791d78e5668f40ee647d26039e18f4c25c15b422bef90164158cefe224a961d9d2756232f65425eb25502d67e75d247e29ac7df52160e1709c86b658c3aa1025d44effe0979528b50c4db870cfce8cf14",
      "hex",
    ),
    "udKfj132980codDSmn2sdmAs317cnvb763j2nRvb1QyaiuXcGp",
  )!
  expect(Buffer.from(clear).toString("hex")).toBe(
    "00000020" +
      [...Array(32).keys()].map((n) => (0x40 + n).toString(16).padStart(2, "0")).join("") +
      "00000040" +
      [...Array(32).keys()].map((n) => (0x20 + n).toString(16).padStart(2, "0")).join("") +
      [...Array(32).keys()].map((n) => (0x40 + n).toString(16).padStart(2, "0")).join(""),
  )
  // The passphrase that serves passwords does not open it.
  expect(Bitvise.decryptSecret(Buffer.alloc(117, 0x5a), "udKfj132980codDSmn2sdmAs317cnvb763j2nRvb1QyaiuXcGp")).toBeUndefined()
})

test("writes an ssh-ed25519 key in the private key format OpenSSH reads", () => {
  const pair = generateKeyPairSync("ed25519")
  const jwk = pair.privateKey.export({ format: "jwk" }) as { d: string; x: string }
  const seed = Buffer.from(jwk.d, "base64url")
  const key = Buffer.from(jwk.x, "base64url")
  const type = Buffer.from("ssh-ed25519")
  const publicBlob = Buffer.concat([u32(type.length), type, u32(key.length), key])
  const pem = Bitvise.opensshKey("ssh-ed25519", publicBlob, key, seed, "someone@host")
  expect(pem.startsWith("-----BEGIN OPENSSH PRIVATE KEY-----\n")).toBe(true)
  expect(pem.trimEnd().endsWith("-----END OPENSSH PRIVATE KEY-----")).toBe(true)
  // The format: the magic, no cipher and no kdf, one key, its public blob, then a private section holding both.
  const body = Buffer.from(pem.trim().split("\n").slice(1, -1).join(""), "base64")
  expect(body.subarray(0, 15).toString("latin1")).toBe("openssh-key-v1\0")
  expect(body.includes(publicBlob)).toBe(true)
  // Inside the private section the key follows the type directly, as its own 32 bytes.
  expect(body.includes(Buffer.concat([Buffer.from("ssh-ed25519"), u32(32), key, u32(64), seed, key]))).toBe(true)
})