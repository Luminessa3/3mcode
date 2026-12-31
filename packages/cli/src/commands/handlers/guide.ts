import { EOL } from "node:os"
import { Effect, Option } from "effect"
import { Guide } from "@opencode/util/guide"
import { Commands } from "../../commands/commands"
import { Runtime } from "../../framework/runtime"

export default Runtime.handler(
  Commands.commands.guide,
  Effect.fn("cli.guide")(function* (input) {
    const topic = Guide.get(Option.getOrUndefined(input.topic)?.trim())
    if (!topic) {
      const intro = [
        "3mcode 使用说明。读一个主题：3mcode guide <主题>；在 TUI 里用 /guide <主题> 让 agent 带你做。",
        "",
        Guide.list(),
      ]
      process.stdout.write(intro.join(EOL) + EOL)
      return
    }
    process.stdout.write(topic.content.trimEnd() + EOL)
  }),
)
