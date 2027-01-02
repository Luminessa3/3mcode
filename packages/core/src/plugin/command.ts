export * as CommandPlugin from "./command.js"

import { define } from "@opencode/plugin/effect/plugin"
import { Effect, Stream } from "effect"
import { Bus } from "../bus.js"
import { Command } from "../command.js"
import { Guide } from "@opencode/util/guide"
import { Location } from "../location.js"
import { Mcp } from "../mcp/index.js"
import PROMPT_EXPLAIN from "./command/explain.txt"
import PROMPT_INITIALIZE from "./command/initialize.txt"
import PROMPT_PERF from "./command/perf.txt"
import PROMPT_PLAN from "./command/plan.txt"
import PROMPT_REFACTOR from "./command/refactor.txt"
import PROMPT_RELEASE from "./command/release.txt"
import PROMPT_REVIEW from "./command/review.txt"
import PROMPT_TRANSLATE from "./command/translate.txt"

export const Plugin = define({
  id: "opencode.command",
  effect: Effect.fn(function* (ctx) {
    const location = yield* Location.Service
    const mcp = yield* Mcp.Service
    const bus = yield* Bus.Service
    const loaded = { prompts: [] as Mcp.Prompt[] }
    yield* bus.subscribe(Mcp.PromptsChanged).pipe(
      Stream.runForEach(() =>
        mcp.prompts().pipe(
          Effect.tap((prompts) => Effect.sync(() => (loaded.prompts = prompts))),
          Effect.andThen(ctx.command.reload()),
        ),
      ),
      Effect.forkScoped({ startImmediately: true }),
    )
    loaded.prompts = yield* mcp.prompts()
    yield* ctx.command.transform((editor) => {
      editor.add({
        name: "guide",
        description: "3mcode 使用说明 [start|config|mcp|trae-deploy|agents|commands|themes|ssh|faq]，也可以直接问问题",
        execute: (input) =>
          ctx.session
            .prompt({
              ...input.prompt,
              sessionID: input.sessionID,
              text: Guide.prompt(input.prompt.text),
              delivery: input.delivery,
            })
            .pipe(Effect.asVoid),
      })
      for (const [name, description, template] of [
        ["init", "guided AGENTS.md setup", PROMPT_INITIALIZE],
        ["plan", "先出方案再动手：调研、列出步骤/风险/验证方式，等你确认 [需求]", PROMPT_PLAN],
        [
          "explain",
          "讲解代码、报错或架构：读源码后按 file:line 逐步说明，用你的语言回答 [文件|函数|报错]",
          PROMPT_EXPLAIN,
        ],
        [
          "translate",
          "中英互译：文档、注释、界面文案、提交信息；代码与格式保持不变 [文件|目录|文本]",
          PROMPT_TRANSLATE,
        ],
        ["refactor", "不改变行为地重构：先固定行为，小步迁移，每步跑测试 [文件|函数|需求]", PROMPT_REFACTOR],
        ["perf", "先测量再优化：复现、剖析热点、改主要开销，给出前后数据 [文件|命令|需求]", PROMPT_PERF],
        ["release", "写更新日志和发布说明：读历史、按仓库格式，不发布 [范围]", PROMPT_RELEASE],
        ["review", "review changes [commit|branch|pr], defaults to uncommitted", PROMPT_REVIEW],
      ] as const) {
        editor.add({
          name,
          description,
          execute: (input) =>
            ctx.session
              .prompt({
                ...input.prompt,
                sessionID: input.sessionID,
                text: append(template.replace("${path}", location.project.directory), input.prompt.text),
                delivery: input.delivery,
              })
              .pipe(Effect.asVoid),
        })
      }
      for (const prompt of loaded.prompts) {
        const name = mcpCommandName(prompt.server, prompt.name)
        const declared = prompt.arguments ?? []
        editor.add({
          name,
          description: prompt.description,
          execute: (input) =>
            Effect.gen(function* () {
              const args = Command.parseArguments(input.prompt.text)
              const missing = declared.filter((argument, index) => argument.required && args[index] === undefined)
              if (missing.length > 0)
                return yield* Effect.fail(
                  new Error(
                    `/${name} needs ${missing.map((argument) => argument.name).join(", ")}. Usage: /${name} ${declared
                      .map((argument) => (argument.required ? `<${argument.name}>` : `[${argument.name}]`))
                      .join(" ")}`,
                  ),
                )
              const result = yield* mcp
                .prompt({
                  server: prompt.server,
                  name: prompt.name,
                  // Optional arguments the user left out are omitted, not sent as empty strings.
                  args: Object.fromEntries(
                    declared.flatMap((argument, index) => {
                      const value = args[index]
                      return value === undefined ? [] : [[argument.name, value]]
                    }),
                  ),
                })
                .pipe(
                  Effect.mapError(
                    (error) => new Error(`MCP prompt ${prompt.server}:${prompt.name} failed: ${error.message}`),
                  ),
                )
              if (!result) return yield* Effect.fail(new Error(`MCP prompt not found: ${prompt.server}:${prompt.name}`))
              yield* ctx.session.prompt({
                ...input.prompt,
                sessionID: input.sessionID,
                text: result.messages
                  .map((message) => promptMessageText(message.content))
                  .join("\n")
                  .trim(),
                delivery: input.delivery,
              })
            }).pipe(Effect.asVoid),
        })
      }
    })
  }),
})

function append(template: string, input: string) {
  const value = input.trim()
  if (template.includes("$ARGUMENTS")) return template.replaceAll("$ARGUMENTS", () => value)
  return [template, value].filter(Boolean).join("\n\n")
}

function promptMessageText(content: Mcp.PromptResult["messages"][number]["content"]) {
  if (content.type === "text") return content.text
  // An embedded text resource is part of the prompt; binary resources and media have no text to send.
  if (content.type === "resource" && "text" in content.resource) return content.resource.text
  return ""
}

function mcpCommandName(server: string, prompt: string) {
  return `${sanitize(server)}:${sanitize(prompt)}`
}

function sanitize(value: string) {
  return value.replace(/[^a-zA-Z0-9_-]/g, "_")
}
