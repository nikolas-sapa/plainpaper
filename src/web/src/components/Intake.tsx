import { useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { FIXTURES } from '../lib/fixtures';
import { ClipboardIcon, UploadIcon } from './icons';

interface IntakeProps {
  onText: (text: string) => void;
  onFixture: (fixtureId: string) => void;
}

/**
 * Intake: paste text, choose a text file, or pick a sample letter.
 * PDF and photo intake arrive with the live extraction pipeline; this demo
 * build says so instead of pretending.
 */
export function Intake({ onText, onFixture }: IntakeProps) {
  const [text, setText] = useState('');
  const [fileMessage, setFileMessage] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (text.trim().length > 0) onText(text);
  }

  function onFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setFileMessage(null);
    const isText = file.type.startsWith('text/') || /\.(txt|md)$/i.test(file.name);
    if (!isText) {
      setFileMessage(
        `“${file.name}” is not a text file. This demo build reads pasted text and the sample letters. PDF and photo intake is proven by the local intake receipt (evaluation/intake/), not in the browser.`,
      );
      return;
    }
    file.text().then((content) => {
      setText(content);
      onText(content);
    });
  }

  return (
    <section className="intake" aria-labelledby="intake-title">
      <div>
        <h1 id="intake-title" data-view-heading tabIndex={-1} style={{ outline: 'none' }}>
          What does this letter actually say?
        </h1>
        <p className="intake-lead">
          Put in an official letter — insurance, tax, hospital, landlord, government — and get a
          plain-language card that tells you what it is, what to do, and by when. Every fact shows
          the line it came from, and anything that cannot be checked is labeled, not guessed.
        </p>
      </div>

      <form className="field" onSubmit={submit}>
        <label htmlFor="letter-text">Paste the letter text</label>
        <textarea
          id="letter-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Copy the letter here…"
        />
        <p className="hint">
          Nothing you paste is saved or sent. In this demo, only the sample letters can be checked;
          photo and PDF reading arrive with the live extraction pipeline.
        </p>
        <div className="intake-actions" style={{ marginTop: '1rem' }}>
          <button type="submit" className="btn" disabled={text.trim().length === 0}>
            <ClipboardIcon /> Read this letter
          </button>
          <div className="file-field">
            <label htmlFor="letter-file">
              <UploadIcon /> Or upload a text file
            </label>
            <input
              ref={fileRef}
              id="letter-file"
              type="file"
              accept=".txt,.md,text/plain"
              onChange={onFile}
            />
          </div>
        </div>
        {fileMessage ? (
          <p className="announcement" role="status">
            {fileMessage}
          </p>
        ) : null}
      </form>

      <div className="samples">
        <h2 id="samples-title">Or try a sample letter</h2>
        <p>
          Six synthetic letters — safe, fictional, made for testing. Each one shows a different
          situation, including the ones where PlainPaper refuses to guess.
        </p>
        <ul className="sample-list" aria-labelledby="samples-title">
          {FIXTURES.map((f) => (
            <li key={f.id}>
              <button type="button" className="sample-btn" onClick={() => onFixture(f.id)}>
                <span className="sample-title">{f.title}</span>
                <span className="sample-blurb">{f.blurb}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
