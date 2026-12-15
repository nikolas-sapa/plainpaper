import { useState } from 'react';
import type { ExtractionResult, FailureStateValue } from '../lib/types';
import { SourceDocument } from './SourceDocument';
import type { Icon } from './icons';
import { AlertTriangleIcon, ArrowLeftIcon, ChevronDownIcon, FileTextIcon, HelpCircleIcon, ShieldCheckIcon } from './icons';

const FAILURE_UI: Record<FailureStateValue, { title: string; badge: string; Icon: Icon }> = {
  none: { title: '', badge: '', Icon: HelpCircleIcon },
  needs_better_scan: { title: 'I can’t read this letter safely', badge: 'Needs a better copy', Icon: AlertTriangleIcon },
  needs_human_review: { title: 'I can’t read this letter yet', badge: 'Needs a person', Icon: HelpCircleIcon },
  conflicting_information: { title: 'This letter contradicts itself', badge: 'Conflicting information', Icon: AlertTriangleIcon },
};

/**
 * Failure states are product states, not error pages: plain copy, concrete
 * next steps, and no invented certainty.
 */
export function FailureView({
  failure,
  onRestart,
}: {
  failure: Extract<ExtractionResult, { kind: 'failure' }>;
  onRestart: () => void;
}) {
  const [showSource, setShowSource] = useState(false);
  const ui = FAILURE_UI[failure.failure];

  return (
    <section className="failure enter" data-failure={failure.failure} aria-labelledby="failure-title">
      <div className="failure-icon">
        <ui.Icon size={22} />
      </div>
      <h1 id="failure-title" className="failure-title" data-view-heading tabIndex={-1}>
        {ui.title}
      </h1>
      <p className="failure-message">{failure.message}</p>

      <div className="panel">
        <header className="panel-head">
          <h2 className="panel-title">What you can do</h2>
          <span className="badge badge--warning">{ui.badge}</span>
        </header>
        <ol className="steps">
          {failure.recovery.map((step, index) => (
            <li className="steps-item" key={index}>
              <p className="steps-text">{step}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="callout callout--info" style={{ marginTop: 'var(--s-4)' }}>
        <ShieldCheckIcon className="callout-icon" size={18} />
        <div>
          <p className="callout-title">Stopping here is the safe answer</p>
          <p className="callout-body">A wrong deadline or amount can cost you money or a right you still have. No answer is better than a guess.</p>
        </div>
      </div>

      <div className="actions">
        <button type="button" className="btn btn--primary" onClick={onRestart}>
          <ArrowLeftIcon /> Try another letter
        </button>
        {failure.source ? (
          <button
            type="button"
            className="btn btn--secondary"
            aria-expanded={showSource}
            aria-controls="failure-source"
            onClick={() => setShowSource((v) => !v)}
          >
            <FileTextIcon /> {showSource ? 'Hide' : 'Show'} the text I could read
            <ChevronDownIcon style={{ transform: showSource ? 'rotate(180deg)' : undefined }} />
          </button>
        ) : null}
      </div>

      {failure.source && showSource ? (
        <div id="failure-source" className="failure-source enter">
          <SourceDocument source={failure.source} evidence={[]} activeId={null} compact />
        </div>
      ) : null}
    </section>
  );
}
