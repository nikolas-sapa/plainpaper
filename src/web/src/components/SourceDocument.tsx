import { useEffect, useMemo, useRef } from 'react';
import type { SourceDocument as SourceDoc, VerifiedSpan } from '../lib/types';
import { BookOpenIcon } from './icons';

export interface EvidenceItem {
  id: string;
  /** What fact this excerpt backs, e.g. "the deadline". */
  label: string;
  span: VerifiedSpan | null;
}

interface Interval {
  start: number;
  end: number;
}

function mergeIntervals(intervals: Interval[]): Interval[] {
  const sorted = [...intervals].sort((a, b) => a.start - b.start);
  const merged: Interval[] = [];
  for (const i of sorted) {
    const last = merged[merged.length - 1];
    if (last && i.start <= last.end) last.end = Math.max(last.end, i.end);
    else merged.push({ ...i });
  }
  return merged;
}

interface Segment {
  start: number;
  end: number;
  active: boolean;
  subtle: boolean;
}

function buildSegments(textLen: number, subtle: Interval[], active: Interval | null): Segment[] {
  const points = new Set<number>([0, textLen]);
  for (const i of subtle) {
    points.add(i.start);
    points.add(i.end);
  }
  if (active) {
    points.add(active.start);
    points.add(active.end);
  }
  const sorted = [...points].sort((a, b) => a - b);
  const segments: Segment[] = [];
  for (let k = 0; k < sorted.length - 1; k++) {
    const start = sorted[k];
    const end = sorted[k + 1];
    if (end <= start) continue;
    segments.push({
      start,
      end,
      subtle: subtle.some((i) => i.start <= start && end <= i.end),
      active: active !== null && active.start <= start && end <= active.end,
    });
  }
  return segments;
}

/**
 * The original document, with verified evidence lines softly highlighted and
 * the selected fact's line strongly highlighted and scrolled into view.
 * Marks are not interactive; selection happens from the action card, and a
 * live region there announces the excerpt for screen-reader users.
 */
export function SourceDocument({
  source,
  evidence,
  activeId,
}: {
  source: SourceDoc;
  evidence: EvidenceItem[];
  activeId: string | null;
}) {
  const activeRef = useRef<HTMLElement>(null);

  const subtle = useMemo(
    () =>
      mergeIntervals(
        evidence
          .filter((e) => e.span !== null && e.id !== activeId)
          .map((e) => ({ start: e.span!.start, end: e.span!.end })),
      ),
    [evidence, activeId],
  );

  const active = useMemo(
    () => evidence.find((e) => e.id === activeId && e.span !== null)?.span ?? null,
    [evidence, activeId],
  );

  const segments = useMemo(
    () => buildSegments(source.text.length, subtle, active),
    [source.text, subtle, active],
  );

  useEffect(() => {
    if (!activeRef.current) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    activeRef.current.scrollIntoView({
      block: 'center',
      behavior: reduce ? 'auto' : 'smooth',
    });
  }, [activeId]);

  let activeMarkAssigned = false;

  return (
    <section className="source" aria-labelledby="source-title">
      <header className="source-header">
        <h2 id="source-title" className="source-title">
          <BookOpenIcon style={{ marginRight: '0.4em', verticalAlign: '-0.25em' }} />
          The original letter
        </h2>
        <p className="sample-blurb" style={{ margin: 0 }}>
          {source.label}
        </p>
      </header>
      <div className="source-body">
        {segments.map((seg, index) => {
          const text = source.text.slice(seg.start, seg.end);
          if (seg.active) {
            const isFirstActive = !activeMarkAssigned;
            activeMarkAssigned = true;
            return (
              <mark
                key={index}
                data-active="true"
                ref={
                  isFirstActive
                    ? (el) => {
                        activeRef.current = el;
                      }
                    : undefined
                }
              >
                {text}
              </mark>
            );
          }
          if (seg.subtle) return <mark key={index}>{text}</mark>;
          return <span key={index}>{text}</span>;
        })}
      </div>
    </section>
  );
}
