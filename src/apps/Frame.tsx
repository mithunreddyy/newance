'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Load } from './Load';
import { apps } from './list';
import css from './Frame.module.css';

/** A client’s web app and phone app on one of our own pages. It can be opened on its own, or put back as it was. */
export function Frame({ slug }: { slug: string }) {
  const a = apps[slug], [round, again] = useState(0);
  return <section id="app" className={css.frame} data-solid data-tone="light" style={{ backgroundColor: a.tint }} aria-labelledby="app-title">
    <div className={css.head}>
      <div><h2 id="app-title">{a.name}</h2><p>{a.does}</p></div>
      <p><b>Try this.</b> {a.try}</p>
    </div>
    <div className={css.window} key={round}><Load slug={slug} /></div>
    <div className={css.foot}>
      <p>Made for {a.client}. The client and everything in it are made up. Both apps work, and share the same data.</p>
      <div>
        <button type="button" className="btn" onClick={() => again(round + 1)}>Start again</button>
        <Link className="btn decide" href={'/apps/' + slug}>Open it full size</Link>
      </div>
    </div>
  </section>;
}
