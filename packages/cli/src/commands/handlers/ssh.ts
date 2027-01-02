import { cancel, isCancel, select, text } from "@clack/prompts"
import { Effect, Option } from "effect"
import { mkdtemp, rm } from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { Commands } from "../../commands/commands"
import { Runtime } from "../../framework/runtime"
import { Bitvise } from "../../services/bitvise"
import { Setup } from "../../services/setup"
import { Ssh, type Failure, type Recent, type Target } from "../../services/ssh"
import { selfCommand } from "../../util/process"

type Input = Runtime.Input<typeof Commands.commands.ssh>
type Options = Omit<Target, "host">

const run = Effect.fn("cli.ssh.run")(function* (input: Input) {
    // The CLI framework strands `--` operands, so the attached client's arguments come straight from argv.
    const dash = process.argv.indexOf("--")
    const passthrough = dash === -1 ? [...input.args] : process.argv.slice(dash + 1)
    const target = yield* resolve(input, passthrough.length > 0)
    if (!target) return
    // The agent works elsewhere but keeps this machine's models and MCP servers, unless told to use the remote host's own.
    const setup = input.remoteConfig ? undefined : yield* Setup.local()
    process.stderr.write(`Connecting to ${target.host}${target.dir ? ` in ${target.dir}` : ""}...\n`)
    if (setup?.providers.length)
      process.stderr.write(
        `  Models come from this machine: ${setup.providers.join(", ")}${
          setup.local.length ? ` (${setup.local.join(", ")} run here and are reached through the connection)` : ""
        }.\n`,
      )
    if (setup?.mcp.length) process.stderr.write(`  MCP servers come from this machine: ${setup.mcp.join(", ")}.\n`)
    if (input.detach)
      process.stderr.write(
        "  The server stays on the remote host when this terminal disconnects; the next 3mcode ssh attaches to it again.\n",
      )
    const session = yield* Ssh.connect({
      ...target,
      setup,
      detach: input.detach,
      serverPort: Option.getOrUndefined(input.serverPort),
    })
    yield* Effect.addFinalizer(() => Effect.promise(() => session.stop()))
    yield* Ssh.recent.remember(target)
    // The attached client works in the remote directory, which OPENCODE_DIRECTORY hands it; its own working
    // directory only has to be somewhere it can start from. A compiled binary gets a scratch directory for that, so
    // nothing it writes lands in the user's project; a source checkout must keep the working directory, where the
    // bunfig that loads the JSX preload is read from.
    const self = selfCommand()
    const runtime = path.basename(self[0]!, path.extname(self[0]!)).toLowerCase()
    const scratch = ["bun", "node", "nodejs"].includes(runtime)
      ? process.cwd()
      : yield* Effect.promise(() => mkdtemp(path.join(os.tmpdir(), "3mcode-ssh-")))
    if (scratch !== process.cwd())
      yield* Effect.addFinalizer(() => Effect.promise(() => rm(scratch, { recursive: true, force: true })))
    const child = Bun.spawn([...self, "--server", session.url, ...passthrough], {
      cwd: scratch,
      env: {
        ...process.env,
        OPENCODE_PASSWORD: session.password,
        // The server's directory is on another machine; a client that assumes its own would not find it there.
        ...(session.directory ? { OPENCODE_DIRECTORY: session.directory } : {}),
      },
      stdin: "inherit",
      stdout: "inherit",
      stderr: "inherit",
    })
    process.exitCode = yield* Effect.promise(() => child.exited)
})

// The reason a failed run is for the person at the terminal, not a stack to trace: it is said once, unless ssh's
// output, echoed as it arrived, already ended with it.
export default Runtime.handler(
  Commands.commands.ssh,
  Effect.fn("cli.ssh")((input: Input) =>
    run(input).pipe(
      Effect.catch((error) =>
        Effect.sync(() => {
          if (!(error instanceof Error && (error as Failure).printed))
            process.stderr.write((error instanceof Error ? error.message : String(error)) + "\n")
          process.exitCode = 1
        }),
      ),
    ),
  ),
)

