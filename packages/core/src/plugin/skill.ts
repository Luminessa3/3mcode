/// <reference path="../markdown.d.ts" />

export * as SkillPlugin from "./skill.js"

import { define, type Context } from "@opencode/plugin/effect/plugin"
import { Document } from "@opencode/schema/config"
import { Effect } from "effect"
import { AbsolutePath } from "../schema.js"
import { Skill } from "../skill.js"
import { CodeModeApi } from "../codemode/api.js"
import { Config } from "../config.js"
import { Environment } from "../environment/index.js"
import { PermissionPolicy } from "../permission/policy.js"
import { Global } from "@opencode/util/global"
import os from "os"
import opencodeContent from "./skill/opencode.md" with { type: "text" }
import reportContent from "./skill/report.md" with { type: "text" }
import apiContent from "./skill/opencode-api.md" with { type: "text" }
import traeDeployContent from "./skill/trae-deploy.md" with { type: "text" }
import { files } from "./skill/opencode/api.js"

export const OpencodeContent = opencodeContent
export const ReportContent = reportContent
export const TraeDeployContent = traeDeployContent

// The bundled OpenCode manual and the report guide describe upstream. This note goes in front of both so the model
// translates them for this fork instead of handing users `opencode` commands and `~/.config/opencode` paths.
const FORK_NOTE = [
  "## 3mcode first",
  "",
  "This harness is 3M OIcoder (`3mcode`), a fork of OpenCode. Everything below describes upstream OpenCode; apply these substitutions:",
  "- The command is `3mcode`, not `opencode`: `3mcode run`, `3mcode mcp add`, `3mcode service status`, and so on.",
  "- The global config directory is `~/.config/3mcode` (CLI preferences in `~/.config/3mcode/cli.json`, server config in `~/.config/3mcode/opencode.json`) and logs are under `~/.local/share/3mcode/log/`. Project-level `opencode.json` and `.opencode/` are unchanged.",
  "- The default theme is `3mcode-amber` and the terminal title prefix is `3MC |`.",
  "- Built-in extras: Chinese providers through `3mcode setup`, the TRAE one-click deploy MCP server and its `trae-deploy` skill, web search through Bing that needs no key, the terminal editor `3mcode edit <file[:line]>` (also the fallback when `$EDITOR` is unset), and the agents Build, Plan, Deploy, Commit, Review, Security, Debug, Test, Docs, OI, Translate, Explain, Refactor, Perf and Release, most with a slash command of the same name.",
  "- The authoritative manual is built in and written in Chinese: run `3mcode guide <topic>` (topics: start, config, mcp, trae-deploy, agents, commands, themes, ssh, editor, faq) and answer from it, in the user's language, before falling back to the upstream pages below.",
  "- Report 3mcode problems at https://github.com/Luminessa3/3mcode/issues with the output of `3mcode --version`; file upstream only when the problem reproduces with stock OpenCode.",
  "",
].join("\n")
export const OpencodeDescription =
  "Use this skill for any question about OpenCode itself, including how OpenCode works, using or configuring it, migrating from V1 to V2, troubleshooting it, developing plugins or integrations, using the OpenCode SDK, clients, server, or API, and contributing to the OpenCode codebase. Also use it for OpenCode agents, commands, skills, tools, permissions, MCP servers, providers, models, themes, keybinds, formatters, the CLI, TUI, desktop app, and web app."
const REPORT_DESCRIPTION =
  "Use when the user wants to report an opencode issue or bug. Collect standard diagnostics, add user-specific reproduction context, and publish the issue with GitHub CLI."
const TRAE_DEPLOY_DESCRIPTION =
  "Deploy a project to TRAE one-click hosting through the built-in trae-deploy MCP server: deploy, sites, domains, deployment and build logs, rollback, static functions. Also use it when deployment fails because TRAE is not installed or signed in, to guide first-time setup."

