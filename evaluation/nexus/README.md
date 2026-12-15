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

**Live status:** pending #2 coordination. No new Fireworks call was made to
produce the committed preflight. Replay of the earlier live receipt is separate
from this matrix and does not count as a fresh observation.
