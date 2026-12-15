import { useEffect, useState } from 'react';
import { EXTRACT_STEPS, type ExtractStep } from '../lib/extract';
import { CheckIcon } from './icons';

/**
 * Processing state. The visible step list is also the accessible status:
 * one polite live region announces each step once, never a stream of noise.
 */
export function Processing({ step }: { step: ExtractStep['id'] }) {
  const [announcement, setAnnouncement] = useState<string>(EXTRACT_STEPS[0].label);

  useEffect(() => {
    const current = EXTRACT_STEPS.find((s) => s.id === step);
    if (current && current.id !== 'done') setAnnouncement(current.label);
  }, [step]);

  const currentIndex = EXTRACT_STEPS.findIndex((s) => s.id === step);

  return (
    <section className="processing" aria-labelledby="processing-title">
      <h1 id="processing-title" data-view-heading tabIndex={-1} style={{ outline: 'none' }}>
        Reading your letter
      </h1>
      <p className="intake-lead">
        This takes a few seconds. Every fact is checked against the original text before it is
        shown to you.
      </p>
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
      <ol className="step-list" aria-hidden="false">
        {EXTRACT_STEPS.filter((s) => s.id !== 'done').map((s, index) => {
          const state =
            currentIndex > index ? 'done' : currentIndex === index ? 'active' : 'pending';
          return (
            <li key={s.id} className="step" data-state={state}>
              <span className="step-marker">
                {state === 'done' ? <CheckIcon /> : state === 'active' ? <span className="spinner" /> : null}
              </span>
              <span>{s.label}</span>
              {state === 'active' ? <span className="sr-only"> — in progress</span> : null}
              {state === 'done' ? <span className="sr-only"> — finished</span> : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
