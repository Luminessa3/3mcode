// Finding text in the document: matches are ranges of UTF-16 units in the editor's LF text.

export interface SearchOptions {
  readonly caseSensitive: boolean
  readonly wholeWord: boolean
  readonly regex: boolean
}

export interface Match {
  readonly start: number
  readonly end: number
}

export const defaultSearch = (): SearchOptions => ({ caseSensitive: false, wholeWord: false, regex: false })

export class SearchError extends Error {}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

/** Whether the query compiles as the regular expression it is taken for; plain text always does. */
export function valid(query: string, options: SearchOptions): boolean {
  if (!options.regex) return true
  try {
    new RegExp(query)
    return true
  } catch {
    return false
  }
}

const WORD = "[\\p{L}\\p{N}_$]"
/** The query bounded by word boundaries; lookbehind is read by the engines Bun and Node run. */
const wholeWord = (source: string) => `(?<!${WORD})(?:${source})(?!${WORD})`

/** Every match in the text, in order; an empty query matches nothing. */
export function find(text: string, query: string, options: SearchOptions): Match[] {
  if (!query) return []
  const source = options.regex ? query : escape(query)
  const expression = new RegExp(options.wholeWord ? wholeWord(source) : source, options.caseSensitive ? "g" : "gi")
  const matches: Match[] = []
  for (const hit of text.matchAll(expression)) matches.push({ start: hit.index!, end: hit.index! + hit[0].length })
  return matches
}

/** The text with every match replaced. `$1`…`$9` name the groups of a regular-expression search; in plain text they are literal. */
export function replaceAll(text: string, query: string, options: SearchOptions, replacement: string): string {
  if (!query) return text
  const source = options.regex ? query : escape(query)
  const expression = new RegExp(options.wholeWord ? wholeWord(source) : source, options.caseSensitive ? "g" : "gi")
  return text.replace(expression, options.regex ? replacement : replacement.replace(/\$/g, "$$$$"))
}

export const countLines = (text: string, upTo: number) => {
  let lines = 0
  for (let index = 0; index < upTo; index++) if (text.charCodeAt(index) === 10) lines++
  return lines
}
