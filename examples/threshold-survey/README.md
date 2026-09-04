# Threshold Survey

A small, original, fan-made scenario for exercising Custodian's playable AI
turn loop. It borrows the reference pack's editorial posture—material detail,
archival uncertainty, and bounded observation—without copying source dialogue,
frames, or story events.

From the repository root:

```sh
OPENAI_API_KEY=... npm run play
```

Enter natural-language attempts such as `I pass through the freestanding frame`
or `make a field note about the hum`. Use `/quit` to stop. The sample remains in
memory only; persistence can be added by a client through `exportSession`.

For the noninteractive Baseline Demo evidence suite, make the key available to
the process and run:

```sh
npm run live:baseline
```

The suite runs three compact scripted sessions, stops early if a repeated failure
class provides enough evidence, and writes an ignored JSONL trace under
`artifacts/ai-gameplay-traces/`. Trace rows contain only raw player text,
permitted action selection, public action outcome and event references,
observer-safe before/after context, rendered presentation, and the Baseline Demo
failure taxonomy. They never contain API credentials or the objective projection.
