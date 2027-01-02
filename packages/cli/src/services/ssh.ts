import { isCancel, password as askPassword, text } from "@clack/prompts"
import { Global } from "@opencode/util/global"
import { Effect } from "effect"
import { createHash, randomBytes } from "node:crypto"
import { createServer } from "node:net"
import path from "node:path"
import { helper as askpassHelper, listen as listenAskpass, type Prompt } from "../ssh-askpass"
import type { Carried } from "./setup"

// Working on another machine through SSH. One ssh session forwards a loopback port on this machine to the server on
// the remote host, which listens on loopback there and so is reachable only through the tunnel. The session's stdin is
// the lease on that connection: its first line carries the session password, and when it closes the session ends. The
// server itself stays on the remote host, so work in progress survives a closed terminal or a sleeping laptop and the
// next `3mcode ssh` attaches to it again. With `detach` off the server runs inside the session instead and exits with it.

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
  /** Removes what only the connection needed, such as a key written out for it. */
  readonly discard?: () => Promise<unknown>
  /** Whether ssh's prompts reach this terminal even without a saved password, so a run without one fails fast. */
  readonly prompts?: boolean
  /** The models and MCP servers the remote server offers, carried from this machine. */
  readonly setup?: Carried
  /** Whether the server stays on the remote host once this client disconnects; it does unless told otherwise. */
  readonly detach?: boolean
  /** The port the server listens on when it stays, on the loopback address of the remote host. */
  readonly serverPort?: number
  /** Seconds to wait for the remote server to report readiness. */
  readonly timeout: number
}

export type Session = {
  /** The server as reached through the tunnel: a loopback http URL with the server's password. */
  readonly url: string
  readonly password: string
  /** The directory the server works in, on the remote host: what `--dir` named, or the account's home there. */
  readonly directory?: string
  /** Ends the lease. A server that stays keeps running; one inside the session exits when it sees stdin close. */
  readonly stop: () => Promise<unknown>
}

/** Why `connect` gave up; `printed` when its reason was already echoed as part of ssh's output. */
export type Failure = Error & { readonly printed: boolean }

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
  const server = target.detach === false ? undefined : staying(target)
  const attempts = Effect.gen(function* () {
    let detail: string | undefined
    let printed = false
    // Ports of this machine that the remote host already listens on, as ssh reported them: a service there answers.
    const taken = new Set<number>()
    for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
      const remotePort = server?.port ?? randomPort()
      const localPort = yield* freePort
      const password = randomBytes(32).toString("base64url")
      askpass?.arm()
      const backward = (target.setup?.ports ?? []).filter((port) => !taken.has(port))
      const proc = Bun.spawn(
        [...argv(ssh, target, localPort, remotePort, backward, server?.command ?? within(target, remotePort))],
        {
          // The session's stdin is a pipe so the terminal stays free for the client that attaches later.
          stdin: "pipe",
          stdout: "pipe",
          stderr: "pipe",
          env: { ...process.env, ...askpass?.env },
        },
      )
      proc.stdin.write(password + "\n")
      // The setup follows as a second line: a server that stays always reads one and keeps it in a file for next
      // time; one inside the session reads it only when this machine has a setup to give.
      if (server || target.setup) proc.stdin.write((target.setup?.json ?? "{}") + "\n")
      proc.stdin.flush()
      const result = yield* ready(
        proc,
        {
          remotePort,
          answering: server ? (secret) => answering(`http://127.0.0.1:${localPort}`, secret) : undefined,
          log: server ? `${server.state}/log` : undefined,
        },
        target.timeout * 1000,
      )
      if (result.type === "ready")
        return {
          url: `http://127.0.0.1:${localPort}`,
          password: result.password ?? password,
          directory: result.directory,
          stop: () => finish(proc),
        } satisfies Session
      detail = result.detail
      printed = result.printed
      // Only trouble that goes away on its own is worth another try; everything else is the user's to fix.
      if (result.type === "taken") {
        for (const port of result.ports) taken.add(port)
        process.stderr.write(
          `  Port ${result.ports.join(", ")} is already in use on the remote host, so what answers there is used instead of this machine's.\n`,
        )
        continue
      }
      // A server that stays keeps its port, so one in use there is for the user to resolve.
      if (result.type === "port-in-use" && server) {
        detail = `${result.detail} Another service on the remote host uses port ${remotePort}; pass --server-port with a free one.`
        printed = false
        break
      }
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
    return yield* Effect.fail(Object.assign(new Error(detail ?? "The remote server did not start"), { printed }))
  })
  return yield* Effect.ensuring(
    attempts,
    Effect.promise(async () => {
      await askpass?.close()
      await target.discard?.()
    }),
  )
})

