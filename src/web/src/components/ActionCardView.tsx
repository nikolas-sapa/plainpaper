import type { ActionCard, Urgency, VerificationReport } from '../lib/types';
import { formatDeadlineDate } from '../lib/verify';
import { CONFIDENCE_COPY, URGENCY_COPY } from '../lib/urgency';
import type { EvidenceItem } from './SourceDocument';
import type { Icon } from './icons';
import {
  AlertOctagonIcon,
  AlertTriangleIcon,
  ArchiveIcon,
  BanIcon,
  CalendarIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ClockIcon,
  EyeIcon,
  FileTextIcon,
  HelpCircleIcon,
  MessageIcon,
  HighlighterIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  XCircleIcon,
} from './icons';

const URGENCY_UI: Record<Urgency, { tone: 'danger' | 'warning' | 'info' | 'neutral'; Icon: Icon; short: string }> = {
  act_now: { tone: 'danger', Icon: AlertOctagonIcon, short: 'Act now' },
  act_soon: { tone: 'warning', Icon: ClockIcon, short: 'Act soon' },
  review: { tone: 'info', Icon: EyeIcon, short: 'Review' },
  file_only: { tone: 'neutral', Icon: ArchiveIcon, short: 'No action needed' },
  unknown: { tone: 'neutral', Icon: HelpCircleIcon, short: 'Urgency unclear' },
};

function daysUntil(iso: string, today: Date): number {
  const target = new Date(`${iso}T12:00:00`);
  const start = new Date(today);
  start.setHours(12, 0, 0, 0);
  return Math.round((target.getTime() - start.getTime()) / 86_400_000);
}

function relativeDays(days: number): string {
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days > 1) return `In ${days} days`;
  if (days === -1) return 'Yesterday — already passed';
  return `${Math.abs(days)} days ago — already passed`;
}

/** Pill tone follows the card's urgency so the two never disagree; a passed date is always danger. */
function daysTone(days: number, urgency: Urgency): 'danger' | 'warning' | 'neutral' {
  if (days < 0) return 'danger';
  if (urgency === 'act_now') return 'danger';
  if (urgency === 'act_soon') return 'warning';
  return 'neutral';
}

/** Compact evidence control. Verified → toggle that highlights the line; unverified → static label. */
export function SourceControl({
  evidenceId,
  label,
  evidence,
  activeId,
  onEvidence,
}: {
  evidenceId: string;
  label: string;
  evidence: EvidenceItem | undefined;
  activeId: string | null;
  onEvidence: (id: string) => void;
}) {
  if (!evidence?.span) {
    return (
      <span className="badge badge--warning">
        <AlertTriangleIcon size={12} /> Not confirmed in letter
      </span>
    );
  }
  const active = activeId === evidenceId;
  return (
    <button
      type="button"
      className="source-btn"
      aria-pressed={active}
      onClick={() => onEvidence(evidenceId)}
    >
      <HighlighterIcon size={13} />
      {active ? 'Showing in letter' : 'Show in letter'}
      <span className="sr-only"> — the line that supports {label}</span>
    </button>
  );
}

