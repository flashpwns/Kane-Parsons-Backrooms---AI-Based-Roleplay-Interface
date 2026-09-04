# AI gameplay adapter

`runAIGameTurn` is the product-layer bridge between free-form player text and
Custodian's deterministic session API. It deliberately runs in two phases:

1. The model selects one action from the observer's current allowlist.
2. Custodian resolves that action and commits its effects canonically.
3. The model renders the resulting observer-safe view as environment prose and
   optional audible dialogue.

The model never receives the objective projection. Hidden signals, locations,
and source identifiers are filtered through `inspectSessionObserver`, and model
output cannot mutate state directly. A model-selected action is revalidated by
`submitSessionAction` before execution.

If narration fails after an action commits, the result retains the advanced
session and falls back to literal observer-safe signal content. The client can
surface `diagnostics` without losing or repeating the canonical action.

```js
const { createOpenAIResponsesGenerator, runAIGameTurn } = require("custodian");

const generate = createOpenAIResponsesGenerator(); // OPENAI_API_KEY required
const result = await runAIGameTurn({
  session,
  observer: "player-view",
  player_input: "I ease the service door open and listen.",
  generate
});

if (!result.ok) throw new Error(result.error.details.reason);
session = result.session;
console.log(result.turn.environment);
for (const line of result.turn.dialogue) console.log(`${line.speaker}: ${line.text}`);
```

Set `OPENAI_MODEL` to choose a Responses API model. The built-in generator uses
Structured Outputs, does not store responses, and defaults to `gpt-5.4-mini`.
Applications may inject any async `generate` function with the same request
shape for local models, tests, or another provider.

## Host-owned authority adapter

An application that already owns a richer canonical session may pass a trusted
host adapter instead of creating a second Custodian session:

```js
const result = await runAIGameTurn({
  session: existingHostSession,
  observer,
  player_input,
  generate,
  host_adapter: {
    version: HOST_ADAPTER_VERSION,
    async runTurn({ session, observer, player_input, generate, trace }) {
      // Interpret, resolve, project, present, and validate through the host's
      // existing authorities. Do not create or replace `session`.
      return { ok: true, session, turn, diagnostics: [] };
    }
  }
});
```

`runTurn` receives exactly `{ session, observer, player_input, generate, trace }`
and must return exactly `{ ok: true, session, turn, diagnostics }`. The returned
`session` must be the same object by identity. Custodian rejects replacement
sessions with `host_session_identity_changed`; a host adapter therefore cannot
silently introduce a parallel session authority.

The host turn is
`custodian-ai-gameplay-host-turn@v1` with `status` (`resolved`, `clarification`,
or `rejected`), the unchanged `player_input`, nullable `action_outcome` and
`reason`, non-empty observer-safe `environment`, bounded `dialogue`, and
`canonical_event_refs`. The host remains responsible for canonical resolution,
persistence, observer projection, and presentation validation. Custodian owns
the stable package entry point, envelope validation, and session-identity guard.

## Developer-only turn traces

Pass a `trace` callback to receive one observer-safe diagnostic record after a
turn attempt. The callback is not part of the player-facing turn contract, and a
callback failure cannot alter or roll back simulation state. Each record includes
the raw utterance, selected permitted action, authoritative public outcome and
event references, an observer-safe before/after delta, the exact observer-visible
context supplied to generation, presentation or fallback, and any detected
failure class. It deliberately excludes the objective projection, private source
identifiers, and credentials.

The supported failure taxonomy is: agency break, knowledge break, continuity
break, tone break, institutional break, human break, and embodiment break. The
adapter assigns only failures it can prove at its boundary; the live harness adds
fixture-specific checks without treating legitimate blocked actions as defects.

The tone policy requests a fan-made, source-conscious interpretation shaped by
material observation, institutional language, recording artifacts, and spatial
uncertainty. It forbids claims of official canon, mystery exposition, hidden-state
leaks, and imitation of source dialogue.
