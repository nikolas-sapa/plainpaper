import { useEffect, useState } from 'react';
import type { ExtractStep } from './lib/extract';
import { extract } from './lib/extract';
import type { ExtractionResult, IntakeInput } from './lib/types';
import { Intake } from './components/Intake';
import { Processing } from './components/Processing';
import { ResultView } from './components/ResultView';
import { useDisplayPrefs } from './hooks/useDisplayPrefs';

type View =
  | { name: 'intake' }
  | { name: 'processing'; input: IntakeInput }
  | { name: 'result'; result: ExtractionResult };

/**
 * App shell. One linear flow: intake → processing → result.
 * Keyboard-only users reach every state; focus moves to the view heading on
 * each transition so screen-reader users hear where they are.
 */
export function App() {
  const [view, setView] = useState<View>({ name: 'intake' });
  const [step, setStep] = useState<ExtractStep['id']>('reading');
  const prefs = useDisplayPrefs();

  useEffect(() => {
    // Move focus to the new view's heading after a transition, so keyboard and
    // screen-reader users hear where they are.
    const id = requestAnimationFrame(() => {
      document.querySelector<HTMLElement>('[data-view-heading]')?.focus();
    });
    return () => cancelAnimationFrame(id);
  }, [view.name]);

  async function run(input: IntakeInput) {
    setView({ name: 'processing', input });
    setStep('reading');
    const result = await extract(input, { onStep: setStep });
    setView({ name: 'result', result });
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>

      <header className="app-header">
        <div className="app-header-inner">
          <div className="brand">
            <p className="brand-name">PlainPaper Access</p>
            <p className="brand-tag">Letters, explained and checked</p>
          </div>
          <div className="display-toggles" role="group" aria-label="Display settings">
            <button
              type="button"
              className="toggle"
              aria-pressed={prefs.highContrast}
              onClick={prefs.toggleContrast}
            >
              High contrast
            </button>
            <button
              type="button"
              className="toggle"
              aria-pressed={prefs.largeText}
              onClick={prefs.toggleLargeText}
            >
              Large text
            </button>
          </div>
        </div>
      </header>

      <main className="app-main" id="main">
        {view.name === 'intake' ? (
          <Intake
            onText={(text) => run({ kind: 'text', text })}
            onFixture={(fixtureId) => run({ kind: 'fixture', fixtureId })}
          />
        ) : null}

        {view.name === 'processing' ? <Processing step={step} /> : null}

        {view.name === 'result' ? (
          <ResultView result={view.result} onRestart={() => setView({ name: 'intake' })} />
        ) : null}
      </main>

      <footer className="app-footer">
        <div className="app-footer-inner">
          <p style={{ margin: 0 }}>
            Demo build for the Fireworks Ultra-fast Buildathon. Every letter here is a synthetic
            fixture — fictional names, amounts, and identifiers. Do not use real medical, legal, or
            financial documents in a public demo.
          </p>
          <p style={{ margin: '0.5rem 0 0' }}>
            Nothing you type leaves your device in this build. Source:{' '}
            <a href="https://github.com/nikolas-sapa/plainpaper">github.com/nikolas-sapa/plainpaper</a>
          </p>
        </div>
      </footer>
    </>
  );
}
