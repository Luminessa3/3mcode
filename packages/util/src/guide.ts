export * as Guide from "./guide.js"

import faq from "./guide/faq.md" with { type: "text" }
import agents from "./guide/agents.md" with { type: "text" }
import commands from "./guide/commands.md" with { type: "text" }
import start from "./guide/start.md" with { type: "text" }
import traeDeploy from "./guide/trae-deploy.md" with { type: "text" }
import themes from "./guide/themes.md" with { type: "text" }

// The user manual, embedded so `3mcode guide` and the TUI's `/guide` can both show it without the network.
// Written in Chinese because that is who 3mcode is for; commands and paths stay in English.
export interface Topic {
  readonly id: string
  readonly title: string
  readonly description: string
  readonly content: string
}

export const topics: ReadonlyArray<Topic> = [
  { id: "start", title: "快速开始", description: "安装、配置模型、基本操作与常用命令", content: start },
  { id: "trae-deploy", title: "TRAE 一键部署", description: "第一次抓取上下文、怎么部署、常见报错", content: traeDeploy },
  { id: "agents", title: "Agent 用法", description: "Build / Deploy / Commit / Review / Debug / Test / Docs / OI 怎么用", content: agents },
  { id: "commands", title: "命令速查", description: "CLI 命令、TUI 斜杠命令、常用配置片段", content: commands },
  { id: "themes", title: "主题配色", description: "四套内置主题、切换深浅模式、自定义", content: themes },
  { id: "faq", title: "常见问题", description: "端口占用、更新、npm 同步窗口、卸载", content: faq },
]

export function get(id: string | undefined) {
  if (!id) return undefined
  return topics.find((topic) => topic.id === id || topic.title === id)
}

/** One line per topic, for `3mcode guide` without arguments and for the TUI's `/guide`. */
export function list() {
  return topics.map((topic) => `${topic.id.padEnd(14)} ${topic.title} — ${topic.description}`).join("\n")
}

/**
 * What `/guide <topic> [问题]` sends to the session: the topic's text and the user's own words, or the topic
 * list when the topic is unknown, so the agent can explain and walk the user through it instead of dumping text.
 */
export function prompt(input: string) {
  const value = input.trim()
  const [first = "", ...rest] = value.split(/\s+/)
  const topic = get(first)
  const question = topic ? rest.join(" ") : value
  if (topic)
    return [
      "下面是 3mcode 使用手册中的一个章节。请用中文向我讲解其中的要点，并结合我当前的项目和环境带我实际做一遍；如果我有具体问题，优先回答它。",
      "",
      `# ${topic.title}`,
      "",
      topic.content,
      "",
      question ? `我的问题或补充：${question}` : "",
    ]
      .filter(Boolean)
      .join("\n")
  return [
    "用户想了解 3mcode 的使用方法。下面是可用的说明主题列表，请用中文简要介绍每个主题是关于什么的，然后问用户想了解哪一个，让用户用 `/guide <主题>` 查看。",
    "",
    list(),
  ].join("\n")
}
