'use client';
import { Adjust } from '@/components/Range';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { services } from '@/data/services';
import { keepNotes } from '../../start/notes';
import { workload } from './logic';
import css from './lab.module.css';

function Add({ text, slug }: { text: string; slug: string }) {
  const router = useRouter();
  return <button className="btn decide" onClick={() => { keepNotes(text); router.push('/start?service=' + slug); }}>Add to my brief</button>;
}

export function Planner() {
  const [selected, select] = useState<string[]>([]), [features, write] = useState(''), [later, defer] = useState<string[]>([]);
  const [keep, retain] = useState(true);
  const items = [...new Set(features.split('\n').map(t => t.trim()).filter(Boolean))];
  const chosen = services.filter(s => selected.includes(s.slug));
  const total = chosen.reduce((v,s) => v + Number(s.from.slice(1)), 0);
  const plan = [keep ? 'Review the existing product first.' : 'Start with a new prototype.',
    ...chosen.map(s => s.name + ' from ' + s.from), total ? 'Combined starting prices · $' + total.toLocaleString('en-US') + ' USD. Scope and overlap need review.' : '',
    ...items.map(item => (later.includes(item) ? 'Later · ' : 'First release · ') + item)].filter(Boolean).join('\n');
  return <section id="scope" className={css.scope}>
    <div className={css.lead}>
      <h2>Plan a release</h2>
      <p>Pick services and sort features into now and later. Starting prices exclude hosting and third-party fees. This isn’t a quote.</p>
    </div>
    <div className={css.split}>
      <div className={css.controls}>
        <div className={css.prices}>{services.map(s => <label key={s.slug}><input type="checkbox" checked={selected.includes(s.slug)} onChange={e => select(e.target.checked ? [...selected,s.slug] : selected.filter(v => v !== s.slug))} /><span>{s.name}</span><b>{s.from}</b></label>)}</div>
      </div>
      <div className={css.settings + ' ' + css.tally}>
        <h3>First release</h3>
        <label><input type="checkbox" checked={keep} onChange={e => retain(e.target.checked)} /> The current product still handles the main task</label>
        <label>One feature per line<textarea className="ruled" rows={3} maxLength={1000} value={features} onChange={e => { write(e.target.value); defer(later.filter(v => e.target.value.split('\n').some(t => t.trim() === v))); }} /></label>
        {items.map(item => <label key={item}><input type="checkbox" checked={later.includes(item)} onChange={e => defer(e.target.checked ? [...later,item] : later.filter(v => v !== item))} /> Save for later · {item}</label>)}
        <div role="status">
          <p>Combined starting prices in USD</p>
          <strong className={css.total}>{total ? '$' + total.toLocaleString('en-US') : 'Pick a service'}</strong>
          <p>First release · {items.length - later.length} / Later · {later.length}</p>
        </div>
        <div className={css.bar}><Add text={plan} slug={chosen[0]?.slug ?? ''} /><button className="btn" onClick={() => { select([]); write(''); defer([]); retain(true); }}>Clear plan</button></div>
      </div>
    </div>
  </section>;
}

export function Workflow() {
  const [count, volume] = useState(100), [minutes, duration] = useState(6), [odd, flag] = useState(10), [review, check] = useState(1);
  const [task, name] = useState('Check a payout'), [rules, fixed] = useState(true), [sources, docs] = useState(false);
  const { manual, left, saved } = workload(count,minutes,odd,review);
  const result = rules ? 'Try a rules-based workflow.' : sources ? 'Test an assistant against the approved sources. Have a person check its answers.' : 'Keep this with a person until you have rules or approved sources.';
  const report = [task.trim() || 'Incoming work', result, count + ' items per week × ' + minutes + ' min. ' + odd + ' need a person. Other items take ' + review + ' min to check.',
    'Manual · ' + manual + ' min. With review · ' + left + ' min. ' + (saved < 0 ? 'Extra time' : 'Possible saving') + ' · ' + Math.abs(saved) + ' min per week.'].join('\n');
  const slider = (label: string, value: number, max: number, set: (n: number) => void) => <Adjust label={label} min={0} max={max} value={value} onValue={set} />;
  return <section id="flow" className={css.flow}>
    <div className={css.lead}>
      <h2>Estimate time</h2>
      <p>Set the weekly volume and time per item. See what you could save after human review.</p>
    </div>
    <div className={css.split}>
      <div className={css.controls}>
        <label>Repeated task<input value={task} maxLength={120} onChange={e => name(e.target.value)} /></label>
        {slider('Items per week',count,1000,v => { volume(v); flag(Math.min(v,odd)); })}
        {slider('Minutes by hand',minutes,60,duration)}
        <details>
          <summary>Review settings</summary>
          <div className={css.controls}>
            {slider('Cases needing full attention',odd,count,flag)}
            {slider('Minutes per review',review,60,check)}
            <label><input type="checkbox" checked={rules} onChange={e => fixed(e.target.checked)} /> The same rules apply each time</label>
            <label><input type="checkbox" checked={sources} onChange={e => docs(e.target.checked)} /> We have approved reference documents</label>
          </div>
        </details>
      </div>
      <div className={css.settings}>
        <div role="status">
          <strong className={css.total}>{Math.abs(saved).toLocaleString('en-US')} min</strong>
          <p>{saved < 0 ? 'Extra time' : 'Possible saving'} per week</p>
          <div className={css.chart}>
            {([['By hand',manual],['With review',left]] as const).map(([label, value]) =>
              <div key={label} className={css.pile}>
                <div className={css.stack}><span style={{ height: 100 * value / Math.max(1, manual, left) + '%' }} /></div>
                <p><b>{label}</b> {value.toLocaleString('en-US')} min</p>
              </div>)}
          </div>
          <p>{count-odd} routine checks · {odd} for a person</p>
          <p>{result}</p>
        </div>
        <p className="small">Exceptions take full time. Setup and upkeep are excluded. No AI runs.</p>
        <div className={css.bar}><Add text={report} slug={!rules && sources ? 'ai-agents' : 'automations'} /><button className="btn" onClick={() => { name('Check a payout'); volume(100); duration(6); flag(10); check(1); fixed(true); docs(false); }}>Reset week</button></div>
      </div>
    </div>
  </section>;
}
