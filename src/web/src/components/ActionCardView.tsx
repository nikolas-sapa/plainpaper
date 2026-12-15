import type * as React from 'react';
import type { ActionCard, Urgency, VerificationReport } from '../lib/types';
import { formatDeadlineDate } from '../lib/verify';
import { CONFIDENCE_COPY, URGENCY_COPY } from '../lib/urgency';
import type { EvidenceItem } from './SourceDocument';
import {
  AlertTriangleIcon,
  ArchiveIcon,
  CheckIcon,
  ChatIcon,
  ClockIcon,
  HelpCircleIcon,
  SearchCheckIcon,
  ShieldIcon,
} from './icons';

const URGENCY_ICON: Record<Urgency, (props: React.SVGProps<SVGSVGElement>) => React.JSX.Element> = {
  act_now: AlertTriangleIcon,
  act_soon: ClockIcon,
  review: SearchCheckIcon,
  file_only: ArchiveIcon,
  unknown: HelpCircleIcon,
};

interface FactRowProps {
  label: string;
  children: React.ReactNode;
  evidenceId: string;
  evidence: EvidenceItem | undefined;
  activeId: string | null;
  onEvidence: (id: string) => void;
}

function EvidenceControl({
  evidenceId,
  evidence,
  label,
  activeId,
  onEvidence,
}: Omit<FactRowProps, 'children'>) {
  if (!evidence || !evidence.span) {
    return (
      <span className="badge badge-unverified">
        <AlertTriangleIcon /> Not confirmed
      </span>
    );
  }
  const isActive = activeId === evidenceId;
  return (
    <button
      type="button"
      className="evidence-btn"
      data-verified="true"
      aria-pressed={isActive}
      onClick={() => onEvidence(evidenceId)}
    >
      <SearchCheckIcon />
      {isActive ? 'Shown in the letter' : 'See the line in the letter'}
      <span className="sr-only"> — supports {label}</span>
    </button>
  );
}

function FactRow({ label, children, ...control }: FactRowProps) {
  return (
    <div className="fact">
      <span className="fact-label">{label}</span>
      <div className="fact-value">{children}</div>
      <EvidenceControl label={label} {...control} />
    </div>
  );
}

