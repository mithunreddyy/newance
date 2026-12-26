'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { booking } from '@/data/booking';
import { groups, services } from '@/data/services';
import { look } from '@/stage/Stage';
import { Big } from '@/stage/Scene';
import css from './page.module.css';

const unsure = 'Not sure yet';
const questions = [['brief', 'What is it?'], ['who', 'Who will use it?'], ['now', 'What isn’t working today?']] as const;

/** A sheet of ruled paper. Pick the work, answer three short questions. `first` is a service or a group. */
export default function Brief({ first }: { first: string }) {
  const [error, setError] = useState(false), [done, setDone] = useState<'' | 'saved' | 'stuck'>(''), [chosen, setChosen] = useState(first), [kept, setKept] = useState('');
  const service = services.find((s) => s.slug === chosen), group = groups.find((g) => g.id === chosen || g.slugs.includes(chosen));
  const form = service?.slug ?? group?.form ?? 'turn', sheet = useRef<HTMLFormElement>(null);
  useEffect(look, [form]);
  // Notes from the pricing page, or from before you went to the calendar. Once.
  useEffect(() => { try { const notes = sessionStorage.getItem('brief'); if (notes) { setKept(notes); sessionStorage.removeItem('brief'); } } catch { /* storage is off */ } }, []);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const said = [...event.currentTarget.querySelectorAll('textarea')].flatMap((t) => (t.value.trim() ? `${t.labels![0].textContent}\n${t.value.trim()}` : []));
    if (!said.length) { setError(true); sheet.current!.querySelector('textarea')!.focus(); return; }
    const text = [service?.name ?? group?.name ?? unsure, ...said].join('\n\n');
    const file = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('name') === 'keep';
    if (booking && !file) {
      // Kept in this tab, so coming back from the calendar doesn't lose it.
      try { sessionStorage.setItem('brief', said.join('\n\n')); } catch { /* storage is off */ }
      try { await navigator.clipboard.writeText(text); location.assign(booking); } catch { setDone('stuck'); }
      return;
    }
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' })), link = document.createElement('a');
    link.href = url; link.download = 'Newance brief.txt'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDone('saved');
  }

  const pick = (name: string, value: string, label: string, on: boolean) => <label key={value}><input type="radio" name={name} value={value} checked={on} onChange={() => setChosen(value)} />{label}</label>;
  return (
    <section className={css.page} data-form={form}>
      <div className={css.words}>
        <Big as="h1" lines={['Start a', 'project']} />
        <p>{booking ? 'A few lines are enough. Then pick a time to talk it through.' : 'A few lines are enough. Save them as a file you can share. Nothing is sent from this page.'}</p>
      </div>
      <div className={css.spot} data-spot />
      <form ref={sheet} className={css.form} data-solid noValidate onSubmit={send} onChange={() => { setError(false); setDone(''); }}>
        <fieldset>
          <legend>What do you need?</legend>
          <div className="picks">{groups.map((g) => pick('group', g.id, g.name, g === group))}{pick('group', '', unsure, !group)}</div>
        </fieldset>
        {!!group?.slugs.length && (
          <fieldset key={group.id} className={css.which}>
            <legend>Which part of {group.name.toLowerCase()}?</legend>
            <div className="picks">{group.slugs.map((slug) => pick('service', slug, services.find((s) => s.slug === slug)!.name, slug === chosen))}{pick('service', group.id, unsure, !service)}</div>
          </fieldset>
        )}
        {kept && <div><label htmlFor="kept">What you’ve written so far</label><textarea id="kept" className="ruled" rows={1} value={kept} onChange={(e) => setKept(e.target.value)} /></div>}
        {questions.map(([id, ask], i) => (
          <div key={id}>
            <label htmlFor={id}>{ask}</label>
            <textarea id={id} name={id} className="ruled" rows={1} aria-invalid={(!i && error) || undefined} aria-describedby={!i && error ? 'error' : undefined} />
            {!i && <p id="error" role="alert" className={css.error}>{error && 'Write a line about what it is, then try again.'}</p>}
          </div>
        ))}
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
