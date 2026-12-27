'use client';
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { Signature, remember, usePlan, useStudio } from '@/app/studio/table/session';
import { initial, summary } from '@/app/studio/table/project';
import { presentation } from '@/app/studio/table/Proof';
import { booking } from '@/data/booking';
import { groups, services } from '@/data/services';
import { look } from '@/stage/Stage';
import { formOf } from '@/stage/forms';
import { takeNotes } from './notes';
import { fold, unfold } from './share';
import css from './page.module.css';

const unsure = 'Not sure yet';
const questions = [['brief', 'What is it?'], ['who', 'Who will use it?'], ['now', 'What isn’t working today?']] as const;

/** Three sheets, one for each question. The one you are answering opens wide and the others wait, with your words on them. `first` is a service or a group. */
export default function Brief({ first }: { first: string }) {
  const { line, picture, job } = useStudio();
  const choices = summary(job, usePlan(job));
  const [folder, setFolder] = useState<string[]>([]);
  const [art, setArt] = useState('');
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false), [done, setDone] = useState<'' | 'saved' | 'stuck' | 'linked' | 'copied' | 'nolink'>(''), [chosen, setChosen] = useState(first), [kept, setKept] = useState<string | undefined>(), [shared, setShared] = useState(false), [open, setOpen] = useState(0);
  const service = services.find((s) => s.slug === chosen), group = groups.find((g) => g.id === chosen || g.slugs.includes(chosen));
  const form = group ? `wall-${group.id}` : 'wall-clay', wall = formOf(form), sheet = useRef<HTMLFormElement>(null);
  useEffect(look, [form]);
  // A brief someone shared is in the end of the link. Open it once, then leave the address clean.
  useEffect(() => {
    setReady(true);
    const open = () => {
      if (!location.hash.startsWith('#brief=')) return;
      const got = unfold(location.hash.slice(7)); history.replaceState(history.state, '', location.pathname + location.search);
      if (!got) { setDone('nolink'); return; }
      if (got.service === '' || services.some((s) => s.slug === got.service) || groups.some((g) => g.id === got.service)) setChosen(got.service);
      questions.forEach(([id]) => { sheet.current!.querySelector<HTMLTextAreaElement>(`#${id}`)!.value = got.answers[id] ?? ''; });
      setFolder([]); setKept(got.answers.kept); setShared(true);
    };
    const notes = takeNotes();
    if (notes) setKept(notes);
    open(); addEventListener('hashchange', open); return () => removeEventListener('hashchange', open);
  }, []);
  const written = () => [...sheet.current!.querySelectorAll('textarea')].filter((t) => t.value.trim());
  const empty = () => { if (written().length) return false; setError(true); sheet.current!.querySelector('textarea')!.focus(); return true; };
  const collect = () => {
    if (empty()) return;
    const pages = written().map(t => t.labels![0].textContent + '\n' + t.value.trim());
    const missing = questions.filter(([id]) => !sheet.current!.querySelector<HTMLTextAreaElement>('#' + id)!.value.trim());
    if (missing.length) pages.push('Still to discuss\n' + missing.map(([, ask]) => ask).join('\n'));
    setFolder(pages);
    setArt(!shared && (line || job !== initial) ? presentation(job, line).toDataURL() : '');
    requestAnimationFrame(() => document.getElementById('folder')?.focus());
  };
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
      try { await navigator.clipboard.writeText(text); } catch { setDone('stuck'); return; }
      try { sessionStorage.setItem('brief', said.join('\n\n')); } catch { setDone('copied'); return; }
      location.assign(booking);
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
      <form ref={sheet} className={css.form} noValidate onSubmit={send} onChange={() => { setError(false); setDone(''); setFolder([]); }}>
        <noscript>Turn on JavaScript to save, share or print your brief.</noscript>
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
        {kept !== undefined && <div className={css.kept}><label htmlFor="kept">What you’ve written so far</label><textarea id="kept" className="ruled" rows={1} value={kept} onChange={(e) => setKept(e.target.value)} /></div>}
        {!shared && (picture || line || job !== initial) && <div className={css.extras}>
          <Signature width={78} />
          <p>Artwork stays in this tab. Open the folder to print it. Links and text files only include your words.</p>
          {line && <button type="button" className="btn" onClick={() => { remember({ line: null }); setFolder([]); }}>Remove line</button>}
          {picture && <button type="button" className="btn" onClick={() => remember({ picture: '' })}>Remove picture</button>}
          {job !== initial && !kept?.includes(choices) && <button type="button" className="btn" onClick={() => { setKept([kept, choices].filter(Boolean).join('\n')); setFolder([]); setDone(''); setError(false); }}>Include studio choices</button>}
        </div>}
        <div className={css.sheets}>
          {questions.map(([id, ask], i) => (
            // A sheet opens when its question is focused and stays open after, so a button never moves away as you press it.
            <div key={id} className={css.sheet} data-open={open === i || undefined} data-solid onClick={(e) => { if (open !== i && !(e.target as Element).closest('button, a')) e.currentTarget.querySelector('textarea')!.focus(); }}>
              <label htmlFor={id}>{ask}</label>
              <textarea id={id} className="ruled" rows={1} placeholder=" " onFocus={() => setOpen(i)} aria-invalid={(!i && error) || undefined} aria-describedby={!i && error ? 'error' : undefined} />
              {!i && <p id="error" role="alert" className={css.error}>{error && 'Write a line about what it is, then try again.'}</p>}
              {i === 2 && (
                <div className={css.end}>
                  <button disabled={!ready} className="btn decide">{booking ? 'Choose a time' : 'Save brief'}</button>
                  {booking && <button disabled={!ready} className="btn" name="keep">Save as a file</button>}
                  <button disabled={!ready} type="button" className="btn" onClick={share}>Copy a link</button>
                  <button disabled={!ready} type="button" className="btn" onClick={() => { if (!empty()) print(); }}>Print it</button>
                  <button disabled={!ready} type="button" className="btn" onClick={collect}>Open folder</button>
                  {!done && <p className="small">{booking ? <>Choosing a time copies your brief and opens our calendar. Paste it into the booking&nbsp;notes.</> : 'Nothing is sent from this page.'}</p>}
                  <p role="status" className={done === 'linked' ? css.copied : 'small'}>{done === 'saved' && 'Download started. Nothing was sent.'}{done === 'linked' && 'Link copied. Your words are inside the link itself, so give it only to people who should read them.'}{done === 'copied' && <>Brief copied. <a href={booking} target="_blank" rel="noopener noreferrer">Open the calendar in a new tab</a> to keep your brief here.</>}{done === 'nolink' && 'That link is broken or cut short. Ask for it again, or write your own here.'}{done === 'stuck' && <>Your browser didn’t let us copy it. {booking ? <>Copy your brief yourself, then <a href={booking} target="_blank" rel="noopener noreferrer">open the&nbsp;calendar</a>.</> : 'Save the brief as a file instead.'}</>}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </form>
      {folder.length > 0 && <article className={css.folder} id="folder" tabIndex={-1}>
        {!shared && <Signature width={140} />}
        <h2>{service?.name ?? group?.name ?? 'Project brief'}</h2>
        {folder.map((page, i) => <p key={i}>{page}</p>)}
        {art && <img src={art} alt="The twelve pieces from your worktable" />}
        {!shared && picture && <img src={picture} alt="Your page with your marks and notes" />}
        <div className={css.extras}>
          <button className="btn decide" onClick={() => print()}>Print or save as PDF</button>
          <button className="btn" onClick={() => { setFolder([]); sheet.current?.querySelector('textarea')?.focus(); }}>Back to the sheets</button>
        </div>
      </article>}
    </section>
  );
}
