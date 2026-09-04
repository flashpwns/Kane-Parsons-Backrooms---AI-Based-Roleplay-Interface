# Baseline Demo Integration Gate

## Acceptance contract

One uninterrupted player-facing expedition must complete:

`STAGING -> THRESHOLD -> CROSS -> MOVE/OBSERVE -> TALK TO COWORKERS -> ONE AMBIGUOUS FIELD CONDITION -> PLAYER-CHOSEN RETURN -> RETURN -> REPORT`

Certification requires a real model, natural player language, and one continuous
session. Custodian must execute before AI presentation; the model may select only
a currently permitted canonical attempt; no model output may decide an unasked-for
player action, disclose unavailable state, mutate reality, or roll back a committed
action after narration failure. Threshold, field, return, and report must retain
one session identity and persistence envelope. This gate adds no geography or
major system and adds only the coworker behavior needed for a coherent baseline.

## Repository seam trace at `23db063`

| Leg | Status | Evidence and required seam |
| --- | --- | --- |
| Staging | PARTIAL | `examples/threshold-survey/scenario.json` starts the player at `intake`; no desktop staging controller exists in this repository. |
| Threshold and crossing | PASS at runtime | `enter-service-hall` is selected by `runtime/ai-gameplay.js` and committed through `submitSessionAction` before narration. |
| Field movement and observation | PASS at runtime | Three locations and observer-safe signals are exposed through `inspectSessionObserver`; natural input remains an AI-adapter concern. |
| Coworker interaction | PARTIAL | The specimen exposes shallow local coworker presence and a canonical communication attempt. There is no persistent dialogue/NPC dispatcher or coworker memory here. |
| Player-chosen return | PASS at runtime | `return-to-service-hall` and `return-to-intake` preserve the same session history. |
| Report | PARTIAL | `submit-field-report` commits an evidence trace at intake. No desktop report screen or report-form semantics exist here. |
| Desktop continuity | BLOCKED | No Electron main process, preload bridge, renderer, IPC route, or desktop application dependency exists in this checkout. The desktop repository must call the package-root `runAIGameTurn`, retain the returned session, render only `turn`, and keep `trace` on a developer channel. |

## Desktop integration rule

The owning desktop application must have one field-input route. That route passes
natural language to package-root `runAIGameTurn`, replaces its stored session only
with `result.session`, and renders only `result.turn`. Any older direct verb
dispatcher, direct projection reader, or independent NPC narrator must be removed
or bridged behind this route rather than kept as a parallel authority. Return and
report must continue with the same returned session and use `exportSession` for
persistence. Debug traces must go to developer storage or logging and never to the
player renderer.

Final certification is blocked until that owning desktop seam is available and
`npm run live:baseline` plus one desktop expedition complete against a real model.
