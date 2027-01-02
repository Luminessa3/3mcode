// The editor speaks the user's language: Chinese where the system is Chinese, English everywhere else.
export type Lang = "zh" | "en"

export function detectLang(): Lang {
  const variables = [
    process.env.OPENCODE_LANG,
    process.env.LC_ALL,
    process.env.LC_MESSAGES,
    process.env.LANG,
    process.env.LANGUAGE,
  ]
  for (const variable of variables) {
    if (!variable) continue
    if (/^zh\b|^zh-/i.test(variable)) return "zh"
    if (/^[a-z]{2,3}(_|$|-)/i.test(variable) && !/^c\b|^posix/i.test(variable)) return "en"
  }
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale
    if (locale.toLowerCase().startsWith("zh")) return "zh"
  } catch {
    // No locale to read.
  }
  // A Chinese Windows reports itself through the console code page (936 is GBK).
  if (process.platform === "win32" && /^(936|950)$/.test(process.env.OPENCODE_CONSOLE_CP ?? "")) return "zh"
  return "en"
}

export const lang = detectLang()

/** The Chinese and the English wording; the editor shows the one its language asks for. */
export const t = (zh: string, en: string) => (lang === "zh" ? zh : en)
