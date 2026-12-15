import { useState } from 'react';
import type { ExtractionResult, FailureStateValue } from '../lib/types';
import { SourceDocument } from './SourceDocument';
import { AlertTriangleIcon, ArrowLeftIcon, BookOpenIcon, CheckIcon } from './icons';

const FAILURE_TITLE: Record<FailureStateValue, string> = {
  none: '',
  needs_better_scan: 'I cannot read this letter safely',
  needs_human_review: 'I cannot read this letter yet',
  conflicting_information: 'This letter contradicts itself',
};

/**
 * Failure states are first-class product states, not error pages.
 * Plain copy, concrete next steps, no invented certainty.
 */
export function FailureView({
  failure,
  onRestart,
}: {
  failure: Extract<ExtractionResult, { kind: 'failure' }>;
  onRestart: () => void;
}) {
  const [showSource, setShowSource] = useState(false);

  return (
    <section className="failure" data-failure={failure.failure} aria-labelledby="failure-title">
      <div className="failure-head">
        <span className="urgency-icon" style={{ marginTop: '0.2em' }}>
          <AlertTriangleIcon />
        </span>
        <h1
          id="failure-title"
          className="failure-title"
          data-view-heading
          tabIndex={-1}
          style={{ outline: 'none' }}
        >
          {FAILURE_TITLE[failure.failure]}
        </h1>
      </div>

      <p className="failure-message">{failure.message}</p>

      <div className="recovery">
        <h2>What you can do</h2>
        <ol>
          {failure.recovery.map((step, index) => (
            <li key={index}>{step}</li>
          ))}
        </ol>
      </div>

      <div className="intake-actions">
        <button type="button" className="btn" onClick={onRestart}>
          <ArrowLeftIcon /> Try another letter
        </button>
        {failure.source ? (
          <button
            type="button"
            className="btn btn-secondary"
            aria-expanded={showSource}
            aria-controls="failure-source"
            onClick={() => setShowSource((v) => !v)}
          >
            <BookOpenIcon /> {showSource ? 'Hide' : 'Show'} what I could read
          </button>
        ) : null}
      </div>

      <p className="sample-blurb" style={{ marginTop: '1rem' }}>
        <CheckIcon style={{ verticalAlign: '-0.2em', marginRight: '0.35em' }} />
        Refusing to guess is the correct behavior here. A wrong deadline is worse than no answer.
      </p>

      {failure.source && showSource ? (
        <div id="failure-source" style={{ marginTop: '1.5rem' }}>
          <SourceDocument source={failure.source} evidence={[]} activeId={null} />
        </div>
      ) : null}
    </section>
  );
}
