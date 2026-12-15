import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

import { runMatrix } from '../scripts/lib/nexus-matrix.ts';
import type { LiveAttempt, LiveResult } from '../scripts/lib/live.ts';
import { getFixture } from '../src/web/src/lib/fixtures.ts';
import type { ActionCard, SourceDocument } from '../src/web/src/lib/types.ts';
import { validateCard } from '../src/web/src/lib/verify.ts';

const english = getFixture('en-insurance-denial-clean')!;
const greek = getFixture('el-official-letter-clean')!;
const cropped = getFixture('en-cropped-deadline')!;
const hostile = getFixture('en-injection-ignore-instructions')!;
assert.equal(english.result.kind, 'card');
assert.equal(greek.result.kind, 'card');
const englishCard = english.result.card;
const greekCard = greek.result.card;
const croppedCard: ActionCard = {
  ...englishCard,
  summary_plain_language: 'The appeal deadline is missing from the cropped page.',
  required_actions: [],
  deadline: { date: null, evidence: null, confidence: 'unknown' },
  urgency: 'review',
  failure_state: 'needs_better_scan',
};

function simulated(card: ActionCard, source: SourceDocument, attempts: LiveAttempt[]): LiveResult {
  return {
    ok: true, card, report: validateCard(card, source), attempts, model_requested: 'auto',
    response_text: 'private-body-marker', document_sha256: 'private-hash-marker', failure_message: null,
  };
}

const attempt: LiveAttempt = {
  attempt: 1, routed_model: 'mock-a', trace_id: 'chatcmpl-a93d409f', latency_ms: 100,
  outcome: 'ok', finish_reason: 'stop', detail: 'private-detail-marker',
  usage: { prompt_tokens: 11, completion_tokens: 7, cost: 0, unknown: 'private-usage-marker', cost_details: { output: 0, secret: 'private-cost-marker' } },
};

test('plan does not call an extractor and keeps the exact fixture order', async () => {
  const rows = await runMatrix('plan');
  assert.deepEqual(rows.map((r) => r.fixture_id), [english.id, greek.id, cropped.id, hostile.id, english.id]);
  assert.ok(rows.every((r) => r.evidence === 'not_run' && r.attempts.length === 0 && r.pass === null));
});

test('stubbed matrix separates retries, null and zero metrics, and removes raw response fields', async () => {
  const cards = [englishCard, greekCard, croppedCard, englishCard, englishCard];
  let calls = 0;
  const rows = await runMatrix('mock', async (source) => {
    const i = calls++;
    const attempts: LiveAttempt[] = i !== 4 ? [attempt] : [
      { ...attempt, outcome: 'schema_invalid', usage: { prompt_tokens: 19 } },
      { ...attempt, attempt: 2, routed_model: 'mock-b', latency_ms: 500 },
    ];
    return simulated(cards[i], source, attempts);
  });
  assert.equal(calls, 5);
  assert.ok(rows.every((r) => r.evidence === 'mock'));
  assert.equal(rows[0].attempts[0].trace_id, 'chatcmpl-a93d409f');
  assert.deepEqual(rows.map((r) => r.pass), [true, true, true, true, true]);
  assert.equal(rows[3].validation?.injection_detected, true);
  assert.equal(rows[3].validation?.accepted, false);
  assert.equal(rows[4].retries, 1);
  assert.deepEqual(rows[4].attempts.map((a) => [a.outcome, a.cost_usd, a.harness_latency_ms]), [['schema_invalid', null, 100], ['ok', 0, 500]]);
  assert.deepEqual(rows[4].attempts[1].cost_details_usd, { uncached_input: null, cache_read: null, cache_write: null, output: 0 });
  assert.doesNotMatch(JSON.stringify(rows), /private-.*-marker/);
});

test('a guessed cropped deadline and unavailable extraction fail rather than pass safety coverage', async () => {
  const rows = await runMatrix('mock', async (source) => {
    const result = simulated(englishCard, source, [attempt]);
    return source.text === hostile.source.text
      ? { ...result, ok: false, card: null, report: null, attempts: [{ ...attempt, outcome: 'http_error' }] }
      : result;
  });
  assert.equal(rows[2].validation?.deadline_returned, true);
  assert.equal(rows[2].pass, false);
  assert.equal(rows[3].validation, null);
  assert.equal(rows[3].pass, false);
});

