import { EOL } from "node:os"
import { Effect, Option } from "effect"
import { Guide } from "@opencode/util/guide"
import { Commands } from "../../commands/commands"
import { Runtime } from "../../framework/runtime"

export default Runtime.handler(
  Commands.commands.guide,
  Effect.fn("cli.guide")(function* (input) {
    const query = Option.getOrUndefined(input.topic)?.trim()
    const topic = Guide.get(query)
    if (topic) return process.stdout.write(topic.content.trimEnd() + EOL)
    // Without a query every topic "matches"; the plain list below is the better answer then.
    const hints = query ? Guide.suggest(query) : []
    const intro = [
      `3mcode 使用说明。${query ? `没有叫 "${query}" 的主题。` : ""}读一个主题：3mcode guide <主题>（可以只写关键词）；在 TUI 里用 /guide <主题> 让 agent 带你做。`,
      ...(hints.length ? [`你可能想找：${hints.map((item) => `${item.id}（${item.title}）`).join("、")}`] : []),
      "",
      Guide.list(),
    ]
    process.stdout.write(intro.join(EOL) + EOL)
  }),
)
