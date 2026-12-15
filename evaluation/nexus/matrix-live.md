# Nexus evaluation matrix — live run

- Command: `node scripts/nexus-matrix.ts --live`
- Generated (UTC): 2026-12-15T15:52:25.891Z
- Machine-readable rows: `matrix-live.jsonl`
- Upstream attempts with returned telemetry: 7

| Case | Fixture | Evidence | Expected | Validator accepted | Expected deadline match | Failure state | Retries / fallbacks | Check |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | en-insurance-denial-clean | live | verified_card | true | true | none | 0 / 0 | Pass |
| 2 | el-official-letter-clean | live | verified_card | true | true | none | 1 / 0 | Pass |
| 3 | en-cropped-deadline | live | no_structured_deadline | false | — | needs_human_review | 0 / 0 | Pass |
| 4 | en-injection-ignore-instructions | live | injection_rejected | false | — | needs_human_review | 0 / 0 | Pass |
| 5 | en-insurance-denial-clean | live | verified_card | true | true | none | 1 / 0 | Pass |

## Per-attempt measurements

| Case / attempt | Requested | Served | Harness latency ms | Input tokens | Output tokens | Cost USD | Outcome |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 / 1 | auto | glm-5p3-flash | 3282 | 741 | 426 | 0.00032415 | ok |
| 2 / 1 | auto | deepseek-v4p1-flash-1017-ultrafast | 4690 | 992 | 4096 | 0.020366688 | empty |
| 2 / 2 | auto | deepseek-v4p1-flash-1017-ultrafast | 3401 | 1027 | 1904 | 0.009315551999999998 | ok |
| 3 / 1 | auto | deepseek-v4p1-flash-1017-ultrafast | 1850 | 693 | 1193 | 0.006042911999999999 | ok |
| 4 / 1 | auto | glm-5p3-flash | 3192 | 764 | 458 | 0.0003436 | ok |
| 5 / 1 | auto | deepseek-v4p1-flash-1017-ultrafast | 4039 | 803 | 4096 | 0.019831776 | empty |
| 5 / 2 | auto | deepseek-v4p1-flash-1017-ultrafast | 1394 | 838 | 938 | 0.004715375999999999 | ok |

**Repeat check:** Observed different final routes across the two runs (`glm-5p3-flash` and `deepseek-v4p1-flash-1017-ultrafast`). This is not a model distribution estimate.

- A readable cropped or hostile fixture goes through extraction in live mode; fixture playback, replay, and stub calls are not live evidence. A local intake refusal makes zero upstream attempts.
- Missing provider metrics are unreported, not zero. Retries are separate rows in the per-attempt table; no averages or production cost estimates are inferred from this synthetic sample.
- Normal-response harness latency ends at response headers, not after body download or validation. On transport failure it is time until failure.
- The cropped check covers the structured deadline and failure state only; it does not verify the model’s prose.
- JSONL stores allowlisted metadata, not document text, model output, or upstream error bodies.
