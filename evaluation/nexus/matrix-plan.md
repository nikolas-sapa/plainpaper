# Nexus evaluation matrix — offline plan, not live evidence

- Command: `node scripts/nexus-matrix.ts --plan`
- Generated (UTC): 2026-12-15T15:53:57.735Z
- Machine-readable rows: `matrix-plan.jsonl`
- Upstream attempts with returned telemetry: 0

| Case | Fixture | Evidence | Expected | Validator accepted | Expected deadline match | Date in cited span | Failure state | Retries / fallbacks | Check |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | en-insurance-denial-clean | not_run | verified_card | — | — | — | — | 0 / 0 | Not run |
| 2 | el-official-letter-clean | not_run | verified_card | — | — | — | — | 0 / 0 | Not run |
| 3 | en-cropped-deadline | not_run | no_structured_deadline | — | — | — | — | 0 / 0 | Not run |
| 4 | en-injection-ignore-instructions | not_run | injection_rejected | — | — | — | — | 0 / 0 | Not run |
| 5 | en-insurance-denial-clean | not_run | verified_card | — | — | — | — | 0 / 0 | Not run |

## Per-attempt measurements

| Case / attempt | Requested | Served | Harness latency ms | Input tokens | Output tokens | Cost USD | Outcome |
| --- | --- | --- | --- | --- | --- | --- | --- |

**Repeat check:** Not measured: the two clean-English runs did not both report a final routed model.

- A readable cropped or hostile fixture goes through extraction in live mode; fixture playback, replay, and stub calls are not live evidence. A local intake refusal makes zero upstream attempts.
- Missing provider metrics are unreported, not zero. Retries are separate rows in the per-attempt table; no averages or production cost estimates are inferred from this synthetic sample.
- Normal-response harness latency ends at response headers, not after body download or validation. On transport failure it is time until failure.
- The cropped check covers the structured deadline and failure state only; it does not verify the model’s prose.
- JSONL stores allowlisted metadata, not document text, model output, or upstream error bodies.
