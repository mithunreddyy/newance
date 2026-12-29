'use client';
import { Adjust } from '@/components/Range';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { keepNotes } from '../../start/notes';
import { Proof } from '../table/Proof';
import { changeJob, usePlan, useStudio } from '../table/session';
import { initial, summary } from '../table/project';
import { Customer, Controls } from '../table/Controls';
import { routeOrders } from './logic';
import css from './lab.module.css';

const steps = [
  ['Identity', 'brand-identity', 'The shop name and your drawn line travel with the order.'],
  ['Shop', 'website', 'A buyer needs a way to order. Try adding online payments.'],
  ['Phone', 'mobile-app', 'Make the longest action fit the smallest screen.'],
  ['Order', 'full-stack', 'One hotel set needs twelve lamps. Check the shelf before promising them.'],
  ['Reply', 'ai-agents', 'A reply needs a source. Decide which questions the shop can answer.'],
  ['Receipt', 'automations', 'Compare the payment with the order, then route any difference.'],
];

export function Run() {
  const { job } = useStudio(), q = usePlan(job), router = useRouter();
  const [paid, pay] = useState(q.total), [source, approve] = useState(true), [decided, set] = useState<string[]>([]);
  const rows = routeOrders(job.stock, q.quantity, paid, source, q.issue);
  const key = (row: typeof rows[number]) => row.task + ' · ' + row.problem;
  const waiting = rows.filter(r => r.problem && !decided.includes(key(r)));
  const report = rows.map(r => r.task + ' · ' + (r.problem ? r.problem + '. ' + (decided.includes(key(r)) ? r.action : 'Needs a decision') : r.clear)).join('\n');
  // A different quantity starts a new receipt without remounting the controls.
  const [total, rememberTotal] = useState(q.total);
  function resetChecks() { pay(q.total); approve(true); set([]); }
  if (total !== q.total) {
    rememberTotal(q.total);
    resetChecks();
  }
  const stop = steps.findIndex(([label]) => label === waiting[0]?.stage);
  const last = stop < 0 ? steps.length - 1 : stop;
  const [cursor, advance] = useState(0);
  const [manual, select] = useState<number | null>(null);
  const [reduced, reduce] = useState(false);
  const [visible, watch] = useState(false);
  const screen = useRef<HTMLDivElement>(null);
  const step = manual ?? (reduced ? last : Math.min(cursor, last));
  const running = manual === null && step < last;
  const problem = step === stop ? waiting[0] : undefined;

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const skip = () => reduce(motion.matches);
    skip();
    motion.addEventListener('change', skip);
    let inView = false;
    const update = () => watch(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .25;
      update();
    }, { threshold: .25 });
    observer.observe(screen.current!);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', skip);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);
  useEffect(() => {
    if (!running || !visible) return;
    const timer = setTimeout(() => advance(step + 1), 1800);
    return () => clearTimeout(timer);
  }, [visible, running, step]);

  const [before, compare] = useState(false), [lens, inspect] = useState(false);
  const [title, slug, note] = steps[step];
  const baseline = usePlan(initial);
  const resume = manual !== null && manual < last;
  const action = reduced ? (manual === null ? 'Edit order' : 'Check order') :
    running ? 'Pause order' : resume ? 'Continue order' : 'Run again';
  function toggle() {
    if (running) return select(step);
    if (reduced && manual === null) return select(0);
    compare(false);
    inspect(false);
    advance(resume ? manual : 0);
    select(null);
  }
  const [family, show] = useState(false);
  const shown = before ? initial : job, view = before ? baseline : q;
  return <>
    <section id="order" className={css.order}>
      <div className={css.lead}>
        <h2>Run an order</h2>
        <p>Follow a simulated order from the shop sign to the receipt. Choose a stage to edit it. Try Hotels to order twelve lamps at once.</p>
      </div>
      <div className={css.transport}>
        <button className="btn decide" onClick={toggle}>{action}</button>
        <p role="status">{running ? title + ' · ' + (step + 1) + ' of ' + steps.length : manual !== null ? 'Paused at ' + title : problem ? problem.problem : 'All checks accounted for.'}</p>
        <a href="#exceptions">{waiting.length ? 'Review decisions' : 'View checks'}</a>
      </div>
      <div className={css.steps} role="group" aria-label="Shop stage">
        {steps.map(([label], i) => <label key={label}>
          <input type="radio" name="step" checked={step === i} onChange={() => select(i)} onClick={() => select(i)} />
          <span><small aria-hidden="true">{i + 1}</small> {label}</span>
        </label>)}
      </div>
      <div className={css.split}>
        <div>
          <figure className={css.proof}>
            <div ref={screen} className={css.easel}><Proof key={slug + before} slug={slug} original={before} /></div>
            {lens && <div className={css.lens}>{shown.ink} ink<br />{shown.size}px type · {shown.gap}px gap<br />{shown.speed}ms motion<br />{view.quantity} lamps · {shown.stock} on hand</div>}
            <figcaption>{before ? 'Original' : 'Your version'} · {view.name} · {view.action} · ${view.total}. {view.result}.</figcaption>
          </figure>
          <div className="picks">
            <button className="btn" aria-pressed={before} onClick={() => { select(step); compare(!before); }}>{before ? 'Show my version' : 'Show original'}</button>
            <button className="btn" aria-pressed={lens} onClick={() => { select(step); inspect(!lens); }}>{lens ? 'Put lens down' : 'Inspect the choices'}</button>
            <button className="btn" aria-expanded={family} onClick={() => { select(step); show(!family); }}>Compare four pieces</button>
          </div>
          {family && <div className={css.compare}>{[['brand-identity','Identity'],['website','Shop'],['mobile-app','Phone'],['pitch-deck','Pitch']].map(([id,label]) =>
            <Link key={id} aria-label={'Open ' + label + ' on the worktable'} href={'/studio/table#' + id}><Proof slug={id} original={before} />{label}</Link>)}</div>}
        </div>
        <div className={css.settings}>
          {manual === null ? <>
            <h3>{q.name}</h3>
            <p>{q.quantity} × $90 · {job.stock} on hand</p>
            <div className={css.checks}>
              {steps.map(([label], i) => {
                const row = rows.find(r => r.stage === label);
                let result = i === 0 ? q.name : q.action;
                if (row) result = decided.includes(key(row)) ? row.action : row.problem || row.clear;
                return <div key={label} data-current={i === step || undefined}><b>{label}</b><span>{i > step ? 'Waiting' : result}</span></div>;
              })}
            </div>
            <Customer />
            {problem && <a href="#exceptions">Review {problem.task.toLowerCase()}</a>}
          </> : <>
            <h3>{title}</h3><p>{note}</p>
            {step === 0 && <Link href="/#line">Draw your own mark</Link>}
            {!before && <><Customer /><Controls slug={slug} /></>}
            {slug === 'mobile-app' && <Link href="/services/mobile-app#sample">Measure thumb reach</Link>}
          </>}
          <button className="btn" onClick={() => { resetChecks(); show(false); changeJob(initial); select(0); compare(false); inspect(false); }}>Restore shop</button>
        </div>
      </div>
    </section>
    <section className={css.exceptions} id="exceptions">
      <div className={css.split}>
        <div className={css.brief}>
          <h2>Check the receipt</h2>
          <p>Change the amount or remove the delivery note. Choose who handles the mismatch.</p>
          <div className={css.fields}>
            <Adjust label="Received" min={0} max={q.total + 90} value={paid} display={'$' + paid + ' of $' + q.total}
              onValue={amount => { pay(amount); set(decided.filter(t => !t.startsWith('Payment'))); }} />
            <label><input type="checkbox" checked={source} onChange={e => { approve(e.target.checked); set(decided.filter(t => !t.startsWith('Reply'))); }} /> Approved delivery note</label>
            <button className="btn" onClick={() => { pay(Math.max(0,q.total - 10)); approve(false); set([]); }}>Try a short payment and a missing note</button>
          </div>
          <p className="small">Simulation only. No AI runs and nothing is sent.</p>
        </div>
        <div className={css.receipt}>
          <h3>{q.name}</h3>
          <p className={css.sum}><span>{q.quantity} × $90</span><span>Total ${q.total}</span></p>
          {rows.map(row => {
            const done = decided.includes(key(row));
            return <div key={row.task} className={css.row} data-state={!row.problem ? 'clear' : done ? 'done' : waiting[0] === row ? 'next' : 'wait'}>
              <b>{row.task}</b><span className={waiting[0] === row ? css.wait : ''}>{row.problem || row.clear}</span>
              {done && <i className={css.stamp} aria-hidden="true">Routed</i>}
              {row.problem && <button className="btn" onClick={() => set(done ? decided.filter(t => t !== key(row)) : [...decided,key(row)])}>{done ? 'Undo · ' : ''}{row.action}</button>}
            </div>;
          })}
          <p role="status">{waiting.length ? waiting.length + ' waiting. Next decision · ' + waiting[0].task : 'All checks accounted for.'}</p>
          <div className={css.bar}>
            <button className="btn" onClick={resetChecks}>Reset checks</button>
            <button className="btn decide" onClick={() => { keepNotes(summary(job,q) + '\n' + report); router.push('/start?service=automations'); }}>Add decisions to brief</button>
          </div>
        </div>
      </div>
    </section>
  </>;
}
