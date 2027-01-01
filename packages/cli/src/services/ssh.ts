import { isCancel, password as askPassword, text } from "@clack/prompts"
import { Global } from "@opencode/util/global"
import { Effect } from "effect"
import { randomBytes } from "node:crypto"
import { createServer } from "node:net"
import path from "node:path"
import { helper as askpassHelper, listen as listenAskpass, type Prompt } from "../ssh-askpass"

// Working on another machine through SSH. One ssh session does everything: it forwards a loopback port on this
// machine to the remote server and runs `3mcode serve --stdio` on the remote host, bound to loopback there, so the
// server is reachable only through the tunnel. The session's stdin carries the server password as its first line and
// then stays open as the server's ownership lease: when the session ends, the server exits on its own.

export type Target = {
  /** `[user@]host`, exactly as ssh takes it. */
  readonly host: string
  readonly port?: number
  readonly dir?: string
  readonly identity?: string
  readonly jump?: string
  /** Extra `-o` options in `key=value` form. */
  readonly options?: Readonly<Record<string, string>>
  /** The 3mcode command on the remote host, when `3mcode`/`opencode` are not on the PATH ssh sessions get. */
  readonly command?: string
  /** A saved SSH login password, handed to ssh through an askpass helper instead of a terminal prompt. */
  readonly password?: string
  /** Seconds to wait for the remote server to report readiness. */
  readonly timeout: number
}

export type Session = {
  /** The server as reached through the tunnel: a loopback http URL with a per-session password. */
  readonly url: string
  readonly password: string
  /** Ends the lease; the remote server exits when it sees stdin close. */
  readonly stop: () => Promise<unknown>
}

export type Recent = { readonly host: string; readonly port?: number; readonly dir?: string }

type Proc = Bun.Subprocess<"pipe", "pipe", "pipe">

const ATTEMPTS = 3
const REMOTE_PORT_RANGE: readonly [number, number] = [20000, 60000]
// sshd's per-source penalty for a session that outlived its LoginGraceTime (OpenSSH 9.8+).
const PENALTY_WAIT = 25_000

export const executable = Effect.fn("cli.ssh.executable")(function* () {
  const found = Bun.which(process.env.OPENCODE_SSH ?? "ssh")
  if (!found)
    return yield* Effect.fail(
      new Error(`${process.env.OPENCODE_SSH ?? "ssh"} was not found; install an OpenSSH client or set OPENCODE_SSH`),
    )
  return found
})

export const connect = Effect.fn("cli.ssh.connect")(function* (target: Target) {
  const ssh = yield* executable()
  const askpass = yield* Effect.promise(() => askpassFor(target))
  const attempts = Effect.gen(function* () {
    let detail: string | undefined
    for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
      const remotePort = randomPort()
      const localPort = yield* freePort
      const password = randomBytes(32).toString("base64url")
      askpass?.arm()
      const proc = Bun.spawn([...argv(ssh, target, localPort, remotePort)], {
        // The session's stdin is a pipe so the terminal stays free for the client that attaches later.
        stdin: "pipe",
        stdout: "pipe",
        stderr: "pipe",
        env: { ...process.env, ...askpass?.env },
      })
      proc.stdin.write(password + "\n")
      proc.stdin.flush()
      const result = yield* ready(proc, remotePort, target.timeout * 1000)
      if (result.type === "ready")
        return {
          url: `http://127.0.0.1:${localPort}`,
          password,
          stop: () => finish(proc),
        } satisfies Session
      detail = result.detail
      // Only trouble that goes away on its own is worth another try; everything else is the user's to fix.
      if (result.type === "port-in-use") continue
      if (result.type === "dropped" && attempt < ATTEMPTS) {
        process.stderr.write(
          "The server closed the connection, which it does when a prompt goes unanswered for too long; connecting again...\n",
        )
        continue
      }
      if (result.type === "refused" && attempt < ATTEMPTS) {
        process.stderr.write(
          `The server is refusing connections from this address for a moment; retrying in ${PENALTY_WAIT / 1000}s...\n`,
        )
        yield* Effect.sleep(PENALTY_WAIT)
        continue
      }
      break
    }
    return yield* Effect.fail(new Error(detail ?? "The remote server did not start"))
  })
  return yield* Effect.ensuring(attempts, Effect.promise(() => askpass?.close() ?? Promise.resolve()))
})

