import type { ReactNode } from 'react';
import css from './DemoFrame.module.css';

/** Frame for every demo. `note` says plainly what is simulated. */
export function DemoFrame({ title, business, note, children }: { title: string; business: string; note: string; children: ReactNode }) {
  return (
    <section className={`columns ${css.demo}`} aria-labelledby="demo-title">
      <header>
        <h2 id="demo-title">{title}</h2>
        <p className="soft">{business}</p>
        <p className="small soft">{note}</p>
      </header>
      <div className={css.work}>{children}</div>
    </section>
  );
}
