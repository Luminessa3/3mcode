export * as WebSearchBing from "./bing.js"

import type { WebSearch } from "@opencode/schema/websearch"
import { Effect } from "effect"
import { HttpClient, HttpClientRequest } from "effect/http"
import { App } from "../../app.js"
import { WebSearchProvider } from "./provider.js"

// Bing publishes every search as RSS and asks for neither an account nor a key, so this is the one web search that
// works straight after installing 3mcode. The international site redirects to the Chinese one, which is the address
// used here: it answers from China and returns Chinese pages for Chinese queries.
export const endpoint = "https://cn.bing.com/search"

export const Plugin = WebSearchProvider.definePlugin({
  id: "bing",
  name: "Bing",
  env: "BING_API_KEY",
  requiresKey: false,
  execute: (input, _credential, http, ctx) =>
    Effect.scoped(
      Effect.gen(function* () {
        const url = new URL(endpoint)
        url.searchParams.set("format", "rss")
        url.searchParams.set("q", input.query)
        const response = yield* HttpClient.filterStatusOk(http).execute(
          HttpClientRequest.get(url).pipe(HttpClientRequest.setHeader("user-agent", App.useragent(ctx.app))),
        )
        return parse(yield* response.text)
      }),
    ),
})

// The feed is flat and small, so it is read with expressions rather than an XML parser: each item names its title,
// link, description and date, all escaped as XML text.
export function parse(feed: string): readonly WebSearch.Result[] {
  return [...feed.matchAll(/<item>([\s\S]*?)<\/item>/g)].flatMap((item) => {
    const field = (name: string) => unescape(item[1]!.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`))?.[1]?.trim())
    const url = field("link")
    if (!url) return []
    const published = Date.parse(field("pubDate") ?? "")
    const content = field("description")
      ?.replace(/<[^>]+>/g, "")
      .trim()
    return [
      {
        url,
        ...(field("title") ? { title: field("title") } : {}),
        ...(content ? { content } : {}),
        // Bing writes the date in the reader's language, which Date cannot read; an unreadable date is left out.
        time: Number.isFinite(published) ? { published } : {},
      },
    ]
  })
}

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" }
const unescape = (text: string | undefined) =>
  text?.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (_, entity: string) => {
    if (!entity.startsWith("#")) return entities[entity.toLowerCase()] ?? ""
    const code =
      entity[1]!.toLowerCase() === "x" ? Number.parseInt(entity.slice(2), 16) : Number.parseInt(entity.slice(1), 10)
    return Number.isFinite(code) ? String.fromCodePoint(code) : ""
  })
