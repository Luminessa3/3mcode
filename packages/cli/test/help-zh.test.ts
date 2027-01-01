import { NodeServices } from "@effect/platform-node"
import { expect, test } from "bun:test"
import { Console, Effect, Option, Stdio } from "effect"
import { CliOutput, type HelpDoc } from "effect/cli"
import { Commands } from "../src/commands/commands"
import { HelpZh } from "../src/framework/help-zh"
import { Runtime } from "../src/framework/runtime"

type Tree = { readonly commands?: Readonly<Record<string, Tree>> }

function paths(node: Tree, prefix: ReadonlyArray<string> = []): Array<ReadonlyArray<string>> {
  return [prefix, ...Object.entries(node.commands ?? {}).flatMap(([name, child]) => paths(child, [...prefix, name]))]
}

function run(
  args: ReadonlyArray<string>,
  provide: <A, E, R>(effect: Effect.Effect<A, E, R>) => Effect.Effect<A, E, R>,
) {
  return Runtime.run(Commands, [], { version: "test" }).pipe(
    provide,
    Effect.provide(Stdio.layerTest({ args: Effect.succeed(args) })),
    Effect.provide(NodeServices.layer),
  )
}

// Renders `--help` for every command path and keeps the HelpDocs that reach the presenter.
async function renderAll() {
  const docs: Array<HelpDoc.HelpDoc> = []
  for (const path of paths(Commands)) {
    await Effect.runPromise(
      run([...path, "--help"], (effect) =>
        effect.pipe(
          Effect.provide(
            CliOutput.layerPresenter({
              present: (event) => Effect.sync(() => event._tag === "Help" && docs.push(event.helpDoc)),
            }),
          ),
        ),
      ),
    )
  }
  return docs.flatMap((doc) => [
    doc.description,
    ...(doc.args ?? []).flatMap((arg) => Option.toArray(arg.description)),
    ...[...doc.flags, ...(doc.inheritedFlags ?? []), ...(doc.globalFlags ?? [])].flatMap((flag) =>
      Option.toArray(flag.description),
    ),
    ...(doc.subcommands ?? []).flatMap((group) =>
      group.commands.flatMap((sub) => [sub.description, sub.shortDescription ?? ""]),
    ),
  ])
}

let rendered: Promise<string[]> | undefined
const descriptions = () => (rendered ??= renderAll())

test("--help has a Chinese translation for every command, flag and argument", async () => {
  const untranslated = (await descriptions()).filter((text) => text !== "" && HelpZh.bilingual(text) === text)
  expect(untranslated).toEqual([])
})

test("the translation table has no stale entries", async () => {
  // Effect appends "(choices: …)" to choice flags after the lookup key.
  const used = new Set((await descriptions()).map((text) => text.replace(/ \(choices: .*\)$/, "")))
  expect(Object.keys(HelpZh.ZH).filter((key) => !used.has(key))).toEqual([])
})

test("--help prints Chinese section titles, choices and optional markers", async () => {
  const pages: string[] = []
  await Effect.runPromise(
    run(["theme", "--help"], (effect) =>
      effect.pipe(
        Effect.provide(HelpZh.layer),
        Effect.provideService(
          Console.Console,
          Object.assign(Object.create(console), { log: (page: string) => pages.push(page) }),
        ),
      ),
    ),
  )
  const page = pages.join("\n").replace(/\x1b\[[0-9;]*m/g, "")
  expect(page).toContain("DESCRIPTION 说明")
  expect(page).toContain("USAGE 用法")
  expect(page).toContain("ARGUMENTS 参数")
  expect(page).toContain("FLAGS 选项")
  expect(page).toContain("GLOBAL FLAGS 全局选项")
  expect(page).toMatch(
    /--mode choice\s+Also pin the light\/dark mode, or return it to the terminal \/ 同时固定亮\/暗模式，或交还给终端决定 \(可选值: dark, light, system\)/,
  )
  expect(page).toMatch(
    /name string\s+Theme to switch to, or `list`; omit to show the current theme \/ 要切换到的主题，或 `list`；省略时显示当前主题 \(可选\)/,
  )
})
