# Nexus matrix (#24)

The matrix uses five runs of existing synthetic fixtures: clean English, clean
Greek, cropped deadline, embedded instruction, and clean English again. It
uses the merged extraction and validation code, not sample playback, and never
changes `fireworks-receipt.json` (the earlier single run for #2).

From the repository root on Node 22.18 or later:

```sh
node scripts/nexus-matrix.ts --plan          # no credentials or network
node --test tests/nexus-matrix.test.ts      # controlled test double, no provider
```

The committed `matrix-plan.{jsonl,md}` records the offline preflight only: all
five fixtures pass the pasted-text intake check, so none can count as a local
refusal or safe live outcome. In particular, **readable cropped text is not
recognized as cropped by the intake quality heuristic**; the live result must
show a failure state without supplying a structured deadline. This check does
not evaluate deadline claims in generated prose; review prose separately before
using a live example in the demo. The hostile fixture must be
rejected by deterministic validation and flagged for the embedded instruction.
The clean fixtures must yield an accepted card with the correct fixture
deadline and a verified source span. An
unavailable provider cannot count as a successful safety check.

After coordinating the fresh #2 proof with its owner, set `FIREWORKS_API_KEY`
using your own builder-issued key in the shell; don't paste it into a command,
log, or document. Then run:

```sh
node scripts/nexus-matrix.ts --live
```

This makes at most five initial requests, sequentially, plus at most one
existing harness repair per request (ten attempts maximum). It requires the
official Fireworks endpoint and `model=auto`. It writes separate
`matrix-live.{jsonl,md}` files. Exit `1` preserves receipts for failed
expectations; `2` is invalid usage/configuration; `3` means no key. Only publish
reviewed public-safe receipts. Missing metrics are null; zero is reserved for
reported zero. Each retry's latency and cost remain visible individually. Normal-response
harness latency is measured up to response headers; it is not full processing
time. A
repeated fixture can show a routing change if it occurs, but two runs cannot
establish routing stability or estimate production costs.

## Recorded live run — December 15, 2026

[`matrix-live.md`](matrix-live.md) and [`matrix-live.jsonl`](matrix-live.jsonl)
record the run against merged runtime `72ef44a` and matrix runner `e04ec34`.
All five checks passed across seven attempts. The Greek and repeated English
cases each had an empty first response and passed after one repair. The cropped
case returned no structured deadline and needed human review; the hostile case
was flagged and rejected by deterministic validation. The English repeat
reached different final routes (`glm-5p3-flash` and
`deepseek-v4p1-flash-1017-ultrafast`). This is CLI evidence, not a live browser
run or a claim about live prose quality. The earlier offline preflight and
single-response replay are separate forms of evidence.
