'use client';
import Link from 'next/link';
import { track } from '@/data/events';
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { liftPrint } from '../editions/Travel';
import { Enclosure } from '../editions/Visit';
import { Signature, remember, useChoice, usePlan, useStudio } from '@/app/studio/table/session';
import { initial, summary } from '@/app/studio/table/project';
import { presentation } from '@/app/studio/table/Proof';
import { Enquiry } from '../contact/Enquiry';
import { booking } from '@/data/booking';
import { groups, services } from '@/data/services';
import { look } from '@/stage/Stage';
import { formOf } from '@/stage/forms';
import { useDrawings } from '@/samples/useDrawings';
import { given, opening, ours } from '@/samples/word';
import { takeNotes } from './notes';
import { fold, unfold, type Shared } from './share';
import css from './page.module.css';

let draft: Shared | undefined;
/** The first line we wrote for them, so it can follow a new word without touching theirs. */
let wrote = '';
let priced: {service:string; text:string} | undefined;
const draftKey = 'newance.brief.v1';
const unsure = 'Not sure yet';
const questions = [['brief', 'What is it?'], ['who', 'Who will use it?'], ['now', 'What isn’t working today?']] as const;

/** Three sheets, one for each question. The one you are answering opens wide and the others wait, with your words on them. `first` is a service or a group. */
export default function Brief({ first, canSend }: { first: string; canSend: boolean }) {
  const { line, picture, job, enclosure } = useStudio();
  const [word, rename] = useChoice('own'), called = given(word), Drawing = useDrawings(!!called)?.default;
  const choices = summary(job, usePlan(job));
  const [folder, setFolder] = useState<string[]>([]);
  const [art, setArt] = useState('');
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false), [done, setDone] = useState<'' | 'saved' | 'stuck' | 'linked' | 'copied' | 'nolink'>(''), [chosen, setChosen] = useState(first), [kept, setKept] = useState<string | undefined>(), [shared, setShared] = useState(false), [open, setOpen] = useState(0);
  const service = services.find((s) => s.slug === chosen), group = groups.find((g) => g.id === chosen || g.slugs.includes(chosen));
  const form = group ? `wall-${group.id}` : 'wall-clay', wall = formOf(form), sheet = useRef<HTMLFormElement>(null);
  const [filled,progress]=useState<string[]>([]);
  const [notice, inform] = useState('');
  const [more, setMore] = useState<string[]>([]);
  const snapshot = (): Shared => ({ service: chosen, answers: Object.fromEntries(written().map(t => [t.id, t.value.trim()])) });
  function load(got: Shared) {
    progress(questions.filter(([id])=>got.answers[id]?.trim()).map(([id])=>id));
    setChosen(services.some(s => s.slug === got.service) || groups.some(g => g.id === got.service) ? got.service : '');
    questions.forEach(([id]) => { sheet.current!.querySelector<HTMLTextAreaElement>('#' + id)!.value = got.answers[id] ?? ''; });
    const notes = Object.entries(got.answers).filter(([id]) => /^kept\d*$/.test(id)).map(([, text]) => text);
    setKept(notes[0]); setMore(notes.slice(1)); setFolder([]); setDone(''); setError(false);
  }
  function local(action: 'save' | 'restore' | 'erase') {
    try {
      if (action === 'save') {
        if (empty()) return;
        localStorage.setItem(draftKey, fold(snapshot()));
        inform('Text saved on this device. Saving again replaces this copy.');
      } else if (action === 'erase') {
        localStorage.removeItem(draftKey); inform('Saved copy removed. The open sheets are unchanged.');
      } else {
        const copy = unfold(localStorage.getItem(draftKey) || '');
        if (!copy) return inform('No readable draft on this device.');
        if (written().length && !confirm('Replace the open sheets with your saved text?')) return;
        priced = undefined; remember({enclosure:null}); load(copy); setShared(false); inform('Saved text restored.');
      }
    } catch { inform('Storage unavailable. Save a file instead.'); }
  }
  const initialized = useRef(false);
  useEffect(look, [form]);
  // A brief someone shared is in the end of the link. Open it once, then leave the address clean.
  useEffect(() => {
    setReady(true);
    const open = () => {
      if (!location.hash.startsWith('#brief=')) return;
      const got = unfold(location.hash.slice(7)); history.replaceState(history.state, '', location.pathname + location.search);
      if (!got) { setDone('nolink'); return; }
      load(got); setShared(true); inform('');
    };
    if (!initialized.current) {
      initialized.current = true;
      const {text:notes,pricing} = takeNotes();
      const saved = draft ?? { service: '', answers: {} };
      const answers = { ...saved.answers };
      if (pricing) {
        // Replace only an unchanged pricing note. Keep any words the visitor edited.
        if (priced?.service === pricing && saved.service === pricing) {
          const old = Object.keys(answers).find(id=>id.startsWith('kept') && answers[id]===priced?.text);
          if (old) delete answers[old];
        }
        priced = {service:pricing,text:notes};
      }
      if (notes && !Object.entries(answers).some(([id, text]) => id.startsWith('kept') && text === notes)) {
        let id = 'kept';
        for (let i = 1; id in answers; i++) id = 'kept' + i;
        answers[id] = notes;
      }
      // Once. If they cleared the line, or wrote their own, it stays that way.
      const begin = opening(word), had = answers.brief?.trim() ?? '';
      if (had ? had === wrote : begin !== wrote) answers.brief = begin;
      wrote = begin;
      load({ service: first || saved.service, answers });
      open();
    }
    addEventListener('hashchange', open); return () => removeEventListener('hashchange', open);
  }, []);
  useEffect(() => {
    if (ready && !shared) draft = snapshot();
  }, [ready, shared, chosen, kept, more]);
  const started = useRef(false);
  const written = () => [...sheet.current!.querySelectorAll('textarea')].filter((t) => t.value.trim());
  const answers = () => written().map(t => t.labels![0].textContent + '\n' + t.value.trim());
  const briefText = () => [service?.name ?? group?.name ?? unsure, ...answers()].join('\n\n');
  const empty = () => { if (written().length) return false; setError(true); sheet.current!.querySelector('textarea')!.focus(); return true; };
  const collect = () => {
    if (empty()) return;
    const pages = answers();
    const missing = questions.filter(([id]) => !sheet.current!.querySelector<HTMLTextAreaElement>('#' + id)!.value.trim());
    if (missing.length) pages.push('Still to discuss\n' + missing.map(([, ask]) => ask).join('\n'));
    if (service) pages.push('Scope to review\n' + service.gives.join('\n') + '\nStarting at ' + service.from + ' USD. This isn’t a quote.\n\nQuestions for our call\n' + service.price.join('\n'));
    if(enclosure&&!shared)liftPrint();
    setFolder(pages);
    setArt(!shared && (line || job !== initial) ? presentation(job, line).toDataURL() : '');
    requestAnimationFrame(() => document.getElementById('folder')?.focus());
  };
  async function share() {
    if (empty()) return;
    const link = `${location.origin}/start#brief=${fold(snapshot())}`;
    try { await navigator.clipboard.writeText(link); setDone('linked'); } catch { setDone('stuck'); }
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (empty()) return;
    const text = briefText();
    const file = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('name') === 'keep';
    if (booking && !file) {
      try { await navigator.clipboard.writeText(text); } catch { setDone('stuck'); return; }
      try { sessionStorage.setItem('brief', answers().join('\n\n')); } catch { setDone('copied'); return; }
      track('calendar_opened');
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
      <form ref={sheet} className={css.form} noValidate onSubmit={send} onChange={() => {
        if (!shared) draft = snapshot();
        progress(written().map(t=>t.id).filter(id=>questions.some(([key])=>key===id)));
        inform('');
        if (!started.current) { started.current = true; track('brief_started'); }
        setError(false); setDone(''); setFolder([]); }}>
        <noscript>Turn on JavaScript to save, share or print your brief.</noscript>
        <p className={css.paper}>Newance brief<b>{service?.name ?? group?.name ?? unsure}</b></p>
        <div className={css.top}>
          <h1>Start a project</h1>
          <div className={css.bundle} role="status">
            {questions.map(([id],i)=><i key={id} data-filled={filled.includes(id)} aria-hidden="true">{i+1}</i>)}
            {filled.length} of 3 sheets started
          </div>
          <fieldset data-arrive="after">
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
        {kept !== undefined && [kept, ...more].map((text, i, all) => {
          const id = 'kept' + (i || '');
          return <div key={id} className={css.kept}>
            <label htmlFor={id}>{i ? 'Project note ' + (i + 1) : 'What you’ve written so far'}</label>
            <textarea id={id} className="ruled" rows={1} value={text} onChange={e => i ? setMore(more.map((v,j) => j === i - 1 ? e.target.value : v)) : setKept(e.target.value)} />
            <button type="button" className="btn" onClick={() => {
              const left = all.filter((_, j) => j !== i);
              setKept(left[0]); setMore(left.slice(1)); setFolder([]); setDone('');
            }}>Remove note {i + 1}</button>
          </div>;
        })}
        <details className={css.drafts}>
          <summary>Draft on this device</summary>
          <p>Notes follow you between pages until you reload. Save one text copy here. Anyone using this browser can restore it. Pictures stay in this tab.</p>
          <div className="picks">
            <button type="button" className="btn" onClick={() => local('save')}>Save draft here</button>
            <button type="button" className="btn" onClick={() => local('restore')}>Restore draft</button>
            <button type="button" className="btn" onClick={() => local('erase')}>Delete saved draft</button>
            <button type="button" className="btn" onClick={() => {
              if (written().length && !confirm('Clear the open sheets? A saved copy stays on this device.')) return;
              priced = undefined; remember({enclosure:null,scope:{},topics:[]}); load({ service: '', answers: {} }); setShared(false); inform('Open sheets cleared.');
            }}>Clear open sheets</button>
          </div>
          <p role="status">{notice}</p>
        </details>
        {!shared && (picture || line || enclosure || job !== initial) && <div className={css.extras}>
          <Signature width={78} />
          {enclosure && service && <Link href={'/pricing?service='+service.slug+'#pricing-brief'}>Edit scope</Link>}
          {enclosure && <><Enclosure value={enclosure}/><button className="btn" type="button" onClick={()=>{remember({enclosure:null});setFolder([]);}}>Remove artwork</button></>}
          <p>Artwork stays in this tab. Open the folder to print it. Links and text files only include your words.</p>
          {line && <button type="button" className="btn" onClick={() => { remember({ line: null }); setFolder([]); }}>Remove line</button>}
          {picture && <button type="button" className="btn" onClick={() => remember({ picture: '' })}>Remove picture</button>}
          {job !== initial && ![kept, ...more].some(text => text?.includes(choices)) && <button type="button" className="btn" onClick={() => { if (kept === undefined) setKept(choices); else setMore([...more, choices]); setFolder([]); setDone(''); setError(false); }}>Include studio choices</button>}
        </div>}
        <div className={css.sheets}>
          {called && !shared && <div className={css.cover} data-solid>
            {Drawing ? <Drawing slug="brand-identity" word={called} W={600} H={600} aria-hidden="true" /> : <svg viewBox="0 0 1 1" aria-hidden="true" />}
            <strong>{called}</strong>
            <button type="button" className="btn" onClick={() => {
              const box = sheet.current!.querySelector<HTMLTextAreaElement>('#brief')!;
              if (box.value.trim() === wrote) box.value = '';
              rename(ours); draft = snapshot(); setFolder([]);
              progress(written().map(t => t.id).filter(id => questions.some(([key]) => key === id)));
              box.focus();
            }}>Take the cover off</button>
          </div>}
          {questions.map(([id, ask], i) => (
            // A sheet opens when its question is focused and stays open after, so a button never moves away as you press it.
            <div key={id} className={css.sheet} data-n={i} data-open={open === i || undefined} data-solid onClick={(e) => { if (open !== i && !(e.target as Element).closest('button, a')) e.currentTarget.querySelector('textarea')!.focus(); }}>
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
                  {canSend && <Enquiry brief={() => empty() ? '' : briefText()} />}
                  {!done && <p className="small">{booking ? <>Choosing a time copies your brief and opens our calendar. Paste it into the booking&nbsp;notes.</> : canSend ? 'Review your details before sending.' : 'Nothing is sent from this page.'}</p>}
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
        {called && Drawing && !shared && <Drawing className={css.seal} slug="brand-identity" word={called} W={600} H={600} role="img" aria-label={`A seal made from ${called}`} />}
        {!shared && enclosure && <Enclosure value={enclosure} full/>}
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