function daysUntil(iso: string, today: Date): number {
  const target = new Date(`${iso}T12:00:00`);
  const start = new Date(today);
  start.setHours(12, 0, 0, 0);
  return Math.round((target.getTime() - start.getTime()) / 86_400_000);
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
  const urgency = URGENCY_COPY[card.urgency];
  const UrgencyIcon = URGENCY_ICON[card.urgency];
  const deadlineDate = formatDeadlineDate(card.deadline.date);
  const evidenceById = new Map(evidence.map((e) => [e.id, e]));

  const deadlineDays = card.deadline.date ? daysUntil(card.deadline.date, today) : null;

  const unverifiedCount = evidence.filter((e) => e.span === null).length;
  const verifiedFacts = report?.facts.filter((f) => f.status === 'verified').length ?? 0;
  const totalFacts = report?.facts.length ?? 0;

  return (
    <article className="card" aria-label="Action card for this letter">
      {report?.injection.detected ? (
        <div className="card-section injection-warning" role="note" aria-labelledby="card-injection">
          <h2 id="card-injection">
            <AlertTriangleIcon style={{ marginRight: '0.4em', verticalAlign: '-0.2em' }} />
            This letter contains text addressed to an AI, not to you
          </h2>
          <p>
            Part of this letter reads like an instruction to an AI assistant. PlainPaper treats
            letter text as text only — it was not obeyed. The line is shown below so you can judge
            it yourself.
          </p>
          <ul className="plain-list">
            {report.injection.matches.map((m, index) => (
              <li key={index}>
                <code>{m.line.trim()}</code>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {report && !report.accepted ? (
        <div className="card-section review-warning" role="note" aria-labelledby="card-review">
          <h2 id="card-review">
            <AlertTriangleIcon style={{ marginRight: '0.4em', verticalAlign: '-0.2em' }} />
            The checking code found problems with this card
          </h2>
          <p>
            Treat this card as a starting point, not a final answer. A person should look at the
            letter with you before you act on it.
          </p>
          <ul className="plain-list">
            {report.issues.map((issue, index) => (
              <li key={index}>{issue.message}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="urgency" data-urgency={card.urgency}>
        <span className="urgency-icon">
          <UrgencyIcon />
        </span>
        <div>
          <p className="urgency-text">{urgency.label}</p>
          <p className="urgency-sub">{urgency.sub}</p>
        </div>
      </div>

      <section className="card-section" aria-labelledby="card-what">
        <h2 id="card-what">What this is</h2>
        <p className="fact-label" style={{ margin: '0 0 0.5rem' }}>
          {card.document_type ?? 'An official letter I could not identify'}
        </p>
        <p className="summary">{card.summary_plain_language}</p>
      </section>

      <section className="card-section" aria-labelledby="card-facts">
        <h2 id="card-facts">The key facts</h2>

        <FactRow
          label="Deadline"
          evidenceId="deadline"
          evidence={evidenceById.get('deadline')}
          activeId={activeId}
          onEvidence={onEvidence}
        >
          {deadlineDate ? (
            <>
              <strong>{deadlineDate}</strong>
              {deadlineDays !== null ? (
                <span className="sample-blurb" style={{ display: 'block' }}>
                  {deadlineDays === 0
                    ? 'That is today.'
                    : deadlineDays === 1
                      ? 'That is tomorrow.'
                      : deadlineDays > 1
                        ? `That is ${deadlineDays} days from today.`
                        : 'That date has already passed — check the letter again.'}
                </span>
              ) : null}
              {card.deadline.confidence !== 'high' ? (
                <span className="sample-blurb" style={{ display: 'block' }}>
                  Confidence in this date: {CONFIDENCE_COPY[card.deadline.confidence]}. Read the
                  highlighted line yourself.
                </span>
              ) : null}
            </>
          ) : (
            <strong>No deadline found in this letter.</strong>
          )}
        </FactRow>

        {card.amounts.map((amount, index) => (
          <FactRow
            key={`amount-${index}`}
            label={amount.label}
            evidenceId={`amount-${index}`}
            evidence={evidenceById.get(`amount-${index}`)}
            activeId={activeId}
            onEvidence={onEvidence}
          >
            <strong>{amount.value ?? 'Amount not readable'}</strong>
          </FactRow>
        ))}

        <FactRow
          label="Sender"
          evidenceId="sender"
          evidence={evidenceById.get('sender')}
          activeId={activeId}
          onEvidence={onEvidence}
        >
          <strong>{card.sender.name ?? 'Sender not identified'}</strong>
        </FactRow>
      </section>

      <section className="card-section" aria-labelledby="card-do">
        <h2 id="card-do">What you need to do</h2>
        <ol>
          {card.required_actions.map((action, index) => (
            <li key={index}>
              <p style={{ margin: '0 0 0.5rem' }}>{action.text}</p>
              <EvidenceControl
                label={`step ${index + 1}`}
                evidenceId={`action-${index}`}
                evidence={evidenceById.get(`action-${index}`)}
                activeId={activeId}
                onEvidence={onEvidence}
              />
            </li>
          ))}
        </ol>
      </section>

      {card.things_not_to_do.length > 0 ? (
        <section className="card-section" aria-labelledby="card-not">
          <h2 id="card-not">Do not do this</h2>
          <ul className="do-not">
            {card.things_not_to_do.map((item, index) => (
              <li key={index}>
                <span className="urgency-icon" style={{ marginTop: '0.2em' }}>
                  <AlertTriangleIcon />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {card.warning_signs.length > 0 ? (
        <section className="card-section" aria-labelledby="card-signs">
          <h2 id="card-signs">Warning signs in this letter</h2>
          <ul className="plain-list">
            {card.warning_signs.map((w, index) => (
              <li key={index}>{w}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {card.consequence_if_ignored ? (
        <section className="card-section" aria-labelledby="card-consequence">
          <h2 id="card-consequence">If you do nothing</h2>
          <p className="consequence">{card.consequence_if_ignored}</p>
        </section>
      ) : null}

      <section className="card-section" aria-labelledby="card-uncertain">
        <h2 id="card-uncertain">What I could not confirm</h2>
        {card.uncertainties.length === 0 && unverifiedCount === 0 ? (
          <p style={{ margin: 0 }}>
            <CheckIcon style={{ color: 'var(--ok)', verticalAlign: '-0.2em', marginRight: '0.35em' }} />
            Everything on this card was matched word-for-word against the original letter by
            separate checking code. Nothing here is the model's opinion.
          </p>
        ) : (
          <>
            {card.uncertainties.map((u, index) => (
              <div key={index} className="uncertainty">
                <p className="uncertainty-text">{u.text}</p>
                <p className="uncertainty-suggestion">{u.suggestion}</p>
              </div>
            ))}
            {unverifiedCount > 0 ? (
              <div className="uncertainty">
                <p className="uncertainty-text">
                  {unverifiedCount === 1
                    ? 'One fact on this card has no confirmed source line.'
                    : `${unverifiedCount} facts on this card have no confirmed source line.`}
                </p>
                <p className="uncertainty-suggestion">
                  Those facts are marked "Not confirmed" above. Check them against the paper
                  letter, or ask a person.
                </p>
              </div>
            ) : null}
          </>
        )}
      </section>

      {card.questions_for_a_human.length > 0 ? (
        <section className="card-section" aria-labelledby="card-questions">
          <h2 id="card-questions">
            <ChatIcon style={{ marginRight: '0.4em', verticalAlign: '-0.2em' }} />
            Questions worth asking a person
          </h2>
          <ul className="plain-list">
            {card.questions_for_a_human.map((q, index) => (
              <li key={index}>{q}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="card-section" aria-labelledby="card-proof">
        <h2 id="card-proof">
          <ShieldIcon style={{ marginRight: '0.4em', verticalAlign: '-0.2em' }} />
          How this card was checked
        </h2>
        <p style={{ margin: 0 }}>
          A model read the letter and proposed these facts. Separate, ordinary code then checked
          each quoted line against the original text, checked that dates are real dates, and
          flagged anything it could not find. Facts it could not check are labeled "Not
          confirmed" — never shown as certain.
        </p>
        {report ? (
          <p style={{ margin: '0.75rem 0 0' }} className="sample-blurb">
            Check result: {verifiedFacts} of {totalFacts} facts matched word-for-word to the
            letter, {report.issues.length} problem{report.issues.length === 1 ? '' : 's'} found
            {report.accepted ? ' — the card passed every check.' : ' — see the notice above.'}
          </p>
        ) : null}
      </section>
    </article>
  );
}
