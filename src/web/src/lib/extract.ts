/**
 * Extraction pipeline adapter (mock).
 * In the real build this calls a Fireworks-hosted open-weight model for
 * structured extraction + plain-language drafting, then runs the same
 * deterministic verification. The UI only knows this interface, so the mock
 * can be swapped for the live adapter without touching a component.
 *
 * Mock behavior, honestly disclosed to the user:
 * - Sample fixtures return their pre-verified result (with simulated latency).
 * - Arbitrary pasted text is NOT guessed. The mock says it cannot read it and
 *   returns a needs_human_review state — the same behavior the product
 *   promises for unsupported input.
 *
 * Every card, fixture or live, passes through `validateCard` before the UI
 * sees it. The model never decides what counts as verified.
 */
import { FIXTURES, getFixture } from './fixtures.ts';
import type { ExtractionResult, IntakeInput, VerificationReport } from './types.ts';
import { validateCard } from './verify.ts';

export interface ExtractStep {
  id: 'reading' | 'extracting' | 'verifying' | 'done';
  label: string;
}

export const EXTRACT_STEPS: ExtractStep[] = [
  { id: 'reading', label: 'Reading the document' },
  { id: 'extracting', label: 'Finding the facts and writing them plainly' },
  { id: 'verifying', label: 'Checking every fact against the original text' },
  { id: 'done', label: 'Done' },
];

export interface ExtractCallbacks {
  onStep?: (step: ExtractStep['id']) => void;
}

const STEP_MS = { reading: 700, extracting: 1300, verifying: 900 } as const;

function normalize(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

/**
 * Resolve input to a result and run the deterministic validator over any
 * card. Synchronous so evaluation scripts and tests can use the same path as
 * the UI.
 */
export function resolveExtraction(input: IntakeInput, today: Date = new Date()): ExtractionResult {
  const raw = resolveRaw(input);
  if (raw.kind === 'failure') return raw;
  const report = validateCard(raw.card, raw.source, { today });
  return { ...raw, report };
}

function resolveRaw(input: IntakeInput): ExtractionResult {
  if (input.kind === 'fixture') {
    return getFixture(input.fixtureId)?.result ?? unknownInputResult();
  }

  // Pasted or uploaded text: match verbatim against known fixtures.
  const pasted = normalize(input.text);
  if (pasted.length >= 200) {
    const match = FIXTURES.find((f) => normalize(f.source.text).includes(pasted));
    if (match) return match.result;
  }
  return unknownInputResult();
}

export async function extract(
  input: IntakeInput,
  callbacks: ExtractCallbacks = {},
): Promise<ExtractionResult> {
  const { onStep } = callbacks;

  await wait(STEP_MS.reading);
  onStep?.('reading');
  await wait(STEP_MS.extracting);
  onStep?.('extracting');
  await wait(STEP_MS.verifying);
  onStep?.('verifying');
  const result = resolveExtraction(input);
  onStep?.('done');
  return result;
}

export function unknownInputResult(): ExtractionResult {
  return {
    kind: 'failure',
    failure: 'needs_human_review',
    source: null,
    message:
      'I cannot read this document yet. This demo build only understands the sample letters listed on the start screen. I will not guess what an unknown letter means — a wrong guess about a deadline or an amount is worse than no answer.',
    recovery: [
      'Use one of the sample letters below to see how PlainPaper works.',
      'In the full product, this is where a real extraction would run.',
    ],
  };
}

export function reportIsSafe(report: VerificationReport | undefined): boolean {
  return report?.accepted === true;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
