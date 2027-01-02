/// <reference path="./markdown.d.ts" />
export * as Guide from "./guide.js"

import faq from "./guide/faq.md" with { type: "text" }
import config from "./guide/config.md" with { type: "text" }
import mcp from "./guide/mcp.md" with { type: "text" }
import agents from "./guide/agents-guide.md" with { type: "text" }
import commands from "./guide/commands.md" with { type: "text" }
import start from "./guide/start.md" with { type: "text" }
import ssh from "./guide/ssh.md" with { type: "text" }
import traeDeploy from "./guide/trae-deploy.md" with { type: "text" }
import themes from "./guide/themes.md" with { type: "text" }
import editor from "./guide/editor.md" with { type: "text" }

// The user manual, embedded so `3mcode guide` and the TUI's `/guide` can both show it without the network.
// Written in Chinese because that is who 3mcode is for; commands and paths stay in English.
// The agents topic is `agents-guide.md`, not `agents.md`: on a case-insensitive filesystem that name collides with
// the AGENTS.md instruction files the harness discovers, and the manual would be injected as project instructions.
export interface Topic {
  readonly id: string
  readonly title: string
  readonly description: string
  readonly content: string
}

export const topics: ReadonlyArray<Topic> = [
  { id: "start", title: "快速开始", description: "安装、配置模型、基本操作与常用命令", content: start },
  {
    id: "config",
    title: "配置文件",
    description: "opencode.json 在哪、谁覆盖谁、权限规则、自定义 agent 和命令",
    content: config,
  },
  { id: "mcp", title: "MCP 服务器", description: "怎么加、怎么传 key、连不上怎么排错", content: mcp },
  {
    id: "trae-deploy",
    title: "TRAE 一键部署",
    description: "第一次抓取上下文、怎么部署、常见报错",
    content: traeDeploy,
  },
  {
    id: "agents",
    title: "Agent 用法",
    description: "Build / Plan / Deploy / Commit / Review / Security / Debug / Test / Docs / OI 怎么用",
    content: agents,
  },
  { id: "commands", title: "命令速查", description: "CLI 命令、TUI 斜杠命令、常用配置片段", content: commands },
  { id: "themes", title: "主题配色", description: "四套内置主题、切换深浅模式、自定义", content: themes },
  {
    id: "editor",
    title: "终端编辑器",
    description: "3mcode edit：内置终端编辑器，像 nano 但有主题、语法高亮、搜索替换、命令面板，保留编码和换行符",
    content: editor,
  },
  {
    id: "ssh",
    title: "远程开发（SSH）",
    description: "ssh 到远程机器（remote server）上工作：TUI 留在本机，agent 在远端",
    content: ssh,
  },
  { id: "faq", title: "常见问题", description: "端口占用、更新、npm 同步窗口、卸载", content: faq },
]

/**
 * The topic whose id or title is `id`; failing that, the first whose id contains it, then title, then description
 * (`部署` → trae-deploy, `配置` → config rather than start, whose description merely mentions 配置).
 */
export function get(id: string | undefined) {
  const value = id?.trim().toLowerCase()
  if (!value) return undefined
  const fields = [
    (topic: Topic) => topic.id,
    (topic: Topic) => topic.title.toLowerCase(),
    (topic: Topic) => topic.description.toLowerCase(),
  ]
  for (const field of fields) {
    const match = topics.find((topic) => field(topic) === value) ?? topics.find((topic) => field(topic).includes(value))
    if (match) return match
  }
  return undefined
}

/** Topics that mention every word of `query`, for a "did you mean" line when `get` finds nothing. */
export function suggest(query: string | undefined) {
  const words = query?.toLowerCase().split(/\s+/).filter(Boolean) ?? []
  return topics.filter((topic) =>
    words.every((word) =>
      [topic.id, topic.title, topic.description].some((field) => field.toLowerCase().includes(word)),
    ),
  )
}

/** One line per topic, for `3mcode guide` without arguments and for the TUI's `/guide`. */
export function list() {
  return topics.map((topic) => `${topic.id.padEnd(14)} ${topic.title} — ${topic.description}`).join("\n")
}

/**
 * What `/guide <topic> [问题]` sends to the session: the topic's text and the user's own words, or the topic
 * list plus the question when no topic matches, so the agent answers instead of asking the user to pick.
 */
export function prompt(input: string) {
  const value = input.trim()
  const [first = "", ...rest] = value.split(/\s+/)
  const topic = get(first)
  if (topic)
    return [
      "下面是 3mcode 使用手册中的一个章节。请用中文向我讲解其中的要点，并结合我当前的项目和环境带我实际做一遍；如果我有具体问题，优先回答它。",
      "",
      `# ${topic.title}`,
      "",
      topic.content,
      "",
      rest.length ? `我的问题或补充：${rest.join(" ")}` : "",
    ]
      .filter(Boolean)
      .join("\n")
  // No topic matched, so the whole input is the question. The agent can read any topic in full with the shell.
  const lines = [
    "用户想了解 3mcode 的使用方法。下面是内置手册的主题列表，每个主题都可以用 shell 运行 `3mcode guide <主题id>` 读取全文：",
    "",
    list(),
    "",
  ]
  if (value) lines.push(`用户的问题：${value}`, "")
  lines.push(
    "请先看列表里有没有能回答这个问题的主题：有就读取原文再回答；没有就用中文简要介绍每个主题是关于什么的，再问用户想了解哪一个，并告诉用户可以用 `/guide <主题>` 查看。",
  )
  return lines.join("\n")
}
