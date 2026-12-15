import { useId, useMemo, useState } from 'react';
import type { ActionCardEnvelopeV1 } from '../lib/contract';
import type { WorkflowReceipt } from '../lib/workflow';
import { MOCK_APPEAL_PORTAL, planFromEnvelope, runWorkflow } from '../lib/workflow';

/**
 * Guided appeal draft on a local mock portal (issues #16, #17).
 * The card stays on screen the whole time. Every value needs the person's
 * approval; the workflow always stops before anything is sent.
 */
export function WorkflowPanel({ envelope }: { envelope: ActionCardEnvelopeV1 }) {
  const id = useId();
  const plan = useMemo(() => planFromEnvelope(envelope), [envelope]);
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [approvedFields, setApprovedFields] = useState<Record<string, boolean>>({});
  const [approveDraft, setApproveDraft] = useState(false);
  const [receipt, setReceipt] = useState<WorkflowReceipt | null>(null);

  if (!envelope.workflow.eligible || !plan) {
    return (
      <section className="card-section" aria-labelledby={`${id}-h`} style={{ marginTop: '1.5rem' }}>
        <h2 id={`${id}-h`}>Next step</h2>
        <p>{envelope.workflow.reason}</p>
      </section>
    );
  }

  function start() {
    const initial: Record<string, string> = {};
    for (const f of plan!.fields) initial[f.field_id] = f.suggestion ?? '';
    setValues(initial);
    setApprovedFields({});
    setApproveDraft(false);
    setReceipt(null);
    setOpen(true);
  }

  function review() {
    const approved: Record<string, string> = {};
    for (const f of plan!.fields) {
      if (approvedFields[f.field_id] && values[f.field_id]?.trim()) approved[f.field_id] = values[f.field_id];
    }
    setReceipt(runWorkflow({ envelope, page: MOCK_APPEAL_PORTAL, approved, approve_submit: approveDraft }));
  }

  return (
    <section className="card-section" aria-labelledby={`${id}-h`} style={{ marginTop: '1.5rem' }}>
      <h2 id={`${id}-h`}>Next step: draft your appeal</h2>
      <p>{envelope.workflow.reason}</p>
      <p className="hint">
        This uses a practice form, not the real insurer’s website. PlainPaper never signs in, pays, or
        presses submit.
      </p>

      {!open ? (
        <button type="button" className="btn" onClick={start}>
          Start a guided appeal draft
        </button>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            review();
          }}
        >
          <ol>
            {plan.fields.map((f) => {
              const inputId = `${id}-${f.field_id}`;
              return (
                <li key={f.field_id} className="field" style={{ marginBottom: '1.25rem' }}>
                  <label htmlFor={inputId}>
                    {f.label}
                    {f.required ? ' (required)' : ' (optional)'}
                  </label>
                  <p className="hint" id={`${inputId}-help`}>
                    {f.help}
                    {f.provenance === 'verified_source' ? ' Suggested from a line PlainPaper verified in your letter.' : ''}
                  </p>
                  {f.field_id === 'reason' ? (
                    <textarea
                      id={inputId}
                      aria-describedby={`${inputId}-help`}
                      value={values[f.field_id] ?? ''}
                      onChange={(e) => setValues((v) => ({ ...v, [f.field_id]: e.target.value }))}
                    />
                  ) : (
                    <input
                      id={inputId}
                      type="text"
                      aria-describedby={`${inputId}-help`}
                      value={values[f.field_id] ?? ''}
                      onChange={(e) => setValues((v) => ({ ...v, [f.field_id]: e.target.value }))}
                      style={{ width: '100%', font: 'inherit', padding: '0.5rem' }}
                    />
                  )}
                  <label className="check-label" style={{ display: 'block', marginTop: '0.5rem' }}>
                    <input
                      type="checkbox"
                      checked={approvedFields[f.field_id] ?? false}
                      onChange={(e) => setApprovedFields((a) => ({ ...a, [f.field_id]: e.target.checked }))}
                      style={{ marginRight: '0.5rem' }}
                    />
                    I approve this value for “{f.label}”
                  </label>
                </li>
              );
            })}
          </ol>
          <label className="check-label" style={{ display: 'block', fontWeight: 700, marginBottom: '1rem' }}>
            <input
              type="checkbox"
              checked={approveDraft}
              onChange={(e) => setApproveDraft(e.target.checked)}
              style={{ marginRight: '0.5rem' }}
            />
            I have read the whole draft and approve it.
          </label>
          <div className="intake-actions">
            <button type="submit" className="btn">
              Check my draft
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>
              Cancel and keep the card
            </button>
          </div>
        </form>
      )}

      {receipt ? (
        <div role="status" aria-live="polite" style={{ marginTop: '1.25rem' }}>
          <h3>
            {receipt.stop.reason === 'ready_for_human_submission' ? 'Your draft is ready — PlainPaper stops here' : 'Stopped safely'}
          </h3>
          <p className={receipt.stop.reason === 'ready_for_human_submission' ? undefined : 'consequence'}>
            {receipt.stop.message}
          </p>
          <details>
            <summary>Receipt (trace {receipt.trace_id})</summary>
            <ul>
              {receipt.decisions.map((d, i) => (
                <li key={`${d.action}-${i}`}>
                  {d.allowed ? 'Allowed' : 'Blocked'} — {d.action}: {d.reason}
                </li>
              ))}
              <li>Submitted: no</li>
            </ul>
          </details>
        </div>
      ) : null}
    </section>
  );
}