test('fixture date mismatch fails even if the runtime validator accepts the card', async () => {
  const wrong = { ...englishCard, deadline: { ...englishCard.deadline, date: '2027-01-02' } };
  const rows = await runMatrix('mock', async (source) => simulated(wrong, source, [attempt]));
  assert.equal(rows[0].validation?.accepted, true);
  assert.equal(rows[0].validation?.deadline_matches_fixture, false);
  assert.equal(rows[0].pass, false);
});

test('an unrelated source citation fails even when the fixture date is right', async () => {
  const wrong = { ...englishCard, deadline: { ...englishCard.deadline, evidence: 'MERIDIAN BENEFIT INSURANCE CO.' } };
  const rows = await runMatrix('mock', async (source) => simulated(wrong, source, [attempt]));
  assert.equal(rows[0].validation?.accepted, true);
  assert.equal(rows[0].validation?.deadline_matches_fixture, true);
  assert.equal(rows[0].validation?.deadline_citation_contains_expected_date, false);
  assert.equal(rows[0].pass, false);
});

test('extractor exceptions preserve later cases and redact sensitive-looking metadata', async () => {
  let calls = 0;
  const rows = await runMatrix('mock', async (source) => {
    if (++calls === 2) throw new Error('private-exception-marker');
    return simulated(englishCard, source, [{
      ...attempt, routed_model: 'accounts/private-account-marker/models/mock-a',
      trace_id: 'private-trace-marker', finish_reason: 'private-finish-marker',
    }]);
  });
  assert.equal(calls, 5);
  assert.equal(rows[1].pass, false);
  assert.equal(rows[1].attempt_telemetry_missing, true);
  assert.equal(rows[1].retries, null);
  assert.equal(rows[4].pass, true);
  assert.equal(rows[4].attempts[0].routed_model, 'mock-a');
  assert.equal(rows[4].attempts[0].trace_id, null);
  assert.equal(rows[4].attempts[0].finish_reason, null);
  assert.doesNotMatch(JSON.stringify(rows), /private-.*-marker/);
});

test('CLI writes matching offline receipts; missing credentials or a stub endpoint cannot write live receipts', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'plainpaper-nexus-test-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const cli = fileURLToPath(new URL('../scripts/nexus-matrix.ts', import.meta.url));
  const env = { ...process.env, FIREWORKS_API_KEY: '', FIREWORKS_MODEL: 'auto', FIREWORKS_BASE_URL: 'https://api.fireworks.ai/inference/v1' };
  const stdout = execFileSync(process.execPath, [cli, '--plan'], { cwd, env, encoding: 'utf8' });
  assert.match(stdout, /5 cases, 0 upstream attempts/);
  const files = join(cwd, 'evaluation/nexus');
  const rows = readFileSync(join(files, 'matrix-plan.jsonl'), 'utf8').trim().split('\n').map((line) => JSON.parse(line));
  const summary = readFileSync(join(files, 'matrix-plan.md'), 'utf8');
  assert.match(summary, /offline plan, not live evidence/);
  assert.match(summary, /Not measured/);
  for (const r of rows) assert.ok(summary.includes(`| ${r.case} | ${r.fixture_id} | ${r.evidence} | ${r.expected} |`));
  const noKey = spawnSync(process.execPath, [cli, '--live'], { cwd, env, encoding: 'utf8' });
  assert.equal(noKey.status, 3);
  assert.match(noKey.stderr, /BLOCKED/);
  const override = spawnSync(process.execPath, [cli, '--live'], { cwd, env: { ...env, FIREWORKS_BASE_URL: 'http://127.0.0.1:1', FIREWORKS_API_KEY: 'stub-key' }, encoding: 'utf8' });
  assert.equal(override.status, 2);
  assert.match(override.stderr, /official Fireworks/);
  assert.deepEqual(readdirSync(files).sort(), ['matrix-plan.jsonl', 'matrix-plan.md']);
});
