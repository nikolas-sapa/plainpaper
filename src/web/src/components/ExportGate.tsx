import { useId, useState } from 'react';
import type { ActionCard, SourceDocument, VerificationReport } from '../lib/types';
import { formatDeadlineDate } from '../lib/verify';
import { URGENCY_COPY } from '../lib/urgency';

/**
 * Export gate. PlainPaper never sends anything by itself; a human approves
 * before any summary leaves the screen. When the checker found problems, the
 * export is a review copy that carries the warnings.
 */
export function ExportGate({
  card,
  report,
  source,
}: {
  card: ActionCard;
  report: VerificationReport | undefined;
  source: SourceDocument;
}) {
  const [approved, setApproved] = useState(false);
  const [shown, setShown] = useState(false);
  const [copied, setCopied] = useState(false);
  const id = useId();

  const blocked = report ? !report.accepted : false;
  const text = buildExportText(card, source, report);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="card-section export-gate" aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`}>Share this summary with a person</h2>
      <p>
        PlainPaper never sends anything by itself. You can copy a plain-text summary to show a
        relative, a caseworker, or a helpline.
      </p>
      {blocked ? (
        <p className="consequence">
          The checker found problems with this card. Ask a person to check the letter first; the
          copy you can make includes those warnings.
        </p>
      ) : null}
      <div className="intake-actions">
        <label htmlFor={`${id}-approve`} className="check-label">
          <input
            id={`${id}-approve`}
            type="checkbox"
            checked={approved}
            onChange={(e) => {
              setApproved(e.target.checked);
              if (!e.target.checked) setShown(false);
            }}
          />
          I have read this card and approve sharing this summary.
        </label>
        <button type="button" className="btn" disabled={!approved} onClick={() => setShown(true)}>
          Prepare summary
        </button>
      </div>
      {shown ? (
        <div style={{ marginTop: '1rem' }}>
          <label htmlFor={`${id}-text`} className="check-label" style={{ display: 'block', marginBottom: '0.5rem' }}>
            Review copy
          </label>
          <textarea
            id={`${id}-text`}
            readOnly
            value={text}
            className="export-text"
          />
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => void copy()}
            style={{ marginTop: '0.75rem' }}
          >
            {copied ? 'Copied' : 'Copy text'}
          </button>
          <p aria-live="polite" className="hint">
            {copied ? 'Summary copied to the clipboard.' : ''}
          </p>
        </div>
      ) : null}
    </section>
  );
}

function buildExportText(card: ActionCard, source: SourceDocument, report: VerificationReport | undefined): string {
  const lines = [
    'PlainPaper Access — review copy',
    `Document: ${card.document_type ?? 'unknown'}`,
    `Urgency: ${URGENCY_COPY[card.urgency].label}`,
    '',
    card.summary_plain_language,
    '',
    `Deadline: ${formatDeadlineDate(card.deadline.date) ?? 'not confirmed'}`,
    ...card.amounts.map((a) => `${a.label}: ${a.value ?? 'not stated'}`),
    `From: ${card.sender.name ?? 'not identified'}`,
    '',
    'What to do:',
    ...(card.required_actions.length > 0
      ? card.required_actions.map((a, i) => `${i + 1}. ${a.text}`)
      : ['No action listed.']),
    '',
    ...(card.things_not_to_do.length > 0
      ? ['Do not:', ...card.things_not_to_do.map((t) => `- ${t}`), '']
      : []),
    ...(card.consequence_if_ignored ? [`If you do nothing: ${card.consequence_if_ignored}`, ''] : []),
    ...(card.uncertainties.length > 0
      ? ['Not confirmed:', ...card.uncertainties.map((u) => `- ${u.text} ${u.suggestion}`), '']
      : []),
    ...(report && !report.accepted
      ? ['Checker warnings:', ...report.issues.map((i) => `- ${i.field}: ${i.message}`), '']
      : []),
    `Source: ${source.label}`,
    '',
    'This summary was checked against the original text, but it is not legal or financial advice. A person should confirm anything important.',
  ];
  return lines.join('\n');
}
