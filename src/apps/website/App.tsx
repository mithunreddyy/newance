'use client';
import { useEffect, useRef, useState } from 'react';
import { figtree, young } from '../fonts';
import { money, useUndo } from '../kit';
import { Head } from './Dahlia';
import { choose, days, fewest, field, free, missing, put, total, type Bag, type Form2, type Flower } from './logic';
import css from './app.module.css';

const blank: Form2 = { name: '', street: '', zip: '', day: '', note: '' };
const forms = { dinner: 'Dinner plate', ball: 'Ball', cactus: 'Cactus', single: 'Single', pompon: 'Pompon' };

function Plant({ f, n }: { f: Flower; n: number }) {
  const top = 470 - f.tall * 8.2, R = 62 * f.size;
  return <svg viewBox="-90 0 180 480" aria-hidden="true" data-none={!f.left || undefined}>
    <path d={`M0 480C-6 ${top + 190} 8 ${top + 110} 0 ${top}`} stroke="#4b6a3c" strokeWidth="5" fill="none" />
    {[.3, .55, .76].map((t, i) => <g key={t} transform={`translate(0 ${top + (480 - top) * t}) scale(${i % 2 ? -1 : 1} 1) rotate(${-24 + i * 9})`}><path d="M0 0C18-26 50-30 76-14C54 4 22 10 0 0Z" fill={f.id === 'bishop' ? '#33292b' : i % 2 ? '#5d7f49' : '#4b6a3c'} /><path d="M4-1Q40-10 72-14" stroke="#fff3" fill="none" /></g>)}
    {f.left ? <g transform={`translate(0 ${top})`}><Head f={f} R={R} /></g> : <g transform={`translate(0 ${top})`}><path d="M0 0L44-22" stroke="#21251f" strokeWidth="1.5" /><path className={css.out} d="M34-52h56v32H34l-10-16Z" /><text x="62" y="-30" fontSize="17" fontWeight="650" textAnchor="middle" fill="#21251f">Friday</text></g>}
    {n > 0 && <g transform={`translate(${Math.min(58, R * .8)} ${top - R * .7})`}><circle r="19" fill="#21251f" /><text textAnchor="middle" y="7" fontSize="20" fontWeight="600" fill="#fff">{n}</text></g>}
  </svg>;
}

