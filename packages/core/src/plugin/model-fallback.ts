export * as ModelFallbackPlugin from "./model-fallback.js"

import { define } from "@opencode/plugin/effect/plugin"
import { Model } from "@opencode/schema/model"
import { Session } from "@opencode/schema/session"
import type { SessionError } from "@opencode/schema/session-error"
import { Effect, Option } from "effect"

// Where a failing model gives way to the next one. `OPENCODE_FALLBACK_MODELS` lists them in order, as
// `provider/model` or `provider/model#variant`, separated by commas. When a step fails with trouble at the provider
// (a rate limit, exhausted quota, an overload, a timeout, no route), the session switches to the next model at once
// and the step runs again on it; a failure the runner would give up on switches too, since nothing is left to lose;
// any other failure switches once the runner's own retry has failed. The switch shows in the conversation as usual.
// When the session next goes idle it returns to the model the user chose, so a provider that recovered is back in
// use from the following prompt on. Without the variable, nothing here happens.
export const variable = "OPENCODE_FALLBACK_MODELS"

/** The models to fall back to, in order; an entry that is not `provider/model[#variant]` is left out. */
export const chain = (value: string | undefined) =>
  (value ?? "").split(",").flatMap((item) => Option.toArray(Option.liftThrowable(Model.Ref.parse)(item.trim())))

/**
 * Trouble at the provider that another attempt on the same model is not likely to outwait: the account is out of
 * budget or requests, the service is overloaded or down, or the answer never came.
 */
export const providerTrouble = (error: SessionError.Error) =>
  error.status === 429 ||
  error.status === 402 ||
  (error.status !== undefined && error.status >= 500) ||
  /rate.?limit|too many requests|quota|insufficient|balance|overload|capacity|timeout|timed out|unavailable|ECONNRESET|ECONNREFUSED|ETIMEDOUT|ENOTFOUND|fetch failed|network/i.test(
    `${error.type} ${error.message}`,
  )

// The stored model names its variant; a reference read from the variable without one means the same variant.
const same = (a: Model.Ref, b: Model.Ref) =>
  a.providerID === b.providerID && a.id === b.id && (a.variant ?? "default") === (b.variant ?? "default")

export const Plugin = define({
  id: "3mcode.model-fallback",
  effect: Effect.fn(function* (ctx) {
    const models = chain(process.env[variable])
    if (models.length === 0) return
    // One turn of one session: the model the user chose, and how far along the chain the turn has got.
    const turns = new Map<Session.ID, { readonly from: Model.Ref; readonly index: number }>()
    yield* ctx.session.hook("retry", (event) =>
      Effect.gen(function* () {
        const turn = turns.get(event.sessionID)
        // The search starts after the fallback that just failed, or after the chosen model when it is in the chain.
        const start = turn?.index ?? models.findIndex((model) => same(model, event.model))
        const next = models.findIndex((model, index) => index > start && !same(model, event.model))
        if (next === -1) return
        const lastResort = !event.decision.retry
        if (!lastResort && !providerTrouble(event.error) && event.attempt < 3) return
        const model = models[next]!
        // The switch is in place before this returns, and the runner loads the session again for the next attempt.
        yield* ctx.session
          .switchModel({ sessionID: event.sessionID, model })
          .pipe(
            Effect.catch((cause) =>
              Effect.logWarning(`model fallback: could not switch to ${model.providerID}/${model.id}`, { cause }),
            ),
          )
        turns.set(event.sessionID, { from: turn?.from ?? event.model, index: next })
        // The step runs again on the new model, without the wait the failed one would have needed.
        event.decision = { retry: true, delay: 0 }
        yield* Effect.logInfo(
          `model fallback: ${event.model.providerID}/${event.model.id} failed, continuing with ${model.providerID}/${model.id}`,
        )
      }),
    )
    yield* ctx.session.hook("experimental.idle", (event) =>
      Effect.gen(function* () {
        const turn = turns.get(event.sessionID)
        if (turn === undefined) return
        turns.delete(event.sessionID)
        // Back to the user's choice, unless they picked another model themselves meanwhile.
        const session = yield* ctx.session
          .get({ sessionID: event.sessionID })
          .pipe(Effect.orElseSucceed(() => undefined))
        if (session?.model && !same(session.model, models[turn.index]!)) return
        yield* ctx.session
          .switchModel({ sessionID: event.sessionID, model: turn.from })
          .pipe(
            Effect.catch((cause) =>
              Effect.logWarning("model fallback: could not return to the chosen model", { cause }),
            ),
          )
      }),
    )
  }),
})
