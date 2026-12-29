import { intro, log, outro, select, spinner } from "@clack/prompts"
import { EOL } from "node:os"
import { readFile, writeFile } from "node:fs/promises"
import { applyEdits, modify } from "jsonc-parser"
import { Effect, Option } from "effect"
import { OpenCode, type ModelInfo } from "@opencode/client"
import { Global } from "@opencode/util/global"
import { Commands } from "../../commands"
import { Runtime } from "../../../framework/runtime"
import { handlePromptErrors, prompt, requireInteractive } from "../../../ui/prompt"
import { createClient, loadIntegrations, location, request, resolveIntegration } from "../auth/shared"
import { secret } from "../auth/form"
import { resolveConfigPath } from "../mcp/add"
import { presets, resolvePreset, type Preset } from "./presets"

type Client = ReturnType<typeof OpenCode.make>

export default Runtime.handler(
  Commands.commands.setup,
  Effect.fn("cli.setup")(function* (input) {
    if (input.list) return yield* listPresets
    const target = Option.getOrUndefined(input.provider)
    const preset = target ? resolvePreset(target) : undefined
    if (target && !preset) return yield* Effect.fail(new Error(`Unknown provider "${target}". Run \`3mcode setup --list\``))
    if (preset) return yield* run(preset, Option.getOrUndefined(input.key), Option.getOrUndefined(input.model))
    yield* requireInteractive("Pass a provider when running without an interactive terminal")
    intro("Connect a provider")
    const selected = yield* prompt<string>(() =>
      select({
        message: "Which provider do you want to use?",
        maxItems: 12,
        options: presets.map((item) => ({
          value: item.id,
          label: item.label,
          hint: `${item.region === "cn" ? "国内" : "global"} · ${item.model}`,
        })),
      }),
    )
    const chosen = presets.find((item) => item.id === selected)
    if (!chosen) return yield* Effect.fail(new Error("No provider selected"))
    return yield* run(chosen, Option.getOrUndefined(input.key), Option.getOrUndefined(input.model))
  }, handlePromptErrors),
)

const listPresets = Effect.sync(() => {
  const rows = presets.map(
    (item) =>
      `  ${item.id.padEnd(16)} ${item.label.padEnd(30)} ${item.region === "cn" ? "国内  " : "global"}  ${item.model}`,
  )
  process.stdout.write(
    [
      "3mcode setup <provider> connects a provider and sets the default model.",
      "",
      ...rows,
      "",
      "Keys are read from --key, the provider's environment variable, or a hidden prompt.",
      "Run `3mcode setup <provider> --model <provider/model>` to pick another model.",
      "",
    ].join(EOL),
  )
})

const run = Effect.fn("cli.setup.run")(function* (preset: Preset, keyFlag: string | undefined, modelFlag: string | undefined) {
  intro(`Connect ${preset.label}`)
  const client = yield* createClient()
  const integrations = yield* loadIntegrations(client)
  const integration = yield* resolveIntegration(integrations, preset.provider)
  const method = integration.methods.find((candidate) => candidate.type === "key")
  if (!method || method.type !== "key")
    return yield* Effect.fail(
      new Error(`${integration.name} does not accept an API key; run \`3mcode auth login ${integration.id}\``),
    )
  const connected = integration.connections.length > 0

  // A saved key wins over the environment so `3mcode setup` is idempotent; pass --key to replace it.
  const key =
    keyFlag ??
    (connected
      ? undefined
      : process.env[preset.env] ||
        (yield* secret(
          `${integration.name} API key (get one at ${preset.doc})`,
        )))

  if (key) {
    const progress = spinner()
    progress.start("Saving credential...")
    yield* request((signal) =>
      client.integration.connect.key({ integrationID: integration.id, key, location }, { signal }),
    ).pipe(
      Effect.tap(() => Effect.sync(() => progress.stop(`Connected to ${integration.name}`))),
      Effect.tapCause(() => Effect.sync(() => progress.stop("Authentication failed", 1))),
    )
  } else {
    log.info(`${integration.name} is already connected; keeping the saved credential`)
  }

  const model = yield* pickModel(client, preset.provider, modelFlag, preset.model)
  yield* setDefaultModel(model)
  log.success(`Default model: ${model}`)
  log.info(preset.note)
  outro("Done")
  process.stdout.write(`Start with \`3mcode\`, or check everything with \`3mcode doctor\`.${EOL}`)
})

// The requested model must exist on the provider; otherwise fall back to the preset default, then the first model.
const pickModel = Effect.fn("cli.setup.model")(function* (
  client: Client,
  providerID: string,
  requested: string | undefined,
  fallback: string,
) {
  const models: ModelInfo[] = yield* request((signal) => client.model.list({ location }, { signal })).pipe(
    Effect.map((response) => response.data.filter((model) => model.providerID === providerID && model.enabled)),
    Effect.orElseSucceed(() => []),
  )
  const available = new Set(models.map((model) => `${model.providerID}/${model.modelID}`))
  if (requested && available.has(requested)) return requested
  if (requested) log.warn(`${requested} is not offered by ${providerID}; using the preset default`)
  const preferred = available.has(fallback) ? fallback : [...available].toSorted()[0]
  return preferred ?? fallback
})

const setDefaultModel = Effect.fn("cli.setup.config")(function* (model: string) {
  const global = yield* Global.Service
  const configPath = yield* Effect.promise(() => resolveConfigPath(global.config))
  yield* Effect.promise(() => writeModel(configPath, model))
  log.info(`Set model in ${configPath}`)
})

async function writeModel(configPath: string, model: string) {
  const text = await readFile(configPath, "utf8").catch((error) => {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT") return "{}"
    throw error
  })
  const edits = modify(text, ["model"], model, { formattingOptions: { tabSize: 2, insertSpaces: true } })
  await writeFile(configPath, applyEdits(text, edits))
}
