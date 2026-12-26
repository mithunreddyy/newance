'use client';
import { useRef, useState, type CSSProperties } from 'react';
import { checks } from '@/demos/checks';
import css from './BuiltSheet.module.css';

type Result = { ok: boolean; ms: number };
const run = (passes: () => boolean): Result => {
  const start = performance.now();
  let ok = false;
  try { ok = passes(); } catch { /* a check that throws has failed */ }
  return { ok, ms: performance.now() - start };
};

export function BuiltSheet({ slug, source }: { slug: string; source: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [results, setResults] = useState<Result[]>([]);
  const [runs, setRuns] = useState(0);
  const list = checks[slug], lines = source.split('\n'), passed = results.filter((r) => r.ok).length;
  const runAll = () => { setResults(list.map(([, passes]) => run(passes))); setRuns((n) => n + 1); };

  return (
    <>
      <button type="button" className="btn" onClick={() => dialog.current?.showModal()}>See how it’s built</button>
      <dialog ref={dialog} className={css.sheet} aria-labelledby="built" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <div className={css.inside}>
          <header>
            <h2 id="built">How it’s built</h2>
            <button type="button" className={css.close} aria-label="Close" onClick={() => dialog.current?.close()}>
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5.5 5.5 9 9m0-9-9 9" /></svg>
            </button>
          </header>
          <section aria-labelledby="checks">
            <div className={css.bar}>
              <h3 id="checks">Checks</h3>
              <button type="button" className="btn" onClick={runAll}>{results.length ? 'Run again' : 'Run the checks'}</button>
            </div>
            <ul key={runs} className={css.checks}>
              {list.map(([name], i) => {
                const r = results[i];
                return (
                  <li key={name} style={{ '--i': i } as CSSProperties} data-state={r ? (r.ok ? 'pass' : 'fail') : undefined}>
                    <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" />{r && <path d={r.ok ? 'm6 10.3 2.7 2.7L14 7.5' : 'm7 7 6 6m0-6-6 6'} />}</svg>
                    {name}
                    {r && <span className="num">{r.ok ? 'Passed' : 'Failed'}, {r.ms < 0.1 ? 'under 0.1' : r.ms.toFixed(1)} ms</span>}
                  </li>
                );
              })}
            </ul>
            <p role="status" className="soft">{results.length ? `${passed} of ${list.length} passed, just now, in your browser.` : 'These run in your browser.'}</p>
          </section>
          <section aria-labelledby="rules">
            <div className={css.bar}><h3 id="rules">The rules</h3><span className="soft">{lines.length} lines, from this site’s own code</span></div>
            <pre className={css.code} tabIndex={0} aria-label="Source code of the rules"><code>{lines.map((line, i) => <span key={i} data-note={/^\s*(\/\/|\*|\/\*)/.test(line) || undefined}>{line || ' '}</span>)}</code></pre>
          </section>
        </div>
      </dialog>
    </>
  );
}
