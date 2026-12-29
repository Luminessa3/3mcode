// Curated provider presets for `3mcode setup`. Provider IDs, environment variables and model IDs come from the
// bundled models.dev snapshot (`packages/core/src/models-dev/snapshot.txt`); a preset that names a model the snapshot
// does not carry is a bug here, not in the user's setup. Domestic (`-cn`, coding-plan) variants are the defaults
// because they are reachable from mainland China without a proxy.

export type Preset = {
  readonly id: string
  readonly aliases: ReadonlyArray<string>
  readonly provider: string
  readonly label: string
  readonly region: "cn" | "global"
  readonly env: string
  readonly doc: string
  readonly model: string
  readonly note: string
}

export const presets: ReadonlyArray<Preset> = [
  {
    id: "zhipuai",
    aliases: ["glm", "zhipu", "bigmodel", "智谱"],
    provider: "zhipuai-coding-plan",
    label: "智谱 GLM Coding Plan",
    region: "cn",
    env: "ZHIPU_API_KEY",
    doc: "https://docs.bigmodel.cn/cn/coding-plan/overview",
    model: "zhipuai-coding-plan/glm-5.4",
    note: "Subscription plan for GLM-5.x models at open.bigmodel.cn",
  },
  {
    id: "zhipuai-payg",
    aliases: ["glm-payg"],
    provider: "zhipuai",
    label: "智谱 GLM (按量付费)",
    region: "cn",
    env: "ZHIPU_API_KEY",
    doc: "https://docs.bigmodel.cn/cn/guide/start/pricing",
    model: "zhipuai/glm-5.4",
    note: "Pay per token, includes vision and legal models",
  },
  {
    id: "deepseek",
    aliases: [],
    provider: "deepseek",
    label: "DeepSeek",
    region: "cn",
    env: "DEEPSEEK_API_KEY",
    doc: "https://api-docs.deepseek.com/quick_start/pricing",
    model: "deepseek/deepseek-v4-pro",
    note: "Pay per token",
  },
  {
    id: "kimi",
    aliases: ["moonshot", "月之暗面"],
    provider: "moonshotai-cn",
    label: "Kimi (Moonshot, 国内)",
    region: "cn",
    env: "MOONSHOT_API_KEY",
    doc: "https://platform.kimi.com/docs/api/chat",
    model: "moonshotai-cn/kimi-k3.1-pro",
    note: "Domestic endpoint at platform.kimi.com",
  },
  {
    id: "qwen",
    aliases: ["alibaba", "dashscope", "通义千问", "千问"],
    provider: "alibaba",
    label: "通义千问 (Alibaba Model Studio)",
    region: "cn",
    env: "DASHSCOPE_API_KEY",
    doc: "https://www.alibabacloud.com/help/en/model-studio/models",
    model: "alibaba/qwen4-max",
    note: "Hosts Qwen and third-party open models",
  },
  {
    id: "minimax",
    aliases: [],
    provider: "minimax-cn",
    label: "MiniMax (minimax.cn)",
    region: "cn",
    env: "MINIMAX_API_KEY",
    doc: "https://platform.minimax.cn/docs/guides/quickstart-preparation",
    model: "minimax-cn/MiniMax-M4",
    note: "Domestic endpoint",
  },
  {
    id: "volcengine",
    aliases: ["doubao", "豆包", "方舟", "ark"],
    provider: "volcengine-coding-plan",
    label: "火山方舟 Coding Plan",
    region: "cn",
    env: "ARK_CODING_PLAN_API_KEY",
    doc: "https://www.volcengine.com/docs/82379/1928261",
    model: "volcengine-coding-plan/doubao-seed-2.2-turbo",
    note: "Subscription plan hosting Doubao, DeepSeek, Kimi and GLM",
  },
  {
    id: "volcengine-payg",
    aliases: ["ark-payg"],
    provider: "volcengine",
    label: "火山方舟 (按量付费)",
    region: "cn",
    env: "ARK_API_KEY",
    doc: "https://www.volcengine.com/docs/82379/1330310",
    model: "volcengine/doubao-seed-2-2-turbo-261215",
    note: "Pay per token",
  },
  {
    id: "siliconflow",
    aliases: ["硅基流动"],
    provider: "siliconflow-cn",
    label: "硅基流动 (SiliconFlow, 国内)",
    region: "cn",
    env: "SILICONFLOW_CN_API_KEY",
    doc: "https://cloud.siliconflow.com/models",
    model: "siliconflow-cn/deepseek-ai/DeepSeek-V4.1-Flash",
    note: "One key for many open models",
  },
  {
    id: "stepfun",
    aliases: ["阶跃星辰"],
    provider: "stepfun",
    label: "阶跃星辰 StepFun",
    region: "cn",
    env: "STEPFUN_API_KEY",
    doc: "https://platform.stepfun.com/docs/zh/overview/concept",
    model: "stepfun/step-5",
    note: "Domestic endpoint",
  },
  {
    id: "openai",
    aliases: ["gpt"],
    provider: "openai",
    label: "OpenAI",
    region: "global",
    env: "OPENAI_API_KEY",
    doc: "https://platform.openai.com/docs/models",
    model: "openai/gpt-6.3-astra",
    note: "May need a proxy or a compatible base URL from mainland China",
  },
  {
    id: "anthropic",
    aliases: ["claude"],
    provider: "anthropic",
    label: "Anthropic",
    region: "global",
    env: "ANTHROPIC_API_KEY",
    doc: "https://docs.anthropic.com/en/docs/about-claude/models",
    model: "anthropic/claude-sonnet-5-6",
    note: "May need a proxy or a compatible base URL from mainland China",
  },
  {
    id: "openrouter",
    aliases: [],
    provider: "openrouter",
    label: "OpenRouter",
    region: "global",
    env: "OPENROUTER_API_KEY",
    doc: "https://openrouter.ai/models",
    model: "openrouter/anthropic/claude-sonnet-5.6",
    note: "One key for 600+ models from many vendors",
  },
]

export function resolvePreset(target: string) {
  const normalized = target.toLowerCase().replace(/\/+$/, "")
  return presets.find(
    (preset) =>
      preset.id === normalized ||
      preset.provider === normalized ||
      preset.aliases.some((alias) => alias.toLowerCase() === normalized),
  )
}