type Askpass = {
  readonly env: Record<string, string>
  /** Hands the saved password to the next ssh process to start; each one asks for it again. */
  readonly arm: () => void
  readonly close: () => Promise<void>
}

// A target with a saved password, or one that asks for it, gets a helper; plain hosts keep ssh's own prompts.
async function askpassFor(target: Target): Promise<Askpass | undefined> {
  const password = target.password
  if (password === undefined && !target.prompts) return undefined
  const saved = password === undefined ? undefined : savedPassword(target)
  let helper: Awaited<ReturnType<typeof askpassHelper>> | undefined
  try {
    helper = await askpassHelper()
    const listener = await listenAskpass((prompt) =>
      password !== undefined && saved?.answers(prompt) ? password : terminal(prompt),
    )
    return {
      env: {
        SSH_ASKPASS: helper.path,
        SSH_ASKPASS_REQUIRE: "force",
        // OpenSSH before 8.4 only uses askpass when a display is set; force covers the newer ones.
        DISPLAY: process.env.DISPLAY || "3mcode",
        OPENCODE_SSH_ASKPASS_PORT: String(listener.port),
        OPENCODE_SSH_ASKPASS_TOKEN: listener.token,
      },
      arm: () => saved?.arm(),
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

function argv(
  ssh: string,
  target: Target,
  localPort: number,
  remotePort: number,
  backward: readonly number[],
  command: string,
) {
  return [
    ssh,
    // No remote pty: the session only carries the port forwards and the server's stdio.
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
    // The remote host reaches this machine's model servers on the ports they have here.
    ...backward.flatMap((port) => ["-R", `127.0.0.1:${port}:127.0.0.1:${port}`]),
    ...(target.port === undefined ? [] : ["-p", String(target.port)]),
    ...(target.identity === undefined ? [] : ["-i", target.identity]),
    ...(target.jump === undefined ? [] : ["-J", target.jump]),
    ...Object.entries(target.options ?? {}).flatMap(([key, value]) => ["-o", `${key}=${value}`]),
    target.host,
    command,
  ]
}

type Fail = (message: string, code?: number) => string

// A server that stays on the remote host. It is found again by the directory it works in: its name there and, unless
// given, its port come from a hash of that path, so every later connection lands on the same one.
type Server = { readonly port: number; readonly state: string; readonly command: string }

function staying(target: Target): Server {
  const id = createHash("sha256").update(target.dir ?? "").digest("hex")
  const port =
    target.serverPort ??
    REMOTE_PORT_RANGE[0] +
      (Number.parseInt(id.slice(16, 24), 16) % (REMOTE_PORT_RANGE[1] - REMOTE_PORT_RANGE[0]))
  const name = id.slice(0, 16)
  const state = `\${XDG_DATA_HOME:-$HOME/.local/share}/3mcode/ssh/${name}`
  const fail: Fail = (message, code = 1) => `echo ${dq(message)} >&2; exit ${code}`
  // The server runs outside the session, with the kept setup as its config file and the kept password as its own.
  const start = (run: string) =>
    `OPENCODE_CONFIG="${state}/setup.json" OPENCODE_PASSWORD="$(cat "${state}/password")" ` +
    `OPENCODE_DISABLE_AUTOUPDATE=1 nohup sh -c ${dq(`exec ${run}`)} >"${state}/log" 2>&1 </dev/null & ` +
    `echo $! >"${state}/pid"`
  const body = [
    "umask 077",
    // The password this side wants the server to have, which it gets when it is first started, then the setup.
    "read -r WANTED",
    "read -r SETUP",
    ...into(target, fail),
    `mkdir -p "${state}" || { ${fail(`3mcode ssh: could not create ${state} on the remote host`)}; }`,
    // The server reloads its configuration when this file changes, so a key replaced here takes effect there.
    `printf "%s" "$SETUP" >"${state}/setup.json.part"`,
    `cmp -s "${state}/setup.json.part" "${state}/setup.json" 2>/dev/null || mv -f "${state}/setup.json.part" "${state}/setup.json"`,
    `rm -f "${state}/setup.json.part"`,
    `[ -f "${state}/port" ] || echo ${port} >"${state}/port"`,
    `[ -f "${state}/password" ] || printf "%s" "$WANTED" >"${state}/password"`,
    `[ -f "${state}/pid" ] && kill -0 "$(cat "${state}/pid")" 2>/dev/null || { ${finding(target, `serve --hostname 127.0.0.1 --port ${port}`, start, fail)}; }`,
    // What the client that attaches needs: where the server is, with which password, working in which directory.
    `printf "{\\"port\\":%s,\\"password\\":\\"%s\\",\\"directory\\":\\"%s\\"}\\n" "$(cat "${state}/port")" "$(cat "${state}/password")" "$PWD"`,
    // Holds the session until stdin closes, or until the server exits, when its log explains why. A background job
    // of a shell without job control reads /dev/null, so the original stdin is saved for it on another descriptor.
    "exec 3<&0",
    "cat <&3 >/dev/null & HOLD=$!",
    "exec 3<&-",
    `while kill -0 "$(cat "${state}/pid")" 2>/dev/null && kill -0 "$HOLD" 2>/dev/null; do sleep 1; done`,
    `kill "$HOLD" 2>/dev/null`,
    `kill -0 "$(cat "${state}/pid")" 2>/dev/null || { tail -n 20 "${state}/log" >&2; exit 1; }`,
  ].join("; ")
  return { port, state: `~/.local/share/3mcode/ssh/${name}`, command: `sh -c '${body}'` }
}
/**
 * The remote command for a server inside the session. `sh -c` keeps it independent of the login shell sshd picks; the
 * script holds no single quote, so every shell passes the quoted body through unchanged. The first line of stdin is the
 * server's password, which keeps it out of the remote host's process list, and when this machine supplies the setup,
 * the second is its configuration. `--stdio` keeps the server alive until stdin closes.
 */
function within(target: Target, remotePort: number) {
  const fail: Fail = (message, code = 127) => `echo ${dq(message)} >&2; exit ${code}`
  const body = [
    "read -r OPENCODE_PASSWORD",
    ...(target.setup ? ["read -r OPENCODE_CONFIG_CONTENT", "export OPENCODE_CONFIG_CONTENT"] : []),
    "export OPENCODE_PASSWORD",
    "export OPENCODE_DISABLE_AUTOUPDATE=1",
    ...into(target, fail),
    // Where the server works, for the client that attaches: its own directory is not on that host.
    `printf "{\\"directory\\":\\"%s\\"}\\n" "$PWD"`,
    finding(target, `serve --stdio --hostname 127.0.0.1 --port ${remotePort}`, (run) => `exec ${run}`, fail),
  ].join("; ")
  return `sh -c '${body}'`
}
// Changes into the requested directory, or stops with the reason: the server works in the directory it starts in.
function into(target: Target, fail: Fail) {
  if (!target.dir) return []
  return [`cd ${dq(target.dir)} 2>/dev/null || { ${fail(`3mcode ssh: directory ${target.dir} does not exist on the remote host`, 1)}; }`]
}

// The server command on the remote host, as an `if` that takes the first candidate it finds: `3mcode` or `opencode`
// on the PATH ssh sessions get; failing that, as the login shell finds it, since nvm, fnm and friends install into a
// shell profile that a plain ssh session never loads; failing that, with nvm loaded by hand, because Debian's default
// .bashrc returns before it for any shell that is not interactive. `use` turns what runs the server into an arm.
function finding(target: Target, flags: string, use: (run: string) => string, fail: Fail) {
  const commands = target.command === undefined ? ["3mcode", "opencode"] : [target.command]
  const detect = (command: string) => `command -v ${command} >/dev/null 2>&1`
  const into = target.dir ? `cd ${dq(target.dir)} && ` : ""
  const viaLogin = (command: string) => `bash -lc ${dq(`${into}exec ${command} ${flags}`)}`
  const viaNvm = (command: string) =>
    `bash -c ${dq(`. "$HOME/.nvm/nvm.sh" >/dev/null 2>&1; ${into}exec ${command} ${flags}`)}`
  const arms: readonly (readonly [test: string, run: string])[] =
    target.command === undefined
      ? [
          ...commands.map((command) => [detect(command), `${command} ${flags}`] as const),
          ...commands.map((command) => [`bash -lc ${dq(detect(command))} >/dev/null 2>&1`, viaLogin(command)] as const),
          ...commands.map((command) =>
            [`bash -c ${dq(`. "$HOME/.nvm/nvm.sh" >/dev/null 2>&1 && ${detect(command)}`)} >/dev/null 2>&1`, viaNvm(command)] as const,
          ),
        ]
      : [["true", `${target.command} ${flags}`]]
  return [
    ...arms.map(([test, run], index) => `${index === 0 ? "if" : "elif"} ${test}; then ${use(run)}`),
    `else ${fail("3mcode ssh: 3mcode is not installed on this host, or not on the PATH ssh sessions get. Install it with npm install -g @sam03/3mcode, or pass --command <path>")}`,
    "fi",
  ].join("; ")
}

/** Double quotes for a POSIX shell: the one form that works inside the single-quoted remote script. */
function dq(value: string) {
  return `"${value.replaceAll(/[\\"$`]/g, "\\$&")}"`
}
type Ready =
  | { readonly type: "ready"; readonly password?: string; readonly directory?: string }
  // Every other kind carries ssh's last output line as the reason, and `printed` says whether it was echoed already.
  // "dropped" is the session closed before the server started, which sshd does when a prompt went unanswered past
  // LoginGraceTime; "refused" is OpenSSH 9.8+ refusing an address for a while after that, during the banner exchange.
  | {
      readonly type: "port-in-use" | "dropped" | "refused" | "failed"
      readonly detail: string
      readonly printed: boolean
    }
  // The remote host already listens on these ports of this machine that the connection was to bring across.
  | { readonly type: "taken"; readonly ports: readonly number[]; readonly detail: string; readonly printed: boolean }