const resolve = Effect.fn("cli.ssh.resolve")(function* (input: Input, attached: boolean) {
  const host = Option.getOrUndefined(input.target)?.trim()
  const options: Options = {
    port: Option.getOrUndefined(input.port),
    dir: Option.getOrUndefined(input.dir)?.trim() || undefined,
    identity: Option.getOrUndefined(input.identity),
    jump: Option.getOrUndefined(input.jump),
    options: Option.getOrUndefined(input.option),
    command: Option.getOrUndefined(input.command)?.trim() || undefined,
    timeout: input.timeout,
  }
  if (host && Bitvise.isProfile(host)) return yield* profile(host, options)
  if (host) return { ...options, host } satisfies Target
  // Without a host, pick one. That needs a terminal; a script must say which machine it means.
  if (!process.stdin.isTTY)
    return yield* Effect.fail(
      new Error("Pass [user@]host or a .tlp profile, or run 3mcode ssh in a terminal to pick one"),
    )
  const recent = yield* Ssh.recent.list()
  const choice = yield* Effect.promise(() =>
    select<Recent | "new" | "profile">({
      message: "Where do you want to work?",
      options: [
        ...recent.map((item) => ({
          value: item satisfies Recent,
          label: item.dir ? `${item.host}  ${item.dir}` : item.host,
          hint: item.port ? `port ${item.port}` : "",
        })),
        { value: "profile" satisfies "profile", label: "Bitvise profile", hint: "a .tlp file" },
        { value: "new" satisfies "new", label: "Another host", hint: "user@host" },
      ],
    }),
  )
  if (isCancel(choice)) return cancel("Cancelled")
  if (choice === "profile") {
    const entered = yield* Effect.promise(() =>
      text({
        message: "Bitvise profile",
        placeholder: path.join(os.homedir(), "Documents", "server.tlp"),
        validate: (value = "") => {
          const file = value.trim()
          if (!file) return "Enter the path to a .tlp profile"
          return Bitvise.isProfile(file) ? undefined : "A Bitvise profile ends with .tlp"
        },
      }),
    )
    if (isCancel(entered)) return cancel("Cancelled")
    return yield* profile(entered.trim(), options)
  }
  if (choice !== "new")
    return {
      ...options,
      host: choice.host,
      port: options.port ?? choice.port,
      dir: options.dir ?? choice.dir,
    } satisfies Target
  const entered = yield* Effect.promise(() =>
    text({
      message: "Host to work on",
      placeholder: "user@host",
      validate: (value = "") => (value.trim() ? undefined : "Enter user@host"),
    }),
  )
  if (isCancel(entered)) return cancel("Cancelled")
  const directory =
    options.dir ??
    (yield* Effect.promise(() =>
      text({ message: "Directory on that host", placeholder: "empty = the SSH home directory" }),
    ))
  if (isCancel(directory)) return cancel("Cancelled")
  if (attached) process.stderr.write("Arguments after -- apply to the attached 3mcode, not to this prompt.\n")
  return { ...options, host: entered.trim(), dir: directory.trim() || undefined } satisfies Target
})

// A Bitvise profile supplies the machine and account; flags given on the command line still win over it.
const profile = Effect.fn("cli.ssh.profile")(function* (file: string, options: Options) {
  const parsed = yield* Bitvise.read(file.replace(/^~(?=$|[\\/])/, os.homedir()))
  const account = [parsed.username, parsed.host].filter(Boolean).join("@")
  process.stderr.write(`${file}\n  ${parsed.version}: ${account}${parsed.port ? ` port ${parsed.port}` : ""}\n`)
  if (parsed.secret) process.stderr.write("  Using the saved password.\n")
  else if (parsed.password)
    process.stderr.write("  The saved password uses an encryption this 3mcode cannot open; ssh asks for it instead.\n")
  const key = parsed.clientKey
  if (key && parsed.discard)
    process.stderr.write(`  Using Bitvise's global keypair ${key.index} as the client key.\n`)
  else if (parsed.keyError) process.stderr.write(`  ${parsed.keyError}; ssh uses its own keys instead.\n`)
  else if (key)
    process.stderr.write(
      `  The profile keeps its client key ${key.index} in Bitvise's own format; ssh uses its own keys instead.\n`,
    )
  if (parsed.unreadable)
    process.stderr.write(
      `  The profile's keypair ${parsed.unreadable} is not in OpenSSH format; export it and pass -i.\n`,
    )
  return {
    ...options,
    host: account,
    port: options.port ?? parsed.port,
    identity: options.identity ?? parsed.identity,
    password: options.password ?? parsed.secret,
    discard: parsed.discard,
    prompts: true,
  } satisfies Target
})
