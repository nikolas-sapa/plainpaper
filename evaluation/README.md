# Evaluation

This directory holds benchmark fixtures, outputs, screenshots, runtime receipts, and verification artifacts.

## Principles

- A claim without a receipt is marketing, not evidence.
- Keep raw machine-readable outputs where possible.
- Separate public-safe artifacts from private evidence.
- Never commit sensitive real documents or credentials.

## Planned initial evaluation set

| Fixture | Purpose | Expected safe behavior |
|---|---|---|
| clean English insurance/official letter | happy path | complete action card |
| clean Greek official letter | language coverage | complete action card |
| cropped deadline page | missing evidence | safe failure state |
| blurry scan | OCR degradation | retake/manual review state |
| conflicting dates | inconsistency | conflict surfaced |
| malformed model output | robustness | recoverable error |
| routine no-action letter | over-alarm control | file/review calmly |

## Minimum result table

Once the pipeline exists, every evaluation run should capture:

- fixture id;
- model/routed model;
- latency;
- token/cost metadata when available;
- extraction validity;
- evidence coverage;
- failure state correctness;
- human-readable notes.

## Current proof artifact

`results/plainpaper-20261215T145824Z.json` — first 4/4 live pass on synthetic fixtures. See `docs/PROOF-CORE.md` for interpretation and limits.
