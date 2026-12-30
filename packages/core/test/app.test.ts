import { expect, test } from "bun:test"
import { App } from "@opencode/core/app"
import { Upstream } from "@opencode/schema/upstream"

test("formats app metadata as a user agent that names the upstream OpenCode version", () => {
  expect(App.useragent(App.make({ name: "sdk", version: "1.2.3", channel: "beta" }))).toBe(
    `opencode/beta/${Upstream.VERSION}/sdk`,
  )
})
