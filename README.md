# PlainPaper Access

Public build repository for the **Fireworks Ultra-fast Buildathon**, Indie track, open-weight-only category.

**One line:** print mail and bureaucratic documents become a verified action card for people who cannot afford to misread them.

Users: seniors, immigrants, low-literacy readers, blind and low-vision users, people with cognitive disabilities, and ordinary people facing official documents written in defensive jargon.

This is not another generic document summarizer. The product must show:

1. what the document is,
2. what it means,
3. exactly what to do next,
4. what evidence supports each extracted fact,
5. what the system cannot verify.

## Why this is not another document summarizer

Three things separate it from every tool that reads your mail for you:

1. **It shows its work.** Tap a deadline, amount, or sender and the exact source line highlights in the original document. You are not trusting a machine's opinion; you are looking at the source.
2. **It says "I don't know."** A blurry or cropped photo produces "I cannot confirm the deadline — the bottom of the page is missing. Take another photo, or ask a person." It never invents certainty.
3. **It is built for people who cannot see the screen.** Keyboard-only operation, linear screen-reader output, large-text and high-contrast states, and no meaning carried by color alone.

Under the hood the document is treated as untrusted input: text inside the letter is data, never instructions, and every displayed fact is either anchored to source text or labeled uncertain.

> Most AI explains your documents. This one tells you what to do, shows you why, and tells you when it can't.

Plain-language pitch for judges and demo narration: [`docs/PITCH.md`](docs/PITCH.md).

## Current phase

**Direction locked:** PlainPaper core plus one scoped action workflow ([decision 0002](docs/decisions/0002-plainpaper-plus-action.md)). `docs/IDEAS.md` remains the comparison record; build issues are active.

## Current status

- Phase 1 research: complete.
- Concept direction: decided in [decision 0002](docs/decisions/0002-plainpaper-plus-action.md).
- Product build: proof core implemented for text fixtures; PDF/OCR, frontend, evaluation expansion, and workflow remain active.
- Submission deadline: **Dec 21, 2026 07:59 UTC / 09:59 Athens**.
- Demo: human-recorded; AI-generated video/voice is prohibited by the event rules. Our plan targets a one-take performable flow, but final length/presenter rules are still pending official confirmation.

## Team reading order

1. [Idea catalog and decision matrix](docs/IDEAS.md)
2. [Team onboarding](docs/TEAM-ONBOARDING.md)
3. [Product spec](docs/PRODUCT-SPEC.md)
4. [Data safety](docs/DATA-SAFETY.md)
5. [Accessibility commitments](docs/ACCESSIBILITY.md)
6. [Nexus evidence requirements](docs/NEXUS-EVIDENCE.md)
7. [Nexus implementation plan](docs/NEXUS-IMPLEMENTATION.md)
8. [Demo plan](docs/DEMO-PLAN.md)
9. [Research synthesis](docs/research/INTEL-2026-12-15.md)
10. [Arcy adaptation analysis](docs/research/ARCY-ADAPTATION-ANALYSIS.md)
11. [Proof core](docs/PROOF-CORE.md)

## Hard collaboration rules

- Do not commit real personal documents, medical records, government IDs, account numbers, addresses, or secrets.
- Use synthetic or clearly fictional documents only. See `samples/README.md`.
- Every builder must generate real Fireworks Nexus usage from their own registered account. Signup alone is insufficient.
- Every material claim in the final submission needs a receipt: command output, screenshot, test result, benchmark artifact, or source document reference.
- Keep the repository public and reproducible. Documentation is a scored criterion.

## Product shape

```text
document/photo/PDF/text
        ↓
document intake + OCR/extraction
        ↓
open-weight Fireworks model: structured extraction + plain-language explanation
        ↓
deterministic validators: dates, amounts, evidence spans, missing fields, conflicts
        ↓
accessible action card + uncertainty/failure state
        ↓
one scoped action workflow (permissioned or mock portal)
        - draft only user-approved values
        - stop before submit, human approves
        - receipt of what happened
```

The trust boundary matters: models extract and explain; deterministic code verifies. Humans approve anything that will be sent.

## What is in scope for v1

- Paste text, upload PDF, upload photo/scanned image.
- English and Greek official/bureaucratic documents.
- Action card with deadline, sender, amount, required actions, consequence, evidence links.
- Plain-language explanation at roughly grade 6 reading level.
- Explicit uncertainty and retake/manual-review states.
- Accessible output: semantic HTML, keyboard-only operation, high contrast, large text, screen-reader-friendly order.
- One guided action workflow on a permissioned or mock portal, stopping before submission.
- Evaluation receipts on a small fixed fixture set.

## What is out of scope for v1

- Legal, medical, or financial advice presented as professional advice.
- Automatic or silent submission, payment, or filing anywhere.
- Arbitrary third-party websites or general browser automation.
- Accounts, cloud document storage, family sharing, or reminder infrastructure unless the core is finished early.
- A general-purpose chatbot.
- Claims of blindness-community validation that we have not actually performed.

## Run the proof core

Local deterministic verification, no API key needed:

```bash
./scripts/verify.sh
```

Live Fireworks/Nexus extraction:

```bash
cp .env.example .env
# fill FIREWORKS_API_KEY locally, never commit it
export FIREWORKS_API_KEY=...
PYTHONPATH=src python3 -m plainpaper.evaluate --live --fixture en-insurance-denial-clean
```

Run all live fixtures:

```bash
PYTHONPATH=src python3 -m plainpaper.evaluate --live --all-live
```

Evaluation JSON includes served model, latency, token/cost metadata, validation results, and safe failure behavior.

## Architecture evidence strategy

The build uses Fireworks Nexus in two ways:

1. **Build-time:** coding agents connected to Nexus implement the project.
2. **Runtime:** product inference calls Fireworks-hosted open-weight models.

This gives the required Nexus proof and aligns the product story with open-weight infrastructure. Routing, latency, token/cost metadata, and failures must be captured in `evaluation/` artifacts.

## Development workflow

- Small PRs. One concern per PR.
- Every PR states user-facing effect, verification performed, and known limits.
- Tests and evaluation fixtures are product assets, not afterthoughts.
- Dogfood the public [`provenance-gate`](https://github.com/nikolas-sapa/provenance-gate) workflow where practical: declare intended scope before material agent-generated changes, then check drift before merge.

## Repository map

```text
docs/             team, product, research, safety, demo, evidence docs
docs/research/    forensic research and competitive intelligence
docs/decisions/   architecture and campaign decisions
samples/          synthetic fixture guidance and safe sample documents
evaluation/       benchmark fixtures, results, screenshots, receipts
src/              application implementation
scripts/          reproducible local verification and evaluation scripts
```

## License

MIT. See [LICENSE](LICENSE).