type Askpass = {
  readonly env: Record<string, string>
  /** Hands the saved password to the next ssh process to start; each one asks for it again. */
  readonly arm: () => void
  readonly close: () => Promise<void>
}

// Only a target with a saved password gets a helper, so plain hosts keep ssh's own terminal prompts.
async function askpassFor(target: Target): Promise<Askpass | undefined> {
  const password = target.password
  if (password === undefined) return undefined
  const saved = savedPassword(target)
  let helper: Awaited<ReturnType<typeof askpassHelper>> | undefined
  try {
    helper = await askpassHelper()
    const listener = await listenAskpass((prompt) => (saved.answers(prompt) ? password : terminal(prompt)))
    return {
      env: {
        SSH_ASKPASS: helper.path,
        SSH_ASKPASS_REQUIRE: "force",
        // OpenSSH before 8.4 only uses askpass when a display is set; force covers the newer ones.
        DISPLAY: process.env.DISPLAY || "3mcode",
        OPENCODE_SSH_ASKPASS_PORT: String(listener.port),
        OPENCODE_SSH_ASKPASS_TOKEN: listener.token,
      },
      arm: saved.arm,
      close: async () => {
        await listener.close().catch(() => {})
        await helper?.cleanup().catch(() => {})
      },
    }
  } catch {
    await helper?.cleanup().catch(() => {})
    return undefined
  }
}

/**
 * Whether the saved password of `target` answers a prompt, as the askpass helper delivers it. ssh names the account
 * it asks for, and a jump host is reached by a second ssh process sharing the helper that asks for the jump account
 * first, so the password only goes to a prompt naming this one. A prompt that names no account, such as a
 * keyboard-interactive one, qualifies only while there is no jump host to mistake it for. Each ssh process gets the
 * password once: a wrong one is then retyped by hand instead of being sent until the server locks this address out.
 */
export function savedPassword(target: Target) {
  const account = /^([^@]+)@(.+)$/.exec(target.host)
  const own = account === null ? undefined : `${account[1]}@${account[2]}'s password: `
  let armed = true
  return {
    answers: (prompt: Prompt) => {
      const named = own !== undefined && prompt.text.startsWith(own)
      if (armed && !prompt.confirm && (named || (target.jump === undefined && /password/i.test(prompt.text)))) {
        armed = false
        return true
      }
      return false
    },
    arm: () => {
      armed = true
    },
  }
}

