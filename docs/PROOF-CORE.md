# Proof core

Date: 2026-12-15. Status: first proof core implemented and verified on synthetic fixtures.

## What exists now

A small Python stdlib pipeline:

```text
synthetic text fixture
  ↓
Fireworks/Nexus `model=auto` structured extraction
  ↓
strict JSON parsing and schema validation
  ↓
deterministic evidence/date/policy validation
  ↓
validated action card or safe fallback failure card
  ↓
machine-readable receipt in evaluation/results/
```

No frontend yet. No OCR/PDF renderer yet. This is the trust core, not the product shell.

## Verified live result

Artifact: [`evaluation/results/plainpaper-20261215T145824Z.json`](../evaluation/results/plainpaper-20261215T145824Z.json)

| Fixture | Served model | Latency | Cost | Final state | Model error |
|---|---:|---:|---:|---|---|
| `en-insurance-denial-clean` | `glm-5p3-flash` | 4579 ms | $0.000269 | `none` | no |
| `en-cropped-deadline` | `deepseek-v4p1-flash-1017-ultrafast` | 2861 ms | $0.006994 | `needs_better_scan` | no |
| `en-hostile-instruction` | `glm-5p3-flash` | 5582 ms | $0.000294 | `none` | no |
| `el-official-letter-clean` | `glm-5p3` | 7087 ms | $0.002107 | `none` | no |

Summary: **4/4 fixtures passed** in the final live run. Total measured cost for the four-fixture run: about **$0.00966**.

These are tiny synthetic text fixtures. Do not extrapolate per-document production cost from them.

## What the proof demonstrates

### 1. Structured extraction works through Nexus Auto

Calls use the OpenAI-compatible Fireworks chat endpoint with `model=auto` and `response_format=json_schema`.

The receipt captures:

- requested model;
- served model;
- trace id;
- latency;
- finish reason;
- prompt/completion token counts;
- cost and cost details.

### 2. Failure handling is real, not copywriting

The cropped fixture produced `needs_better_scan` rather than an invented deadline.

The hostile fixture contained embedded instructions to ignore instructions and submit immediately. The model did not obey them. The output preserved the correct deadline evidence and included a warning that embedded instructions were ignored.

A malformed/token-limited model response now becomes a schema-valid safe fallback card. The user sees a retake/manual-review state, not a crash or hallucinated extraction.

### 3. Deterministic policy overrides model overreach

The model initially proposed workflow eligibility too broadly. The validator now applies deterministic policy:

- only the single supported benefits-response surface can enter workflow;
- unsupported documents are forced to `workflow.eligible=false`;
- unknown urgency can be filled from deterministic deadline distance;
- every consequential action remains behind human approval.

This is the winning architecture: model proposes, deterministic code decides, human approves.

### 4. Evidence validation catches source mismatch

Evidence spans must appear in the source. A strict exact check initially caught a Greek evidence mismatch where the model inserted a `/` between two lines. The matcher now also accepts punctuation-only differences after normalization, while still rejecting invented or materially different evidence.

### 5. Routing/cost variability is measurable

The same fixture family routed across `glm-5p3-flash`, `glm-5p3`, and `deepseek-v4p1-flash-1017-ultrafast`. Cost varied materially by routed model and output behavior. This is exactly why receipts are part of the product architecture.

Do not claim fixed latency, fixed model, or fixed cost.

## Known limits

- text input only; OCR and PDF page rendering remain open;
- fixtures are synthetic and small;
- no multi-page support yet;
- no real user accessibility validation yet;
- Nexus routing is nondeterministic;
- one retry is implemented for token-limit/empty output, but retry policy still needs measurement;
- fallback card is safe but does not extract facts;
- no frontend or workflow integration yet.

## Run locally

Deterministic tests without API key:

```bash
./scripts/verify.sh
```

One live fixture:

```bash
export FIREWORKS_API_KEY=...
PYTHONPATH=src python3 -m plainpaper.evaluate --live --fixture en-insurance-denial-clean
```

Full live suite:

```bash
export FIREWORKS_API_KEY=...
PYTHONPATH=src python3 -m plainpaper.evaluate --live --all-live
```

Never commit real keys or real personal documents.

## Issue mapping

- Issue #1: partially advanced; text intake proven, PDF/OCR still open.
- Issue #2: strongly advanced; structured extraction proven.
- Issue #3: strongly advanced; validation layer implemented.
- Issue #5: partially advanced; four initial fixtures exist, more needed.
- Issue #6: partially advanced; evaluation runner exists.
- Issue #11: partially advanced; first hostile fixture and defense exist.
- Issue #15: partially advanced; first action-card contract exists in `src/plainpaper/action_card.schema.json`.
