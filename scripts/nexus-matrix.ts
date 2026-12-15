/** Issue #24: synthetic-only eval; `--plan` never contacts an upstream. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { BASE_URL, DEFAULT_MODEL } from './lib/live.ts';
import { runMatrix } from './lib/nexus-matrix.ts';
import type { MatrixRow, Mode } from './lib/nexus-matrix.ts';

const COMMAND = 'node scripts/nexus-matrix.ts';
const OUTPUT = 'evaluation/nexus';

function repeatSummary(rows: MatrixRow[]): string {
  const first = rows[0].attempts.at(-1)?.routed_model;
  const last = rows.at(-1)?.attempts.at(-1)?.routed_model;
  if (!first || !last) return 'Not measured: the two clean-English runs did not both report a final routed model.';
  if (first === last) return `Both runs ended with the same public model slug (\`${first}\`). Account namespaces are not published; this does not establish stable routing.`;
  return `Observed different final model slugs across the two runs (\`${first}\` and \`${last}\`). This is not a model distribution estimate.`;
}

function markdown(mode: Mode, at: string, rows: MatrixRow[], basename: string): string {
  const display = (value: string | number | boolean | null) => value === null ? '—' : String(value);
  return [
    `# Nexus evaluation matrix — ${mode === 'plan' ? 'offline plan, not live evidence' : 'live run'}`,
    '',
    `- Command: \`${COMMAND} --${mode}\``,
    `- Generated (UTC): ${at}`,
    `- Machine-readable rows: \`${basename}.jsonl\``,
    `- Upstream attempts with returned telemetry: ${rows.reduce((sum, row) => sum + row.attempts.length, 0)}`,
    '',
    '| Case | Fixture | Evidence | Expected | Validator accepted | Expected deadline match | Date in cited span | Failure state | Retries / fallbacks | Check |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    ...rows.map((r) => `| ${r.case} | ${r.fixture_id} | ${r.evidence} | ${r.expected} | ${display(r.validation?.accepted ?? null)} | ${display(r.validation?.deadline_matches_fixture ?? null)} | ${display(r.validation?.deadline_citation_contains_expected_date ?? null)} | ${display(r.validation?.failure_state ?? r.intake_failure)} | ${display(r.retries)} / ${r.fallbacks} | ${r.pass === null ? 'Not run' : r.pass ? 'Pass' : r.attempt_telemetry_missing ? 'Fail (telemetry unavailable)' : 'Fail'} |`),
    '',
    '## Per-attempt measurements',
    '',
    '| Case / attempt | Requested | Served | Harness latency ms | Input tokens | Output tokens | Cost USD | Outcome |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
    ...rows.flatMap((r) => r.attempts.map((a) => `| ${r.case} / ${a.attempt} | ${display(r.model_requested)} | ${display(a.routed_model)} | ${display(a.harness_latency_ms)} | ${display(a.input_tokens)} | ${display(a.output_tokens)} | ${display(a.cost_usd)} | ${a.outcome} |`)),
    '',
    `**Repeat check:** ${repeatSummary(rows)}`,
    '',
    '- A readable cropped or hostile fixture goes through extraction in live mode; fixture playback, replay, and stub calls are not live evidence. A local intake refusal makes zero upstream attempts.',
    '- Missing provider metrics are unreported, not zero. Retries are separate rows in the per-attempt table; no averages or production cost estimates are inferred from this synthetic sample.',
    '- Normal-response harness latency ends at response headers, not after body download or validation. On transport failure it is time until failure.',
    '- The cropped check covers the structured deadline and failure state only; it does not verify the model’s prose.',
    '- JSONL stores allowlisted metadata, not document text, model output, or upstream error bodies.',
    '',
  ].join('\n');
}

async function main(args: string[]): Promise<number> {
  if (args.length !== 1 || (args[0] !== '--plan' && args[0] !== '--live')) {
    console.error(`Usage: ${COMMAND} --plan | --live`);
    return 2;
  }
  const mode = args[0] === '--plan' ? 'plan' : 'live';
  if (mode === 'live') {
    if (BASE_URL !== 'https://api.fireworks.ai/inference/v1' || DEFAULT_MODEL !== 'auto') {
      console.error('Live evidence requires the official Fireworks inference endpoint and model=auto.');
      return 2;
    }
    if (!process.env.FIREWORKS_API_KEY?.trim()) {
      console.error('BLOCKED: FIREWORKS_API_KEY is not set. Use a builder-owned key after coordinating #2.');
      return 3;
    }
  }

  const rows = await runMatrix(mode);
  const at = new Date().toISOString();
  const filename = `matrix-${mode}`;
  mkdirSync(OUTPUT, { recursive: true });
  writeFileSync(join(OUTPUT, `${filename}.jsonl`), rows.map((r) => JSON.stringify({ generated_at: at, ...r })).join('\n') + '\n');
  writeFileSync(join(OUTPUT, `${filename}.md`), markdown(mode, at, rows, filename));
  const attempts = rows.reduce((sum, row) => sum + row.attempts.length, 0);
  console.log(`${mode}: ${rows.length} cases, ${attempts} upstream attempts recorded; reports in ${OUTPUT}/${filename}.{jsonl,md}`);
  return rows.some((r) => r.pass === false) ? 1 : 0;
}

process.exitCode = await main(process.argv.slice(2));
