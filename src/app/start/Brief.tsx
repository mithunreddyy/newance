'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { booking } from '@/data/booking';
import { groups, services } from '@/data/services';
import { look } from '@/stage/Stage';
import { Big } from '@/stage/Scene';
import css from './page.module.css';

const unsure = 'Not sure yet';

export default function Brief({ service = unsure }: { service?: string }) {
  const [error, setError] = useState(false);
  const [done, setDone] = useState<'' | 'saved' | 'stuck'>('');
  const [chosen, setChosen] = useState(service);
  const form = services.find((s) => s.name === chosen)?.slug ?? groups.find((g) => g.name === chosen)?.form ?? 'turn';
  useEffect(look, [form]);
  const field = useRef<HTMLTextAreaElement>(null);
  // Notes from the pricing page, once.
  useEffect(() => { try { const kept = sessionStorage.getItem('brief'); if (kept && field.current) { field.current.value = kept; sessionStorage.removeItem('brief'); } } catch { /* storage is off */ } }, []);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const field = form.querySelector('textarea')!;
    if (!field.value.trim()) {
      setError(true);
      field.focus();
      return;
    }
    const text = `${form.querySelector('select')!.value}\n\n${field.value.trim()}`;
    const keep = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('name') === 'keep';
    if (booking && !keep) {
      // Kept in this tab, so coming back from the calendar doesn't lose it.
      try { sessionStorage.setItem('brief', field.value); } catch { /* storage is off */ }
      try { await navigator.clipboard.writeText(text); location.assign(booking); } catch { setDone('stuck'); }
      return;
    }
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Newance brief.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDone('saved');
  }

  return (
    <section className={css.page} data-form={form}>
      <div className={css.words}>
        <Big as="h1" lines={['Start a', 'project']} />
        <p>{booking ? 'A few lines are enough. Then pick a time to talk it through.' : 'A few lines are enough. Save them as a file you can share. Nothing is sent from this page.'}</p>
      </div>
      <div className={css.spot} data-spot />
      <form className={css.form} data-solid noValidate onSubmit={send} onChange={() => { setError(false); setDone(''); }}>
      <div>
        <label htmlFor="brief">What you want to make</label>
        <p id="hint" className={css.hint}>What it is, who will use it, and what isn’t working today.</p>
        <textarea ref={field} id="brief" name="brief" rows={7} aria-invalid={error} aria-describedby={error ? 'hint error' : 'hint'} />
        <p id="error" role="alert" className={css.error}>{error && 'Write a sentence about what you want to make, then try again.'}</p>
      </div>
      <div>
        <label htmlFor="service">Service</label>
        <select id="service" name="service" value={chosen} onChange={(e) => setChosen(e.target.value)}>
          <option>{unsure}</option>
          {services.map((s) => <option key={s.slug}>{s.name}</option>)}
          {groups.filter((g) => !g.slugs.length).map((g) => <option key={g.id}>{g.name}</option>)}
        </select>
      </div>
      <div className={css.end}>
        <button className="btn decide">{booking ? 'Choose a time' : 'Save brief'}</button>
        {booking && <button className="btn" name="keep">Save as a file</button>}
        {booking && <p className="small">Choosing a time copies your brief and opens our calendar. Paste it into the booking&nbsp;notes.</p>}
        <p role="status" className="soft">{done === 'saved' && 'Download started. Nothing was sent.'}{done === 'stuck' && <>Your browser didn’t let us copy the brief. Copy it yourself, then <a href={booking}>open the&nbsp;calendar</a>.</>}</p>
      </div>
      </form>
    </section>
  );
}
