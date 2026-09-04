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