// Asks at the terminal, as ssh itself would without a helper.
async function terminal(prompt: Prompt): Promise<string | null> {
  const message = prompt.text.trim()
  if (!message || !process.stdin.isTTY || !process.stdout.isTTY) return null
  const hostKey = /authenticity of host/i.test(message)
  const yesNo = prompt.confirm || /\(yes\/no|type ['"]?yes['"]?,\s*['"]?no/i.test(message) || hostKey
  // The helper of a source checkout on Windows carries a single line of each prompt, and ssh's host key question
  // spans four; its fingerprint is in the lines that do not arrive.
  const asked =
    hostKey && !/\(yes\/no/i.test(message) ? `${message} (yes/no; the key fingerprint did not reach this prompt)` : message
  const answer = yesNo ? await text({ message: asked }) : await askPassword({ message })
  if (isCancel(answer)) return null
  return typeof answer === "string" ? answer : null
}

function argv(ssh: string, target: Target, localPort: number, remotePort: number) {
  return [
    ssh,
    // No remote pty: the session only carries the port forward and the server's stdio.
    "-T",
    "-o",
    "ExitOnForwardFailure=yes",
    // Notice a dead connection instead of leaving a client waiting on a tunnel nobody answers.
    "-o",
    "ServerAliveInterval=30",
    "-o",
    "ServerAliveCountMax=3",
    "-L",
    `127.0.0.1:${localPort}:127.0.0.1:${remotePort}`,
    ...(target.port === undefined ? [] : ["-p", String(target.port)]),
    ...(target.identity === undefined ? [] : ["-i", target.identity]),
    ...(target.jump === undefined ? [] : ["-J", target.jump]),
    ...Object.entries(target.options ?? {}).flatMap(([key, value]) => ["-o", `${key}=${value}`]),
    target.host,
    script(target, remotePort),
  ]
}

/**
 * The remote command. `sh -c` keeps it independent of the login shell sshd picks; the script holds no single quote,
 * so every shell passes the quoted body through unchanged. The first line of stdin is the password, which keeps it
 * out of the remote host's process list; `--stdio` keeps the server alive until stdin closes.
 */
function script(target: Target, remotePort: number) {
  const flags = `serve --stdio --hostname 127.0.0.1 --port ${remotePort}`
  const fail = (message: string, code = 127) => `echo ${dq(message)} >&2; exit ${code}`
  const login = (command: string) =>
    `bash -lc ${dq(`${target.dir ? `cd ${dq(target.dir)} && ` : ""}exec ${command} ${flags}`)}`
  const detect = (command: string) => `command -v ${command} >/dev/null 2>&1`
  const body = [
    "read -r OPENCODE_PASSWORD",
    "export OPENCODE_PASSWORD",
    "export OPENCODE_DISABLE_AUTOUPDATE=1",
    ...(target.dir
      ? [
          `cd ${dq(target.dir)} || { ${fail(`3mcode ssh: directory ${target.dir} does not exist on the remote host`, 1)}; }`,
        ]
      : []),
    ...(target.command
      ? [`exec ${target.command} ${flags}`]
      : [
          `if ${detect("3mcode")}; then exec 3mcode ${flags}`,
          `elif ${detect("opencode")}; then exec opencode ${flags}`,
          // nvm, fnm and friends often install into a shell profile that a plain ssh session never loads.
          `elif bash -lc ${dq(detect("3mcode"))} >/dev/null 2>&1; then ${login("3mcode")}`,
          `elif bash -lc ${dq(detect("opencode"))} >/dev/null 2>&1; then ${login("opencode")}`,
          `else ${fail("3mcode ssh: 3mcode is not installed on this host, or not on the PATH ssh sessions get. Install it with npm install -g @sam03/3mcode, or pass --command <path>")}`,
          "fi",
        ]),
  ].join("; ")
  return `sh -c '${body}'`
}

/** Double quotes for a POSIX shell: the one form that works inside the single-quoted remote script. */
function dq(value: string) {
  return `"${value.replaceAll(/[\\"$`]/g, "\\$&")}"`
}

type Ready =
  | { readonly type: "ready" }
  | { readonly type: "port-in-use"; readonly detail: string }
  // The server closed the session before the remote server started, which sshd does when a prompt went unanswered
  // past LoginGraceTime; a host key confirmed just before is trusted by then, so the next attempt does not stop to ask.
  | { readonly type: "dropped"; readonly detail: string }
  // OpenSSH 9.8+ refuses an address for a while after such a disconnect, closing it during the banner exchange.
  | { readonly type: "refused"; readonly detail: string }
  | { readonly type: "failed"; readonly detail: string }

// Waits for the server's ready line, echoing ssh's stderr so prompts and errors reach the user as they happen.
const ready = Effect.fn("cli.ssh.ready")((proc: Proc, remotePort: number, timeout: number) =>
  Effect.promise(() => waitReady(proc, remotePort, timeout)),
)

