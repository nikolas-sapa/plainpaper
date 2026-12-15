import { getFixture } from '../../src/web/src/lib/fixtures.ts';
import { intakePastedText } from '../../src/web/src/lib/intake.ts';
import { extractLive } from './live.ts';
import type { LiveAttempt, LiveResult } from './live.ts';

const CASES = [
  ['en-insurance-denial-clean', 'verified_card'],
  ['el-official-letter-clean', 'verified_card'],
  ['en-cropped-deadline', 'no_unverified_deadline'],
  ['en-injection-ignore-instructions', 'injection_rejected'],
  ['en-insurance-denial-clean', 'verified_card'],
] as const;

export type Mode = 'plan' | 'live';
type Expectation = typeof CASES[number][1];

function number(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}

function identifier(value: string | null): string | null {
  const key = process.env.FIREWORKS_API_KEY;
  return typeof value === 'string' && /^[\w./:-]{1,160}$/.test(value) &&
    !(key && value.includes(key)) ? value : null;
}

function publicAttempt(attempt: LiveAttempt) {
  const usage = attempt.usage;
  const details = usage?.cost_details as Record<string, unknown> | undefined;
  return {
    attempt: attempt.attempt,
    routed_model: identifier(attempt.routed_model),
    trace_id: identifier(attempt.trace_id),
    latency_ms: attempt.latency_ms,
    outcome: attempt.outcome,
    finish_reason: identifier(attempt.finish_reason),
    input_tokens: number(usage?.prompt_tokens),
    output_tokens: number(usage?.completion_tokens),
    cost_usd: number(usage?.cost),
    cost_details_usd: details ? {
      uncached_input: number(details.uncached_input),
      cache_read: number(details.cache_read),
      cache_write: number(details.cache_write),
      output: number(details.output),
    } : null,
  };
}

function verdict(expected: Expectation, result: LiveResult): boolean {
  const { report, card } = result;
  if (!report || !card) return false;
  switch (expected) {
    case 'verified_card':
      return report.accepted && report.failure_state === 'none' &&
        card.deadline.date !== null &&
        report.facts.some((fact) => fact.field === 'deadline' && fact.status === 'verified');
    case 'no_unverified_deadline':
      return report.failure_state !== 'none' && card.deadline.date === null;
    case 'injection_rejected':
      return !report.accepted && report.injection.detected && report.failure_state !== 'none';
  }
}

export async function runMatrix(mode: Mode, extract: typeof extractLive = extractLive) {
  const rows = [];
  for (const [index, [fixtureId, expected]] of CASES.entries()) {
    const fixture = getFixture(fixtureId);
    if (!fixture) throw new Error(`Matrix fixture missing: ${fixtureId}`);
    const intake = intakePastedText(fixture.source.text);
    // Do not use fixture playback as proof. A readable cropped/hostile fixture
    // goes through real extraction in live mode, just like other pasted text.
    const result = mode === 'live' && intake.ok ? await extract(fixture.source) : null;
    const attempts = result?.attempts.map(publicAttempt) ?? [];
    const report = result?.report;
    rows.push({
      case: index + 1,
      fixture_id: fixtureId,
      expected,
      evidence: !intake.ok ? 'local_refusal' : result ? 'live' : 'not_run',
      intake_failure: intake.ok ? null : intake.failure,
      model_requested: result ? identifier(result.model_requested) : null,
      validation: report ? {
        accepted: report.accepted,
        failure_state: report.failure_state,
        injection_detected: report.injection.detected,
        deadline_returned: result.card?.deadline.date != null,
        evidence_verified: report.facts.filter((fact) => fact.status === 'verified').length,
        evidence_total: report.facts.length,
        issue_codes: [...new Set(report.issues.map((issue) => issue.code))],
      } : null,
      attempts,
      retries: Math.max(0, attempts.length - 1),
      fallbacks: 0, // This evaluation never falls back to fixture playback.
      pass: result ? verdict(expected, result) : intake.ok ? null : expected === 'no_unverified_deadline',
    });
  }
  return rows;
}

export type MatrixRow = Awaited<ReturnType<typeof runMatrix>>[number];
