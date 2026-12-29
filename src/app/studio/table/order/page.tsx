import Link from 'next/link';
import { Run } from '../../lab/Run';
import { Planner, Workflow } from '../../lab/Tools';
import { Ink } from '../../lab/Ink';
import css from '../../lab/lab.module.css';

export const metadata = { title: 'Run an order on the worktable' };

export default function Order() {
  return <div className={css.lab} data-form="wall-clay" data-solid data-first>
    <h1 className="sr">Worktable order and planning</h1>
    <Run />
    <Planner />
    <Workflow />
    <section id="ink" className={css.ink}>
      <div className={css.lead}>
        <h2>Type &amp; colour</h2>
        <p>Check the contrast of a label and save its CSS.</p>
      </div>
      <Ink />
    </section>
    <section className={css.bar}>
      <Link href="/studio/table">Back to the worktable</Link>
      <Link href="/studio/lab">Studio tools</Link>
      <Link href="/start">Review the brief</Link>
    </section>
  </div>;
}