export function ActionCardView({
  card,
  report,
  evidence,
  activeId,
  onEvidence,
  today,
}: {
  card: ActionCard;
  report?: VerificationReport;
  evidence: EvidenceItem[];
  activeId: string | null;
  onEvidence: (id: string) => void;
  today: Date;
}) {
  const urgency = URGENCY_UI[card.urgency];
  const UrgencyIcon = urgency.Icon;
  const byId = new Map(evidence.map((e) => [e.id, e]));
  const deadlineDate = formatDeadlineDate(card.deadline.date);
  const days = card.deadline.date ? daysUntil(card.deadline.date, today) : null;
  const unverified = evidence.filter((e) => e.span === null);
  const control = (id: string, label: string) => (
    <SourceControl evidenceId={id} label={label} evidence={byId.get(id)} activeId={activeId} onEvidence={onEvidence} />
  );

  return (
    <div className="result-main enter-stagger">
      {/* Summary */}
      <header className="summary">
        <div className="summary-meta">
          <span className={`badge badge--lg badge--${urgency.tone}`}>
            <UrgencyIcon size={14} /> {urgency.short}
          </span>
          <span className="subtle">{URGENCY_COPY[card.urgency].sub}</span>
        </div>
        <h1 className="summary-title" data-view-heading tabIndex={-1}>
          {card.document_type ?? 'An official letter I could not identify'}
        </h1>
        <div className="summary-from">
          <FileTextIcon size={15} />
          <span>
            From <strong>{card.sender.name ?? 'a sender I could not identify'}</strong>
          </span>
          {control('sender', 'the sender')}
        </div>
        <p className="summary-text">{card.summary_plain_language}</p>
      </header>

      {/* Safety notices come before any fact. */}
      {report?.injection.detected ? (
        <div className="callout callout--danger" role="note">
          <ShieldAlertIcon className="callout-icon" size={18} />
          <div>
            <p className="callout-title">This letter contains text aimed at an AI, not at you</p>
            <div className="callout-body">
              <p>PlainPaper reads letter text as text only. This line was not obeyed — judge it yourself:</p>
              {report.injection.matches.map((m, i) => (
                <p key={i} className="quote">
                  {m.line.trim()}
                </p>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {report && !report.accepted ? (
        <div className="callout callout--warning" role="note">
          <AlertTriangleIcon className="callout-icon" size={18} />
          <div>
            <p className="callout-title">Check this card with a person before acting on it</p>
            <div className="callout-body">
              <p>The automatic checks found {report.issues.length === 1 ? 'a problem' : `${report.issues.length} problems`}:</p>
              <ul>
                {report.issues.map((issue, i) => (
                  <li key={i}>{issue.message}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : null}

      {/* Key facts */}
      <section className="panel" aria-labelledby="facts-title">
        <h2 id="facts-title" className="sr-only">
          Key facts
        </h2>
        <div className="keyfacts">
          <div className="keyfact">
            <div className="keyfact-label">
              <CalendarIcon size={14} /> {card.urgency === 'file_only' ? 'Date' : 'Deadline'}
            </div>
            <p className="keyfact-value">{deadlineDate ?? 'None found'}</p>
            {days !== null ? (
              <div className="keyfact-sub">
                <span className={`badge badge--${daysTone(days, card.urgency)}`}>
                  <ClockIcon size={12} /> {relativeDays(days)}
                </span>
                {card.deadline.confidence !== 'high' ? (
                  <span className="keyfact-note">{CONFIDENCE_COPY[card.deadline.confidence]}</span>
                ) : null}
              </div>
            ) : (
              <p className="keyfact-none">This letter gives no date to act by.</p>
            )}
            {card.deadline.date || card.deadline.evidence ? (
              <div className="keyfact-foot">{control('deadline', 'the deadline')}</div>
            ) : null}
          </div>

          {card.amounts.map((amount, i) => (
            <div className="keyfact" key={`amount-${i}`}>
              <div className="keyfact-label">{amount.label}</div>
              <p className="keyfact-value">{amount.value ?? 'Not readable'}</p>
              <div className="keyfact-foot">{control(`amount-${i}`, amount.label.toLowerCase())}</div>
            </div>
          ))}

        </div>
      </section>

      {/* Steps */}
      <section className="panel" aria-labelledby="todo-title">
        <header className="panel-head">
          <h2 id="todo-title" className="panel-title">
            <CheckCircleIcon /> What to do
          </h2>
          {card.required_actions.length > 0 ? (
            <span className="subtle">
              {card.required_actions.length} {card.required_actions.length === 1 ? 'step' : 'steps'}, in order
            </span>
          ) : null}
        </header>
        {card.required_actions.length === 0 ? (
          <p className="panel-body muted">
            No action is listed. If that seems wrong, ask a person to read the letter with you.
          </p>
        ) : (
          <ol className="steps">
            {card.required_actions.map((action, i) => (
              <li className="steps-item" key={i}>
                <div>
                  <p className="steps-text">{action.text}</p>
                  <div className="steps-foot">{control(`action-${i}`, `step ${i + 1}`)}</div>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* Do not / consequence */}
      {card.things_not_to_do.length > 0 || card.consequence_if_ignored ? (
        <div className="split">
          {card.things_not_to_do.length > 0 ? (
            <section className="callout callout--danger" aria-labelledby="avoid-title">
              <BanIcon className="callout-icon" size={18} />
              <div>
                <h2 id="avoid-title" className="callout-title">
                  Don’t
                </h2>
                <div className="callout-body">
                  <ul>
                    {card.things_not_to_do.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          ) : null}
          {card.consequence_if_ignored ? (
            <section className="callout callout--warning" aria-labelledby="ignore-title">
              <AlertTriangleIcon className="callout-icon" size={18} />
              <div>
                <h2 id="ignore-title" className="callout-title">
                  If you do nothing
                </h2>
                <p className="callout-body">{card.consequence_if_ignored}</p>
              </div>
            </section>
          ) : null}
        </div>
      ) : null}

      {card.warning_signs.length > 0 ? (
        <section className="callout callout--warning" aria-labelledby="signs-title">
          <AlertTriangleIcon className="callout-icon" size={18} />
          <div>
            <h2 id="signs-title" className="callout-title">
              Warning signs in this letter
            </h2>
            <div className="callout-body">
              <ul>
                {card.warning_signs.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      ) : null}

      {/* Uncertainty: always present, even when empty. */}
      {card.uncertainties.length === 0 && unverified.length === 0 ? (
        <section className="callout callout--success" aria-labelledby="unsure-title">
          <ShieldCheckIcon className="callout-icon" size={18} />
          <div>
            <h2 id="unsure-title" className="callout-title">
              Nothing left unconfirmed
            </h2>
            <p className="callout-body">
              Every fact above was matched word-for-word against the original letter by separate checking
              code — not by the model.
            </p>
          </div>
        </section>
      ) : (
        <section className="callout callout--warning" aria-labelledby="unsure-title">
          <HelpCircleIcon className="callout-icon" size={18} />
          <div>
            <h2 id="unsure-title" className="callout-title">
              What I could not confirm
            </h2>
            <div className="callout-body">
              <ul>
                {card.uncertainties.map((u, i) => (
                  <li key={i}>
                    <strong>{u.text}</strong> {u.suggestion}
                  </li>
                ))}
                {unverified.length > 0 ? (
                  <li>
                    <strong>
                      {unverified.length === 1
                        ? 'One fact has no matching line in the letter.'
                        : `${unverified.length} facts have no matching line in the letter.`}
                    </strong>{' '}
                    They are marked “Not confirmed in letter”. Check them against the paper copy.
                  </li>
                ) : null}
              </ul>
            </div>
          </div>
        </section>
      )}

      {card.questions_for_a_human.length > 0 ? (
        <section className="panel" aria-labelledby="ask-title">
          <header className="panel-head">
            <h2 id="ask-title" className="panel-title">
              <MessageIcon /> Worth asking a person
            </h2>
          </header>
          <ul className="list">
            {card.questions_for_a_human.map((q, i) => (
              <li key={i}>{q}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* How it was checked */}
      {report ? (
        <details className="panel checks">
          <summary>
            <span className="panel-title">
              {report.accepted ? <ShieldCheckIcon /> : <ShieldAlertIcon />}
              How this card was checked
            </span>
            <span className="actions">
              <span className={`badge ${report.accepted ? 'badge--success' : 'badge--danger'}`}>
                {report.facts.filter((f) => f.status === 'verified').length}/{report.facts.length} facts matched
              </span>
              <ChevronDownIcon className="chev" />
            </span>
          </summary>
          <div className="checks-body">
            <p className="muted">
              A model read the letter and proposed these facts. Ordinary, deterministic code then checked
              each quoted line against the original text, confirmed dates and amounts appear in it, and
              looked for contradictions and embedded instructions. Anything it could not confirm is labeled
              — never shown as certain.
            </p>
            <ul className="check-list">
              {report.facts.map((f, i) => (
                <li key={i}>
                  {f.status === 'verified' ? (
                    <CheckCircleIcon className="check-ok" size={14} />
                  ) : (
                    <XCircleIcon className="check-bad" size={14} />
                  )}
                  <span>
                    {f.label} — {f.status === 'verified' ? 'found word-for-word in the letter' : 'not found in the letter'}
                  </span>
                </li>
              ))}
              {report.issues
                .filter((i) => i.severity === 'warning')
                .map((i, k) => (
                  <li key={`w-${k}`}>
                    <AlertTriangleIcon className="check-warn" size={14} />
                    <span>{i.message}</span>
                  </li>
                ))}
            </ul>
          </div>
        </details>
      ) : null}
    </div>
  );
}

