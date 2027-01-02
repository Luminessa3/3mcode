import { Effect, Option } from "effect"
import { Commands } from "../../commands/commands"
import { Runtime } from "../../framework/runtime"
import { Config } from "../../config"
import { resolveInteractiveStdin } from "../../mini-host"

type Input = Runtime.Input<typeof Commands.commands.edit>

// The built-in terminal editor, `3mcode edit <file>`. It is its own full-screen program, started the way the
// chat TUI is: the renderer, the user's theme, and the editor component from @opencode/tui/file-editor.
export default Runtime.handler(
  Commands.commands.edit,
  Effect.fn("cli.edit")(function* (input: Input) {
    if (!process.stdout.isTTY)
      return yield* Effect.fail(new Error("3mcode edit is a full-screen editor and needs a terminal"))
    const config = yield* Config.Service
    const raw = yield* config.get()
    // stdin may be a pipe when the editor is opened by another program; the terminal itself is used then.
    const interactive = resolveInteractiveStdin()
    yield* Effect.addFinalizer(() => Effect.sync(() => interactive.cleanup()))
    const { runEditor } = yield* Effect.promise(() => import("@opencode/tui/file-editor"))
    yield* Effect.promise(() =>
      runEditor({
        file: Option.getOrUndefined(input.file) ?? "",
        encoding: Option.getOrUndefined(input.encoding),
        readonly: input.readonly,
        wrap: input.wrap,
        theme: raw.theme as { name?: string; mode?: "dark" | "light" } | undefined,
        stdin: interactive.stdin,
      }),
    )
  }),
)
