import { NodeSocket } from "@effect/platform-node"
import { Effect, Schema, Stdio, Stream } from "effect"
import { Socket } from "effect/socket"
import { randomBytes } from "node:crypto"
import { chmod, mkdtemp, rm, writeFile } from "node:fs/promises"
import { createServer, type Socket as NetSocket } from "node:net"
import os from "node:os"
import path from "node:path"
import { selfCommand } from "./util/process"

const Response = Schema.fromJsonString(Schema.Struct({ value: Schema.NullOr(Schema.String) }))
const Port = Schema.NumberFromString.check(Schema.isInt(), Schema.isGreaterThan(0), Schema.isLessThanOrEqualTo(65535))

export type Prompt = { readonly text: string; readonly confirm: boolean }

/**
 * Starts the loopback endpoint the askpass helper reports prompts to, answering each one with `answer`. The request
 * is one JSON line `{ token, text, confirm }` and the reply is one JSON object `{ value }`; a null value refuses the
 * prompt. The token keeps other local processes from injecting prompts into the listener.
 */
export async function listen(answer: (prompt: Prompt) => Promise<string | null> | string | null) {
  const token = randomBytes(18).toString("base64url")
  const sockets = new Set<NetSocket>()
  const server = createServer((socket) => {
    sockets.add(socket)
    socket.setEncoding("utf8")
    socket.on("close", () => sockets.delete(socket))
    socket.on("error", () => socket.destroy())
    let buffer = ""
    let handled = false
    const respond = (value: string | null) => {
      if (handled) return
      handled = true
      if (socket.writable && !socket.destroyed) socket.end(JSON.stringify({ value }))
    }
    socket.on("data", (chunk) => {
      if (handled) return
      buffer += typeof chunk === "string" ? chunk : chunk.toString("utf8")
      const newline = buffer.indexOf("\n")
      if (newline === -1) return
      let request: unknown
      try {
        request = JSON.parse(buffer.slice(0, newline))
      } catch {
        return respond(null)
      }
      if (typeof request !== "object" || request === null) return respond(null)
      const { token: given, text, confirm } = request as Record<string, unknown>
      if (given !== token || typeof text !== "string" || typeof confirm !== "boolean") return respond(null)
      void Promise.resolve()
        .then(() => answer({ text, confirm }))
        .then(
          (value) => respond(typeof value === "string" ? value : null),
          () => respond(null),
        )
    })
    socket.on("end", () => respond(null))
  })
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject)
    server.listen(0, "127.0.0.1", () => {
      server.off("error", reject)
      resolve()
    })
  })
  const address = server.address()
  if (!address || typeof address === "string") {
    server.close()
    throw new Error("Could not listen for askpass prompts")
  }
  return {
    port: address.port,
    token,
    close: async () => {
      for (const socket of sockets) socket.destroy()
      await new Promise<void>((resolve) => server.close(() => resolve()))
    },
  }
}

/**
 * The path OpenSSH runs as SSH_ASKPASS. A compiled 3mcode is its own helper; a source checkout running on bun or node
 * gets a small wrapper in a private temporary directory so the runtime can find index.ts.
 */
export async function helper() {
  const [runtime, ...args] = selfCommand()
  if (args.length === 0) return { path: runtime, cleanup: async () => {} }
  const dir = await mkdtemp(path.join(os.tmpdir(), "3mcode-askpass-"))
  try {
    const windows = process.platform === "win32"
    const file = path.join(dir, windows ? "askpass.cmd" : "askpass.sh")
    const quoted = [runtime, ...args].map((value) =>
      windows ? `"${value.replaceAll('"', '""')}"` : `'${value.replaceAll("'", "'\\''")}'`,
    )
    await writeFile(
      file,
      windows ? `@echo off\r\n${quoted.join(" ")} %*\r\n` : `#!/bin/sh\nexec ${quoted.join(" ")} "$@"\n`,
    )
    if (!windows) await chmod(file, 0o700)
    return { path: file, cleanup: () => rm(dir, { recursive: true, force: true }) }
  } catch (error) {
    await rm(dir, { recursive: true, force: true })
    throw error
  }
}

// OpenSSH invokes the executable directly, including on Windows. Run outside
// normal CLI observability so neither prompts nor responses enter its logs.
export const askpass = Effect.gen(function* () {
  const port = yield* Schema.decodeUnknownEffect(Port)(process.env.OPENCODE_SSH_ASKPASS_PORT)
  const stdio = yield* Stdio.Stdio
  const socket = yield* NodeSocket.makeNet({ host: "127.0.0.1", port })
  const pull = yield* Socket.readerBytes(socket)
  const writer = yield* socket.writer
  yield* writer.write(
    JSON.stringify({
      token: process.env.OPENCODE_SSH_ASKPASS_TOKEN,
      text: process.argv.slice(2).join(" "),
      confirm: process.env.SSH_ASKPASS_PROMPT === "confirm",
    }) + "\n",
  )
  // One streaming decoder, so a character split across reads decodes intact.
  const decoder = new TextDecoder()
  const response = { text: "" }
  yield* Effect.gen(function* () {
    while (true) for (const chunk of yield* pull) response.text += decoder.decode(chunk, { stream: true })
  }).pipe(Effect.catchReason("SocketError", "SocketCloseError", () => Effect.void))
  const result = yield* Schema.decodeUnknownEffect(Response)(response.text)
  if (result.value === null) return 1
  yield* Stream.make(result.value + "\n").pipe(Stream.run(stdio.stdout({ endOnDone: false })))
  return 0
}).pipe(
  Effect.scoped,
  Effect.timeout("5 minutes"),
  Effect.orElseSucceed(() => 1),
)
