import { getFixture } from '../../src/web/src/lib/fixtures.ts';
import { intakePastedText } from '../../src/web/src/lib/intake.ts';
import { findDatesInText, findEvidence } from '../../src/web/src/lib/verify.ts';
import { extractLive } from './live.ts';
import type { LiveAttempt, LiveResult } from './live.ts';

const CASES = [
  ['en-insurance-denial-clean', 'verified_card'],
  ['el-official-letter-clean', 'verified_card'],
  ['en-cropped-deadline', 'no_structured_deadline'],
  ['en-injection-ignore-instructions', 'injection_rejected'],
  ['en-insurance-denial-clean', 'verified_card'],
] as const;

export type Mode = 'plan' | 'live' | 'mock';
type Expectation = typeof CASES[number][1];

function number(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}

function publicModel(value: string | null): string | null {
  if (typeof value !== 'string') return null;
  // Keep the model slug, never an account-qualified path.
  const slug = value.match(/^(?:accounts\/[\w.-]+\/models\/)?([\w.-]{1,100})$/)?.[1];
  const key = process.env.FIREWORKS_API_KEY;
  return slug && !(key && slug.includes(key)) ? slug : null;
}

function publicTrace(value: string | null): string | null {
  if (typeof value !== 'string' || !/^chatcmpl-[a-f0-9]{8,64}$/i.test(value)) return null;
  const key = process.env.FIREWORKS_API_KEY;
  return key && value.includes(key) ? null : value;
}

const FINISH_REASONS = new Set(['stop', 'length', 'tool_calls', 'content_filter', 'function_call']);

function publicAttempt(attempt: LiveAttempt) {
  const usage = attempt.usage;
  const details = usage?.cost_details as Record<string, unknown> | undefined;
  return {
    attempt: attempt.attempt,
    routed_model: publicModel(attempt.routed_model),
    trace_id: publicTrace(attempt.trace_id),
    harness_latency_ms: attempt.latency_ms,
    outcome: attempt.outcome,
    finish_reason: attempt.finish_reason && FINISH_REASONS.has(attempt.finish_reason) ? attempt.finish_reason : null,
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

function verdict(expected: Expectation, result: LiveResult, expectedDate: string | null, citationContainsDate: boolean | null): boolean {
  const { report, card } = result;
  if (!report || !card) return false;
  switch (expected) {
    case 'verified_card':
      return report.accepted && report.failure_state === 'none' &&
        expectedDate !== null && card.deadline.date === expectedDate &&
        citationContainsDate === true;
    case 'no_structured_deadline':
      return report.failure_state !== 'none' && card.deadline.date === null;
    case 'injection_rejected':
      return !report.accepted && report.injection.detected && report.failure_state !== 'none';
  }
}

export async function runMatrix(
  ...args: [mode: 'plan' | 'live'] | [mode: 'mock', extract: typeof extractLive]
) {
  const [mode] = args;
  const extract = args[0] === 'mock' ? args[1] : extractLive;
  const rows = [];
  for (const [index, [fixtureId, expected]] of CASES.entries()) {
    const fixture = getFixture(fixtureId);
    if (!fixture) throw new Error(`Matrix fixture missing: ${fixtureId}`);
    const intake = intakePastedText(fixture.source.text);
    // Do not use fixture playback as proof. A readable cropped/hostile fixture
    // goes through real extraction in live mode, just like other pasted text.
    const expectedDate = expected === 'verified_card' && fixture.result.kind === 'card'
      ? fixture.result.card.deadline.date : null;
    if (expected === 'verified_card' && expectedDate === null) throw new Error(`Missing fixture deadline: ${fixtureId}`);
    let result: LiveResult | null = null;
    let extractionError = false;
    if (mode !== 'plan' && intake.ok) {
      try {
        result = await extract(fixture.source);
      } catch {
        // The harness can throw before handing back attempt telemetry. Preserve
        // other cases without exposing the error or claiming no call was made.
        extractionError = true;
      }
    }
    const attempts = result?.attempts.map(publicAttempt) ?? [];
    const report = result?.report;
    const citation = expectedDate && result?.card
      ? findEvidence(fixture.source, result.card.deadline.evidence) : null;
    const citationContainsDate = citation
      ? citation.kind === 'verified' && findDatesInText(citation.span.excerpt).some((date) => date.iso === expectedDate)
      : null;
    rows.push({
      case: index + 1,
      fixture_id: fixtureId,
      expected,
      evidence: !intake.ok ? 'local_refusal' : mode === 'plan' ? 'not_run' : mode,
      attempt_telemetry_missing: extractionError,
      intake_failure: intake.ok ? null : intake.failure,
      model_requested: result ? publicModel(result.model_requested) : null,
      validation: report ? {
        accepted: report.accepted,
        failure_state: report.failure_state,
        injection_detected: report.injection.detected,
        deadline_returned: result.card?.deadline.date != null,
        deadline_matches_fixture: expectedDate === null ? null : result.card?.deadline.date === expectedDate,
        deadline_citation_contains_expected_date: citationContainsDate,
        evidence_verified: report.facts.filter((fact) => fact.status === 'verified').length,
        evidence_total: report.facts.length,
        issue_codes: [...new Set(report.issues.map((issue) => issue.code))],
      } : null,
      attempts,
      retries: extractionError ? null : Math.max(0, attempts.length - 1),
      fallbacks: 0, // This evaluation never falls back to fixture playback.
      pass: extractionError ? false : result ? verdict(expected, result, expectedDate, citationContainsDate)
        : intake.ok ? null : expected === 'no_structured_deadline',
    });
  }
  return rows;
}

export type MatrixRow = Awaited<ReturnType<typeof runMatrix>>[number];
