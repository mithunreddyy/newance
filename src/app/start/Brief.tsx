'use client';
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { booking } from '@/data/booking';
import { groups, services } from '@/data/services';
import { look } from '@/stage/Stage';
import { formOf } from '@/stage/forms';
import { fold, unfold } from './share';
import css from './page.module.css';

const unsure = 'Not sure yet';
const questions = [['brief', 'What is it?'], ['who', 'Who will use it?'], ['now', 'What isn’t working today?']] as const;

/** Three sheets, one for each question. The one you are answering opens wide and the others wait, with your words on them. `first` is a service or a group. */
export default function Brief({ first }: { first: string }) {
  const [error, setError] = useState(false), [done, setDone] = useState<'' | 'saved' | 'stuck' | 'linked' | 'nolink'>(''), [chosen, setChosen] = useState(first), [kept, setKept] = useState(''), [shared, setShared] = useState(false), [open, setOpen] = useState(0);
  const service = services.find((s) => s.slug === chosen), group = groups.find((g) => g.id === chosen || g.slugs.includes(chosen));
  const form = group ? `wall-${group.id}` : 'wall-clay', wall = formOf(form), sheet = useRef<HTMLFormElement>(null);
  useEffect(look, [form]);
  // A brief someone shared is in the end of the link. Open it once, then leave the address clean.
  useEffect(() => {
    const open = () => {
      if (!location.hash.startsWith('#brief=')) return;
      const got = unfold(location.hash.slice(7)); history.replaceState(history.state, '', location.pathname + location.search);
      if (!got) { setDone('nolink'); return; }
      if (got.service === '' || services.some((s) => s.slug === got.service) || groups.some((g) => g.id === got.service)) setChosen(got.service);
      questions.forEach(([id]) => { sheet.current!.querySelector<HTMLTextAreaElement>(`#${id}`)!.value = got.answers[id] ?? ''; });
      setKept(got.answers.kept ?? ''); setShared(true);
    };
    open(); addEventListener('hashchange', open); return () => removeEventListener('hashchange', open);
  }, []);
  // Notes from the pricing page, or from before you went to the calendar. Once.
  useEffect(() => { try { const notes = sessionStorage.getItem('brief'); if (notes) { setKept(notes); sessionStorage.removeItem('brief'); } } catch { /* storage is off */ } }, []);

  const written = () => [...sheet.current!.querySelectorAll('textarea')].filter((t) => t.value.trim());
  const empty = () => { if (written().length) return false; setError(true); sheet.current!.querySelector('textarea')!.focus(); return true; };
  async function share() {
    if (empty()) return;
    const link = `${location.origin}/start#brief=${fold({ service: chosen, answers: Object.fromEntries(written().map((t) => [t.id, t.value.trim()])) })}`;
    try { await navigator.clipboard.writeText(link); setDone('linked'); } catch { setDone('stuck'); }
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (empty()) return;
    const said = written().map((t) => `${t.labels![0].textContent}\n${t.value.trim()}`);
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
    <section className={css.page} data-form={form} data-tone={wall.dark ? 'dark' : 'light'} style={{ '--here': wall.ground } as CSSProperties}>
      <form ref={sheet} className={css.form} noValidate onSubmit={send} onChange={() => { setError(false); setDone(''); }}>
        <p className={css.paper}>Newance brief<b>{service?.name ?? group?.name ?? unsure}</b></p>
        <div className={css.top}>
          <h1>Start a project</h1>
          <fieldset>
            <legend className="sr">What do you need?</legend>
            <div className="picks">{groups.map((g) => pick('group', g.id, g.name, g === group))}{pick('group', '', unsure, !group)}</div>
          </fieldset>
          {!!group?.slugs.length && (
            <fieldset key={group.id} className={css.which}>
              <legend className="sr">Which part of {group.name.toLowerCase()}?</legend>
              <div className="picks">{group.slugs.map((slug) => pick('service', slug, services.find((s) => s.slug === slug)!.name, slug === chosen))}{pick('service', group.id, unsure, !service)}</div>
            </fieldset>
          )}
        </div>
        {shared && <p className={css.shared}>Someone shared this brief with you. Change what you like, then save it or pass it&nbsp;on.</p>}
        {kept && <div className={css.kept}><label htmlFor="kept">What you’ve written so far</label><textarea id="kept" className="ruled" rows={1} value={kept} onChange={(e) => setKept(e.target.value)} /></div>}
        <div className={css.sheets}>
          {questions.map(([id, ask], i) => (
            // A sheet opens when its question is focused and stays open after, so a button never moves away as you press it.
            <div key={id} className={css.sheet} data-open={open === i || undefined} data-solid onClick={(e) => { if (open !== i && !(e.target as Element).closest('button, a')) e.currentTarget.querySelector('textarea')!.focus(); }}>
              <label htmlFor={id}>{ask}</label>
              <textarea id={id} name={id} className="ruled" rows={1} placeholder=" " onFocus={() => setOpen(i)} aria-invalid={(!i && error) || undefined} aria-describedby={!i && error ? 'error' : undefined} />
              {!i && <p id="error" role="alert" className={css.error}>{error && 'Write a line about what it is, then try again.'}</p>}
              {i === 2 && (
                <div className={css.end}>
                  <button className="btn decide">{booking ? 'Choose a time' : 'Save brief'}</button>
                  {booking && <button className="btn" name="keep">Save as a file</button>}
                  <button type="button" className="btn" onClick={share}>Copy a link</button>
                  <button type="button" className="btn" onClick={() => { if (!empty()) print(); }}>Print it</button>
                  {!done && <p className="small">{booking ? <>Choosing a time copies your brief and opens our calendar. Paste it into the booking&nbsp;notes.</> : 'Nothing is sent from this page.'}</p>}
                  <p role="status" className="small">{done === 'saved' && 'Download started. Nothing was sent.'}{done === 'linked' && 'Link copied. Your words are inside the link itself, so give it only to people who should read them.'}{done === 'nolink' && 'That link is broken or cut short. Ask for it again, or write your own here.'}{done === 'stuck' && <>Your browser didn’t let us copy it. {booking ? <>Copy your brief yourself, then <a href={booking}>open the&nbsp;calendar</a>.</> : 'Save the brief as a file instead.'}</>}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </form>
    </section>
  );
}