export default function DahliaRow() {
  const bag = useUndo<Bag>({ jowey: 3, cafe: 1 }), [on, look] = useState('cafe'), [view, go] = useState<'field' | 'bag' | 'done'>('field'), [form, fill] = useState(blank), [tried, tryIt] = useState(false), [seed, turn] = useState(0), row = useRef<HTMLDivElement>(null), title = useRef<HTMLHeadingElement>(null), moved = useRef(false);
  const t = total(bag.now), f = field.find((x) => x.id === on)!, n = bag.now[on] ?? 0, gaps = tried ? missing(form) : {};
  useEffect(() => { if (moved.current) { title.current?.focus({ preventScroll: true }); title.current?.closest('[data-top]')?.scrollTo(0, 0); } }, [view]);
  const open = (v: typeof view) => { moved.current = true; go(v); };
  const order = (e: React.FormEvent) => { e.preventDefault(); tryIt(true); const g = missing(form), first = Object.keys(g)[0]; if (first) document.getElementById('dr-' + first)?.focus(); else if (!t.short) open('done'); };
  const text = (k: 'name' | 'street' | 'zip', label: string, more: object) => <label className={css.field}>{label}<input id={'dr-' + k} value={form[k]} onChange={(e) => fill({ ...form, [k]: e.target.value })} aria-invalid={!!gaps[k]} aria-describedby={gaps[k] && 'dr-e-' + k} {...more} />{gaps[k] && <em id={'dr-e-' + k}>{gaps[k]}</em>}</label>;

  return <div className={`${css.app} ${figtree.className} ${young.variable}`} data-top>
    <header>
      <button type="button" className={css.logo} onClick={() => open('field')}>Dahlia Row</button>
      <p>Cut on Tuesdays, Thursdays and Saturdays</p>
      <button type="button" className={css.bag} onClick={() => open('bag')} aria-label={`Your bunch, ${t.stems} stems, ${money(t.all)}`}>{t.stems ? <>{t.stems} stems <b>{money(t.all)}</b></> : 'Nothing picked'}</button>
    </header>

    {view === 'field' && <>
      <div className={css.top}>
        <h3 ref={title} tabIndex={-1}>This is the whole row.<br />Pick what you like.</h3>
        <div><p>Nine kinds are standing this morning, drawn to height. Ten stems make a bunch.</p><button type="button" className={css.link} onClick={() => { bag.set(choose(seed)); turn(seed + 1); }}>Pick ten for me</button></div>
      </div>
      <div className={css.row} ref={row} role="group" aria-label="The flowers">
        {field.map((x) => <button key={x.id} type="button" aria-pressed={x.id === on} onClick={() => look(x.id)} aria-label={`${x.name}, ${x.tall} inches, ${money(x.price)} a stem, ${x.left ? x.left + ' standing' : 'cut out'}`}><Plant f={x} n={bag.now[x.id] ?? 0} /><span>{x.name}</span></button>)}
      </div>
      <div className={css.pick} role="group" aria-label={f.name}>
        <div><h4>{f.name}</h4><p>{f.note}</p></div>
        <dl><div><dt>Form</dt><dd>{forms[f.form]}</dd></div><div><dt>Stem</dt><dd>{f.tall} in</dd></div><div><dt>Standing</dt><dd>{f.left - n || 'None'}</dd></div><div><dt>Each</dt><dd>{money(f.price)}</dd></div></dl>
        <div className={css.count}><button type="button" aria-label={`One ${f.name} fewer`} disabled={!n} onClick={() => bag.set((b) => put(b, on, -1))}>−</button><output>{n}</output><button type="button" aria-label={`One more ${f.name}`} disabled={n >= f.left} onClick={() => bag.set((b) => put(b, on, 1))}>+</button></div>
        <div className={css.go}><p role="status">{t.short ? `${t.short} more to make a bunch.` : `A bunch of ${t.stems}, for ${money(t.flowers)}.`}</p>{bag.can && <button type="button" className={css.link} onClick={bag.undo}>Undo</button>}<button type="button" className={css.main} disabled={!!t.short} onClick={() => open('bag')}>Send this bunch</button></div>
      </div>
    </>}

    {view === 'bag' && <form className={css.till} onSubmit={order} noValidate>
      <div className={css.bunch}>
        <h3 ref={title} tabIndex={-1}>{t.stems ? 'Your bunch' : 'Nothing picked yet'}</h3>
        <svg viewBox="-150 -140 300 250" aria-hidden="true">{t.lines.flatMap((l) => Array.from({ length: Math.min(l.n, 8) }, (_, i) => l.flower.id + i)).slice(0, 19).map((k, i) => { const a = i * 2.39996, q = 27 * Math.sqrt(i); return [q, a, field.find((x) => k.startsWith(x.id))!] as const; }).sort((a, b) => b[0] - a[0]).map(([q, a, x], i) => <g key={i} transform={`translate(${(q * Math.cos(a)).toFixed(1)} ${(q * Math.sin(a) * .8 - 10).toFixed(1)})`}><Head f={x} R={30 * x.size} /></g>)}</svg>
        <ul>{t.lines.map((l) => <li key={l.flower.id}><span>{l.flower.name}</span><span className={css.count}><button type="button" aria-label={`One ${l.flower.name} fewer`} onClick={() => bag.set((b) => put(b, l.flower.id, -1))}>−</button><output>{l.n}</output><button type="button" aria-label={`One more ${l.flower.name}`} disabled={l.n >= l.flower.left} onClick={() => bag.set((b) => put(b, l.flower.id, 1))}>+</button></span><b>{money(l.cost)}</b></li>)}</ul>
        {t.stems > 0 && <p className={css.sum}><span>The van{t.van ? `, free over ${money(free)}` : ''}</span><b>{t.van ? money(t.van) : 'Free'}</b></p>}
        <p className={css.sum}><span>Total</span><b>{money(t.all)}</b></p>
      </div>
      <div className={css.where}>
        <h3>Where to?</h3>
        {text('name', 'Who they’re for', { autoComplete: 'off' })}{text('street', 'Street', { autoComplete: 'off' })}{text('zip', 'Zip code', { inputMode: 'numeric', maxLength: 5, autoComplete: 'off' })}
        <fieldset aria-describedby={gaps.day && 'dr-e-day'}><legend>Which cutting day?</legend>{days.map((d, i) => <label key={d}><input id={i ? undefined : 'dr-day'} type="radio" name="dr-day" checked={form.day === d} onChange={() => fill({ ...form, day: d })} />{d}</label>)}{gaps.day && <em id="dr-e-day">{gaps.day}</em>}</fieldset>
        <label className={css.field}>A card, if you want one<textarea rows={2} maxLength={120} value={form.note} onChange={(e) => fill({ ...form, note: e.target.value })} /><small>{120 - form.note.length} letters left</small></label>
        <div className={css.end}><button type="button" className={css.link} onClick={() => open('field')}>Back to the row</button><button className={css.main} disabled={!!t.short}>{t.short ? `Pick ${t.short} more first` : `Order for ${money(t.all)}`}</button></div>
        <p role="status" className={css.soft}>{Object.keys(gaps).length ? `${Object.keys(gaps).length} ${Object.keys(gaps).length > 1 ? 'things are' : 'thing is'} missing.` : 'This is a sample shop. No order or payment is taken.'}</p>
      </div>
    </form>}

    {view === 'done' && <div className={css.done}><h3 ref={title} tabIndex={-1}>{t.stems} stems for {form.name.trim()}, cut on {form.day}.</h3><p>They’d go to {form.street.trim()}, {form.zip.trim()}.{form.note.trim() && ` The card says “${form.note.trim()}”`}</p><p>In the real shop this order would now be with the farm. Here, nothing was sent or charged.</p><button type="button" className={css.main} onClick={() => { bag.set({}); fill(blank); tryIt(false); open('field'); }}>Pick another bunch</button></div>}
  </div>;
}
