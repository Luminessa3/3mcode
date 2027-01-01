import { cancel, isCancel, select, text } from "@clack/prompts"
import { Effect, Option } from "effect"
import { mkdtemp, rm } from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { Commands } from "../../commands/commands"
import { Runtime } from "../../framework/runtime"
import { Ssh, type Recent, type Target } from "../../services/ssh"
import { selfCommand } from "../../util/process"

type Input = Runtime.Input<typeof Commands.commands.ssh>

export default Runtime.handler(
  Commands.commands.ssh,
  Effect.fn("cli.ssh")(function* (input) {
    // The CLI framework strands `--` operands, so the attached client's arguments come straight from argv.
    const dash = process.argv.indexOf("--")
    const passthrough = dash === -1 ? [...input.args] : process.argv.slice(dash + 1)
    const target = yield* resolve(input, passthrough.length > 0)
    if (!target) return
    process.stderr.write(`Connecting to ${target.host}${target.dir ? ` in ${target.dir}` : ""}...\n`)
    const session = yield* Ssh.connect(target)
    yield* Effect.addFinalizer(() => Effect.promise(() => session.stop()))
    yield* Ssh.recent.remember(target)
    // The attached client starts in a directory the remote host does not have: the TUI first probes the server
    // with its working directory and falls back to the server's own location, which is the remote directory the
    // server started in. A compiled binary gets a scratch directory; a source checkout must keep the working
    // directory, where the bunfig that loads the JSX preload is read from.
    const self = selfCommand()
    const runtime = path.basename(self[0]!, path.extname(self[0]!)).toLowerCase()
    const scratch = ["bun", "node", "nodejs"].includes(runtime)
      ? process.cwd()
      : yield* Effect.promise(() => mkdtemp(path.join(os.tmpdir(), "3mcode-ssh-")))
    if (scratch !== process.cwd())
      yield* Effect.addFinalizer(() => Effect.promise(() => rm(scratch, { recursive: true, force: true })))
    const child = Bun.spawn([...self, "--server", session.url, ...passthrough], {
      cwd: scratch,
      env: { ...process.env, OPENCODE_PASSWORD: session.password },
      stdin: "inherit",
      stdout: "inherit",
      stderr: "inherit",
    })
    process.exitCode = yield* Effect.promise(() => child.exited)
  }),
)

const resolve = Effect.fn("cli.ssh.resolve")(function* (input: Input, attached: boolean) {
  const host = Option.getOrUndefined(input.target)?.trim()
  const base = {
    port: Option.getOrUndefined(input.port),
    dir: Option.getOrUndefined(input.dir)?.trim() || undefined,
    identity: Option.getOrUndefined(input.identity),
    jump: Option.getOrUndefined(input.jump),
    options: Option.getOrUndefined(input.option),
    command: Option.getOrUndefined(input.command)?.trim() || undefined,
    timeout: input.timeout,
  }
  if (host) return { ...base, host } satisfies Target
  // Without a host, pick one. That needs a terminal; a script must say which machine it means.
  if (!process.stdin.isTTY)
    return yield* Effect.fail(new Error("Pass [user@]host, or run 3mcode ssh in a terminal to pick one"))
  const recent = yield* Ssh.recent.list()
  const choice = yield* Effect.promise(() =>
    select<Recent | "new">({
      message: "Where do you want to work?",
      options: [
        ...recent.map((item) => ({
          value: item satisfies Recent,
          label: item.dir ? `${item.host}  ${item.dir}` : item.host,
          hint: item.port ? `port ${item.port}` : "",
        })),
        { value: "new" satisfies "new", label: "Another host", hint: "user@host" },
      ],
    }),
  )
  if (isCancel(choice)) return cancel("Cancelled")
  if (choice !== "new")
    return { ...base, host: choice.host, port: base.port ?? choice.port, dir: base.dir ?? choice.dir } satisfies Target
  const entered = yield* Effect.promise(() =>
    text({
      message: "Host to work on",
      placeholder: "user@host",
      validate: (value = "") => (value.trim() ? undefined : "Enter user@host"),
    }),
  )
  if (isCancel(entered)) return cancel("Cancelled")
  const directory =
    base.dir ??
    (yield* Effect.promise(() =>
      text({ message: "Directory on that host", placeholder: "empty = the SSH home directory" }),
    ))
  if (isCancel(directory)) return cancel("Cancelled")
  if (attached) process.stderr.write("Arguments after -- apply to the attached 3mcode, not to this prompt.\n")
  return { ...base, host: entered.trim(), dir: directory.trim() || undefined } satisfies Target
})