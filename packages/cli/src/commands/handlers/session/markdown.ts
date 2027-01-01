import type {
  ModelRef,
  SessionInfo,
  SessionMessageAssistantTool,
  SessionMessageInfo,
  SessionTransferData,
} from "@opencode/client"

// Renders the JSON that `session export` produces as a readable transcript. Tool inputs and outputs are
// summarized so the file stays useful to read; the JSON export remains the lossless form.

const OUTPUT_LIMIT = 2_000
const INPUT_LIMIT = 600

export function renderMarkdown(data: SessionTransferData) {
  const { info, messages } = data
  const lines: string[] = [
    `# ${info.title?.trim() || `Session ${info.id}`}`,
    "",
    `- Session: \`${info.id}\``,
    `- Created: ${new Date(info.time.created).toISOString()}`,
    `- Directory: \`${info.location.directory}\``,
    ...(info.model ? [`- Model: \`${ref(info.model)}\``] : []),
    ...(info.agent ? [`- Agent: \`${info.agent}\``] : []),
    `- Messages: ${messages.length}`,
    ...(info.cost ? [`- Cost: $${Number(info.cost).toFixed(4)}`] : []),
    ...(info.tokens ? [`- Tokens: ${tokens(info.tokens)}`] : []),
    "",
    "---",
    "",
  ]
  for (const message of messages) lines.push(...render(message), "")
  return lines.join("\n")
}

const ref = (model: ModelRef) => `${model.providerID}/${model.id}${model.variant ? `#${model.variant}` : ""}`

function tokens(usage: SessionInfo["tokens"]) {
  const parts = [`input ${usage.input}`, `output ${usage.output}`]
  if (usage.reasoning) parts.push(`reasoning ${usage.reasoning}`)
  if (usage.cache.read || usage.cache.write) parts.push(`cache read ${usage.cache.read}, write ${usage.cache.write}`)
  return parts.join(", ")
}

function render(message: SessionMessageInfo): string[] {
  switch (message.type) {
    case "user":
      return user(message)
    case "assistant":
      return assistant(message)
    case "shell":
      return shell(message)
    case "compaction":
      return compaction(message)
    case "synthetic":
    case "system":
      return [`> ${message.description ?? message.type}`, "", ...(message.text ? [message.text] : [])]
    case "skill":
      return [`> Skill: ${message.name}`, "", message.text]
    case "agent-switched":
      return [`_Agent switched to \`${message.agent}\`${message.previous ? ` from \`${message.previous}\`` : ""}_`]
    case "model-switched":
      return [`_Model switched to \`${ref(message.model)}\`${message.previous ? ` from \`${ref(message.previous)}\`` : ""}_`]
    case "location-switched":
      return [`_Location switched to \`${message.location.directory}\`_`]
    case "idle":
      return [`_Session ${message.outcome}${message.error ? `: ${message.error.message}` : ""}_`]
  }
}

function user(message: Extract<SessionMessageInfo, { type: "user" }>) {
  const lines = ["## User", ""]
  const files = message.files?.map((file) => file.name).filter((name): name is string => name !== undefined) ?? []
  const skills = message.skills?.map((skill) => skill.name) ?? []
  const agents = message.agents?.map((agent) => agent.name) ?? []
  if (files.length) lines.push(`_Attachments: ${files.map((name) => `\`${name}\``).join(", ")}_`, "")
  if (skills.length) lines.push(`_Skills: ${skills.map((name) => `\`${name}\``).join(", ")}_`, "")
  if (agents.length) lines.push(`_Agents: ${agents.map((name) => `\`${name}\``).join(", ")}_`, "")
  lines.push(message.text)
  return lines
}

function assistant(message: Extract<SessionMessageInfo, { type: "assistant" }>) {
  const lines = [
    "## Assistant",
    "",
    `_Model: \`${ref(message.model)}\`${message.cost ? ` · $${Number(message.cost).toFixed(4)}` : ""}_`,
    "",
  ]
  for (const content of message.content) {
    if (content.type === "text") {
      lines.push(content.text, "")
      continue
    }
    if (content.type === "reasoning") {
      lines.push("<details>", "<summary>Thinking</summary>", "", content.text, "", "</details>", "")
      continue
    }
    lines.push(...tool(content))
  }
  if (message.error) lines.push(`**Error:** ${message.error.message}`, "")
  return lines
}

function tool(content: SessionMessageAssistantTool) {
  const state = content.state
  const lines = [`**Tool: \`${content.name}\` ${status(state)}**`]
  // A streaming call's input is already the partial JSON text; stringifying it again would quote and escape it.
  const input = typeof state.input === "string" ? state.input : JSON.stringify(state.input)
  if (input && input !== "{}") lines.push("", ...fence(truncate(input, INPUT_LIMIT), "json"))
  if (state.status === "error") lines.push("", `Error: ${state.error.message}`)
  if (state.status === "completed") {
    const output = state.content
      .map((item) => (item.type === "text" ? item.text : `[${item.type}: ${item.name ?? item.uri}]`))
      .join("\n")
    if (output) lines.push("", ...fence(truncate(output, OUTPUT_LIMIT)))
  }
  lines.push("")
  return lines
}

function status(state: SessionMessageAssistantTool["state"]) {
  switch (state.status) {
    case "completed":
      return "✓"
    case "error":
      return "✗"
    case "running":
      return "running"
    default:
      return "streaming"
  }
}

function shell(message: Extract<SessionMessageInfo, { type: "shell" }>) {
  const lines = [`## Shell ${message.status}`.trimEnd(), "", ...fence(message.command, "sh")]
  if (message.exit !== undefined) lines.push("", `_exit ${message.exit}_`)
  if (message.output) lines.push("", ...fence(truncate(message.output.output, OUTPUT_LIMIT)))
  return lines
}

function compaction(message: Extract<SessionMessageInfo, { type: "compaction" }>) {
  return [
    "<details>",
    `<summary>Context compacted (${message.status}, ${message.reason})</summary>`,
    "",
    message.status === "failed" ? `Failed: ${message.error.message}` : message.summary,
    "",
    "</details>",
  ]
}

// A fence one backtick longer than any run in the content, so tool output containing ``` cannot close it early.
function fence(content: string, lang = "") {
  const longest = Math.max(3, ...(content.match(/`{3,}/g) ?? []).map((run) => run.length + 1))
  const marker = "`".repeat(longest)
  return [`${marker}${lang}`, content, marker]
}

function truncate(text: string, limit: number) {
  const clean = text.replace(/\s+$/, "")
  if (clean.length <= limit) return clean
  const cut = clean.slice(0, limit)
  const lastNewline = cut.lastIndexOf("\n")
  return `${lastNewline > limit / 2 ? cut.slice(0, lastNewline) : cut}\n… (${clean.length - limit} more characters)`
}
