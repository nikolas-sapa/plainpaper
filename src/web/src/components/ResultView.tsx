import { useMemo, useState } from 'react';
import type { ExtractionResult } from '../lib/types';
import { findEvidence } from '../lib/verify';
import { ActionCardView } from './ActionCardView';
import { ExportGate } from './ExportGate';
import { WorkflowPanel } from './WorkflowPanel';
import { toEnvelope } from '../lib/contract';
import { FailureView } from './FailureView';
import { SourceDocument } from './SourceDocument';
import type { EvidenceItem } from './SourceDocument';
import { ArrowLeftIcon } from './icons';

/**
 * Result view: action card and original letter side by side (stacked on
 * small screens). Selecting a fact's evidence button highlights the exact
 * line in the original and announces it — sighted, keyboard, and screen
 * reader users get the same answer.
 */
export function ResultView({ result, onRestart }: { result: ExtractionResult; onRestart: () => void }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState<string | null>(null);
  const today = useMemo(() => new Date(), []);
  const envelope = useMemo(() => toEnvelope(result), [result]);

  const evidence = useMemo<EvidenceItem[]>(() => {
    if (result.kind !== 'card') return [];
    const { card, source } = result;
    const items: EvidenceItem[] = [];
    const deadline = findEvidence(source, card.deadline.evidence);
    if (deadline.kind === 'verified') {
      items.push({ id: 'deadline', label: 'the deadline', span: deadline.span });
    } else {
      items.push({ id: 'deadline', label: 'the deadline', span: null });
    }
    card.amounts.forEach((a, i) => {
      const s = findEvidence(source, a.evidence);
      items.push({
        id: `amount-${i}`,
        label: a.label.toLowerCase(),
        span: s.kind === 'verified' ? s.span : null,
      });
    });
    card.required_actions.forEach((r, i) => {
      const s = findEvidence(source, r.evidence);
      items.push({
        id: `action-${i}`,
        label: `step ${i + 1}`,
        span: s.kind === 'verified' ? s.span : null,
      });
    });
    const sender = findEvidence(source, card.sender.evidence);
    items.push({
      id: 'sender',
      label: 'the sender',
      span: sender.kind === 'verified' ? sender.span : null,
    });
    return items;
  }, [result]);

  function onEvidence(id: string) {
    const item = evidence.find((e) => e.id === id);
    if (!item) return;
    setActiveId(id);
    if (item.span) {
      setAnnouncement(
        `Shown in the original letter: “${item.span.excerpt}” — this is the line that supports ${item.label}.`,
      );
    } else {
      setAnnouncement(
        `No confirmed source line for ${item.label}. This fact is marked “Not confirmed”.`,
      );
    }
  }

  return (
    <div>
      <div className="result-actions">
        <button type="button" className="btn btn-secondary" onClick={onRestart}>
          <ArrowLeftIcon /> Start over with another letter
        </button>
      </div>

      {result.kind === 'card' ? (
        <p className="announcement" role="status" aria-live="polite">
          {announcement ?? 'Every fact below is checked against the original letter beside it.'}
        </p>
      ) : null}

      {result.kind === 'failure' ? (
        <FailureView failure={result} onRestart={onRestart} />
      ) : (
        <div>
          <h1
            data-view-heading
            tabIndex={-1}
            style={{ outline: 'none', marginBottom: '1rem' }}
          >
            Your letter, in plain language
          </h1>
          <div className="result-grid">
            <div>
              <ActionCardView
                card={result.card}
                report={result.report}
                evidence={evidence}
                activeId={activeId}
                onEvidence={onEvidence}
                today={today}
              />
              <ExportGate card={result.card} report={result.report} source={result.source} />
              <WorkflowPanel envelope={envelope} />
            </div>
            <SourceDocument source={result.source} evidence={evidence} activeId={activeId} />
          </div>
        </div>
      )}
    </div>
  );
}
