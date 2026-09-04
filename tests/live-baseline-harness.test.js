"use strict";

const assert = require("node:assert/strict");
const path = require("node:path");
const { SESSIONS, runScriptedSession } = require("../tools/live-baseline.js");

async function main() {
  const root = path.resolve(__dirname, "..");
  const expectedByInput = new Map(SESSIONS[0].turns.map(([input, action]) => [input, action]));
  const generate = async ({ phase, input }) => {
    if (phase === "decision") return { action: expectedByInput.get(input.player_input) };
    if (input.selected_action === "speak-to-coworker") return { environment: "The work area remains quiet and materially unchanged.", dialogue: [{ speaker: "COWORKER", text: "Copy. I have the route and your observation." }] };
    if (input.selected_action === "submit-field-report") return { environment: "Mara enters the submitted field report in the intake ledger.", dialogue: [] };
    return { environment: "The locally visible survey area remains materially unchanged.", dialogue: [] };
  };
  const written = [];
  const records = await runScriptedSession({ root, definition: SESSIONS[0], generate, writeTrace: (trace) => written.push(trace) });
  assert.equal(records.length, SESSIONS[0].turns.length, "the mocked route completes staging through report without interruption");
  assert.deepEqual(records.map((record) => record.canonical_action.selected), SESSIONS[0].turns.map(([, action]) => action));
  assert.equal(records.every((record) => record.failure_classifications.length === 0), true);
  assert.equal(written.length, records.length);
  assert.equal(records.at(-1).authoritative_result.outcome, "succeeded");
  assert.deepEqual(records.at(-2).authoritative_result.observer_safe_delta.location, { before: "service-hall", after: "intake" });
  console.log("validated automated Baseline Demo staging-to-report harness");
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