type Plan = {
  readonly remotePort: number
  /** For a server that stays: whether it answers through the tunnel yet with the password the remote host announced. */
  readonly answering?: (password: string) => Promise<boolean>
  /** Where on the remote host that server keeps its log, for the message when it never answers. */
  readonly log?: string
}

// Waits for the server, echoing ssh's stderr so prompts and errors reach the user as they happen.
const ready = Effect.fn("cli.ssh.ready")((proc: Proc, plan: Plan, timeout: number) =>
  Effect.promise(() => waitReady(proc, plan, timeout)),
)

async function waitReady(proc: Proc, plan: Plan, timeout: number): Promise<Ready> {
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
    const place = announced(stdout, "directory")?.directory
    const directory = typeof place === "string" ? place : undefined
    if (plan.answering === undefined) {
      const url = announced(stdout, "url")?.url
      if (typeof url === "string") {
        // The forward only reaches the server when it bound the port this session asked for.
        if (new URL(url).port === String(plan.remotePort)) return { type: "ready", directory } satisfies Ready
        return {
          type: "failed",
          detail: `The remote server listened on ${url} instead of port ${plan.remotePort}`,
          printed: false,
        } satisfies Ready
      }
    } else {
      const kept = announced(stdout, "port", "password")
      if (typeof kept?.port === "number" && kept.port !== plan.remotePort)
        return {
          type: "failed",
          detail: `The server already kept for that directory on the remote host listens on port ${kept.port}, not ${plan.remotePort}; pass --server-port ${kept.port}`,
          printed: false,
        } satisfies Ready
      if (typeof kept?.password === "string" && (await plan.answering(kept.password)))
        return { type: "ready", password: kept.password, directory } satisfies Ready
    }
    if (proc.exitCode !== null) {
      await Promise.allSettled(readers)
      const last = lastLine()
      const printed = stderr.trim().length > 0
      const ports = [...stderr.matchAll(/remote port forwarding failed for listen port (\d+)/g)].map((match) => Number(match[1]))
      const type =
        ports.length > 0
          ? "taken"
          : /EADDRINUSE|already in use|cannot bind|bind\[\S+\]:/i.test(stderr)
            ? "port-in-use"
            : /^Connection closed by /.test(last)
              ? "dropped"
              : /^(?:kex_exchange_identification|banner exchange): /.test(last)
                ? "refused"
                : "failed"
      if (type === "taken") return { type, ports, detail: last.slice(0, 400), printed } satisfies Ready
      return { type, detail: last.slice(0, 400), printed } satisfies Ready
    }
    if (Date.now() > deadline) {
      await finish(proc)
      return {
        type: "failed",
        printed: false,
        detail: plan.log
          ? `The remote server did not answer within ${timeout / 1000}s; the end of its log is in ${plan.log} on the remote host.`
          : `The remote server did not start within ${timeout / 1000}s. ${lastLine()}`,
      } satisfies Ready
    }
    await Bun.sleep(plan.answering ? 250 : 50)
  }
}

// The first line of the session that is JSON with every one of `keys`, as the remote host announces it.
function announced(stdout: string, ...keys: string[]) {
  for (const line of stdout.split(/\r?\n/)) {
    if (!line.startsWith("{")) continue
    try {
      const value: unknown = JSON.parse(line)
      if (typeof value === "object" && value !== null && keys.every((key) => key in value))
        return value as Record<string, unknown>
    } catch {
      // Some other brace-led line; keep looking.
    }
  }
  return undefined
}

// Whether the server behind the tunnel answers yet with the password the remote host announced for it.
const answering = (url: string, password: string) =>
  fetch(`${url}/api/info`, {
    headers: { Authorization: `Basic ${Buffer.from(`opencode:${password}`).toString("base64")}` },
    signal: AbortSignal.timeout(2000),
  }).then(
    (response) => response.ok,
    () => false,
  )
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
  return typeof value === "object" && value !== null && "host" in value && typeof value.host === "string"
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