export const Plugin = define({
  id: "opencode.skill",
  effect: Effect.fn(function* (ctx) {
    const reportContent = yield* reportContentWithDiagnostics(ctx.app)
    const environment = yield* Environment.Service
    const codeModeApi = yield* CodeModeApi.Service
    const config = yield* Config.Service
    const policy = PermissionPolicy.fromRules(
      (yield* config.entries())
        .filter((entry): entry is Document => entry.type === "document")
        .flatMap((entry) => entry.info.permissions ?? []),
    )
    // The API section and its files describe `opencode://` fetch, which only a local server environment provides.
    const api =
      environment.id === Environment.localID &&
      CodeModeApi.isAvailable(codeModeApi) &&
      !PermissionPolicy.isActionDenied(policy, "execute") &&
      !PermissionPolicy.isActionDenied(policy, "opencode_api")
    const skills = yield* Skill.Service
    // Skill.Service rather than ctx.skill, whose editor can't add a skill's files.
    yield* skills.transform((editor) => {
      editor.add(
        Skill.Info.make({
          id: Skill.ID.make("opencode"),
          name: Skill.Name.make("OpenCode"),
          description: OpencodeDescription,
          path: AbsolutePath.make("skill://opencode/SKILL.md"),
          content:
            FORK_NOTE + (api ? OpencodeContent.replace("## [Client]", `${apiContent}\n## [Client]`) : OpencodeContent),
        }),
        api ? files : undefined,
      )
      editor.add(
        Skill.Info.make({
          id: Skill.ID.make("report"),
          name: Skill.Name.make("Report"),
          description: REPORT_DESCRIPTION,
          path: AbsolutePath.make("skill://report/SKILL.md"),
          content: reportContent,
        }),
      )
      editor.add(
        Skill.Info.make({
          id: Skill.ID.make("trae-deploy"),
          name: Skill.Name.make("Trae Deploy"),
          description: TRAE_DEPLOY_DESCRIPTION,
          path: AbsolutePath.make("skill://trae-deploy/SKILL.md"),
          content: traeDeployContent,
        }),
      )
    })
  }),
})

const reportContentWithDiagnostics = Effect.fn("SkillPlugin.reportContentWithDiagnostics")(function* (
  app: Context["app"],
) {
  const plugins = yield* configuredPlugins()
  // Under emulation on Windows ARM64, os.arch() reads x64 but PROCESSOR_IDENTIFIER still names the ARM host.
  const emulated =
    process.platform === "win32" && os.arch() === "x64" && process.env.PROCESSOR_IDENTIFIER?.startsWith("ARM")
  return [
    FORK_NOTE,
    ReportContent,
    "",
    "## Runtime Diagnostics Snapshot",
    "",
    "These values were captured when the built-in report skill was registered. Verify them before publishing.",
    "",
    `- 3mcode version: ${app.version}`,
    `- install/channel: ${app.channel}`,
    `- OS: ${os.type()} ${os.release()} (${os.platform()} ${os.arch()}${emulated ? ", emulated on ARM64" : ""})`,
    `- Terminal: ${terminal()}`,
    `- Shell: ${shell()}`,
    `- Active plugins: ${plugins.length === 0 ? "None found in config" : plugins.join(", ")}`,
    `- Log directory: ${Global.Path.log}`,
  ].join("\n")
})

const configuredPlugins = Effect.fn("SkillPlugin.configuredPlugins")(function* () {
  const config = yield* Config.Service
  return (yield* config.entries())
    .filter((entry): entry is Document => entry.type === "document")
    .flatMap((entry) => entry.info.plugins ?? [])
    .map((entry) => (typeof entry === "string" ? entry : entry.package))
    .toSorted()
})

function terminal() {
  return (
    [
      process.env.TERM_PROGRAM ? `TERM_PROGRAM=${process.env.TERM_PROGRAM}` : undefined,
      process.env.TERM ? `TERM=${process.env.TERM}` : undefined,
      process.env.COLORTERM ? `COLORTERM=${process.env.COLORTERM}` : undefined,
    ]
      .filter((item): item is string => item !== undefined)
      .join(", ") || "Unavailable: terminal environment variables are not set"
  )
}

function shell() {
  return (
    process.env.SHELL ??
    process.env.ComSpec ??
    process.env.COMSPEC ??
    "Unavailable: shell environment variable is not set"
  )
}