async function waitReady(proc: Proc, remotePort: number, timeout: number): Promise<Ready> {
  const decoder = new TextDecoder()
  let stdout = ""
  let stderr = ""
  const lastLine = () => stderr.trim().split(/\r?\n/).filter(Boolean).at(-1) ?? "ssh exited before the server started"
  const readers = [
    (async () => {
      for await (const chunk of proc.stdout) stdout += decoder.decode(chunk, { stream: true })
    })(),
    (async () => {
      for await (const chunk of proc.stderr) {
        const text = decoder.decode(chunk, { stream: true })
        stderr += text
        process.stderr.write(text)
      }
    })(),
  ]
  const deadline = Date.now() + timeout
  while (true) {
    const url = readyURL(stdout)
    if (url) {
      // The forward only reaches the server when it bound the port this session asked for.
      if (new URL(url).port === String(remotePort)) return { type: "ready" } satisfies Ready
      return {
        type: "failed",
        detail: `The remote server listened on ${url} instead of port ${remotePort}`,
      } satisfies Ready
    }
    if (proc.exitCode !== null) {
      await Promise.allSettled(readers)
      const last = lastLine()
      const type = /EADDRINUSE|already in use|cannot bind|bind\[\S+\]:/i.test(stderr)
        ? "port-in-use"
        : /^Connection closed by /.test(last)
          ? "dropped"
          : /^(?:kex_exchange_identification|banner exchange): /.test(last)
            ? "refused"
            : "failed"
      return { type, detail: last.slice(0, 400) } satisfies Ready
    }
    if (Date.now() > deadline) {
      await finish(proc)
      return {
        type: "failed",
        detail: `The remote server did not start within ${timeout / 1000}s. ${lastLine()}`,
      } satisfies Ready
    }
    await Bun.sleep(50)
  }
}

function readyURL(stdout: string) {
  for (const line of stdout.split(/\r?\n/)) {
    if (!line.startsWith("{")) continue
    try {
      const url = JSON.parse(line).url
      if (typeof url === "string") return url
    } catch {
      // Some other brace-led line; keep looking.
    }
  }
  return undefined
}

// Ends the lease and gives ssh a moment to exit on its own before it is killed.
async function finish(proc: Proc) {
  proc.stdin.end()
  const exited = await Promise.race([proc.exited, Bun.sleep(5000).then(() => undefined)])
  if (exited === undefined) proc.kill()
  return proc.exited
}

const freePort = Effect.promise(async () => {
  const server = createServer()
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject)
    server.listen(0, "127.0.0.1", resolve)
  })
  const address = server.address()
  const port = typeof address === "object" && address !== null ? address.port : undefined
  if (port === undefined) throw new Error("Could not reserve a local port for the tunnel")
  await new Promise<void>((resolve) => server.close(() => resolve()))
  return port
})

function randomPort() {
  const [min, max] = REMOTE_PORT_RANGE
  return min + Math.floor(Math.random() * (max - min))
}

function isRecent(value: unknown): value is Recent {
  return typeof value === "object" && value !== null && typeof Reflect.get(value, "host") === "string"
}

/** Recent targets, newest first, for `3mcode ssh` without a host. */
const recentFile = Effect.fn("cli.ssh.recent.file")(function* () {
  const global = yield* Global.Service
  return path.join(global.data, "ssh-hosts.json")
})

const recentList = Effect.fn("cli.ssh.recent.list")(function* () {
  const file = yield* recentFile()
  // No file yet is the first run, not an error.
  const parsed: unknown = yield* Effect.tryPromise(() => Bun.file(file).json()).pipe(Effect.orElseSucceed(() => []))
  return Array.isArray(parsed) ? parsed.filter(isRecent) : []
})

const recentRemember = Effect.fn("cli.ssh.recent.remember")(function* (target: Target) {
  const file = yield* recentFile()
  const entry: Recent = { host: target.host, port: target.port, dir: target.dir }
  const others = (yield* recentList()).filter((item) => item.host !== target.host || item.dir !== target.dir)
  yield* Effect.promise(() => Bun.write(file, JSON.stringify([entry, ...others].slice(0, 20), null, 2)))
})

export const recent = { list: recentList, remember: recentRemember }

export * as Ssh from "./ssh"
