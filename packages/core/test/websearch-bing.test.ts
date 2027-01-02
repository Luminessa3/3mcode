import { expect, test } from "bun:test"
import { WebSearchBing } from "../src/plugin/websearch/bing.js"

// The shape of Bing's RSS answer, with the escapes and the gaps that occur in practice.
const feed = `<?xml version="1.0" encoding="utf-8" ?><rss version="2.0"><channel><title>3mcode</title>
<item><title>3M OIcoder &amp; more &#20013;</title><link>https://example.test/a?b=1&amp;c=2</link>
<description>&lt;p&gt;A &lt;b&gt;fork&lt;/b&gt; of OpenCode&lt;/p&gt;</description><pubDate>Fri, 02 Jan 2027 00:05:00 GMT</pubDate></item>
<item><title>No description</title><link>https://example.test/b</link><pubDate>周五, 02 1月 2027 00:05:00 GMT</pubDate></item>
<item><link></link></item>
<item><title>Only a title</title></item>
</channel></rss>`

test("reads Bing's RSS into web search results, unescaping text and leaving out what is missing", () => {
  expect(WebSearchBing.parse(feed)).toEqual([
    {
      url: "https://example.test/a?b=1&c=2",
      title: "3M OIcoder & more 中",
      content: "A fork of OpenCode",
      time: { published: Date.parse("Fri, 02 Jan 2027 00:05:00 GMT") },
    },
    // A date in the reader's language is not one Date can read, so none is reported.
    { url: "https://example.test/b", title: "No description", time: {} },
  ])
})

test("an answer that is not a feed gives no results instead of failing", () => {
  expect(WebSearchBing.parse("<html><body>Redirecting…</body></html>")).toEqual([])
  expect(WebSearchBing.parse("")).toEqual([])
})

test("the provider needs no key and asks Bing's Chinese site, which answers from China", async () => {
  const source = await Bun.file(import.meta.dir + "/../src/plugin/websearch/bing.ts").text()
  expect(source).toContain('id: "bing"')
  expect(source).toContain("requiresKey: false")
  expect(source).toContain("https://cn.bing.com/search")
})
