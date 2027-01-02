import { expect, test } from "bun:test"
import { ModelFallbackPlugin as Fallback } from "../src/plugin/model-fallback.js"

test("the fallback chain reads provider/model and provider/model#variant, and skips what is not one", () => {
  const chain = Fallback.chain(" zhipuai-coding-plan/glm-5.4, ollama/qwen3.5:0.8b#high ,,bad,/no-provider,provider/")
  expect(chain.map((model) => [model.providerID, model.id, model.variant])).toMatchObject([
    ["zhipuai-coding-plan", "glm-5.4", undefined],
    ["ollama", "qwen3.5:0.8b", "high"],
  ])
  expect(Fallback.chain(undefined)).toEqual([])
})

test("trouble at the provider is told apart from a request the model or the user got wrong", () => {
  const error = (status?: number, type = "ProviderError", message = "x") =>
    ({ type, message, ...(status === undefined ? {} : { status }) }) as never
  // Rate limit, out of budget, the service's own failures and lost connections.
  for (const status of [429, 402, 500, 502, 503]) expect(Fallback.providerTrouble(error(status))).toBe(true)
  expect(Fallback.providerTrouble(error(undefined, "RateLimit", "Too many requests"))).toBe(true)
  expect(Fallback.providerTrouble(error(undefined, "Network", "fetch failed"))).toBe(true)
  expect(Fallback.providerTrouble(error(undefined, "ProviderError", "Request timed out"))).toBe(true)
  // A malformed request, a missing model or a rejected key is the same for every retry of that model.
  for (const status of [400, 401, 403, 404]) expect(Fallback.providerTrouble(error(status))).toBe(false)
  expect(Fallback.providerTrouble(error(undefined, "ProviderError", "invalid request body"))).toBe(false)
})
