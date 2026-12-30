'use client';
import css from './call.module.css';
import { groups, services } from '@/data/services';
import { Receiver } from './Receiver';
import { look, walk } from '@/stage/Stage';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { booking } from '@/data/booking';
import { Enquiry } from '../contact/Enquiry';
import { useChoice } from '../studio/table/session';
import { keepNotes } from '../start/notes';

export function CallSheet({ first, children, email, canSend }: { first?: string; children: ReactNode; email?: string; canSend: boolean }) {
  const [service, setService] = useState(first ?? '');
  const group = groups.find(g => g.id === service || g.slugs.includes(service));
  const topic = services.find(s => s.slug === service)?.name ?? group?.name;
  const prompts = ['What should people recognise at a glance?', 'Where does someone hesitate?', 'What needs to work on day one?', 'Which decision needs a person?', 'How do people find you today?', 'What keeps breaking after a release?'];
  const [question, setQuestion] = useChoice('callQuestion');
  const [when, setWhen] = useChoice('callTime');
  const [copyResult, setCopyResult] = useState<{ notes: string; message: string }>();
  const router = useRouter();
  const notes = ['Call request' + (topic ? ' · ' + topic : ' for Newance'), question.trim(), when.trim() && 'Preferred time · ' + when.trim()].filter(Boolean).join('\n');
  async function copy() {
    try {
      await navigator.clipboard.writeText(notes);
      setCopyResult({ notes, message: booking ? 'Copied. Paste your notes on the booking page.' : 'Call sheet copied. Nothing was sent.' });
    } catch {
      setCopyResult({ notes, message: 'Select the text on your call sheet and copy it yourself.' });
    }
  }
  const desk = useRef<HTMLDivElement>(null);
  const lifted = !!(question.trim() || when.trim());
  const form = 'call-' + (group ? groups.indexOf(group) : groups.length) + (lifted ? '-up' : '');
  useEffect(look, [form]);
  useEffect(() => {
    const observer = new ResizeObserver(look);
    observer.observe(desk.current!);
    return () => observer.disconnect();
  }, []);
  return <div ref={desk} className={css.desk} data-form={form} data-first>
    <div className={css.phone}>
      {children}
      <div className={css.instrument} data-spot>
        <Receiver lifted={lifted} />
        <button type="button" data-walk onClick={walk} aria-label="See the telephone from the side" />
      </div>
    </div>
    <div className={css.stack}>
      <section className={css.sheet}>
        <h2>Call sheet</h2>
        {topic && <span className={css.routing} key={topic}>{lifted?'Receiver lifted · ':'Line · '}{topic}</span>}
        <label className={css.subject}>What’s it about?
          <select value={service} onChange={e => setService(e.target.value)}>
            <option value="">Not sure yet</option>
            {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
            {services.map(s => <option key={s.slug} value={s.slug}>{s.name}</option>)}
          </select>
        </label>
        <details>
          <summary>Route my call</summary>
          <div className={css.switches + ' picks'}>
            {groups.map(g => <button key={g.id} type="button" aria-pressed={group === g} onClick={() => setService(group === g ? '' : g.id)}>{g.name}</button>)}
          </div>
          {group && <p role="status">{group.text} {prompts[groups.indexOf(group)]}</p>}
        </details>
        <div className={css.inputs}>
          <label>What’s the one thing you’d like to decide?
            <textarea className="ruled" rows={3} maxLength={900} value={question} onChange={e => setQuestion(e.target.value)} placeholder={group ? prompts[groups.indexOf(group)] : "Can we change the checkout and keep our shop?"} />
          </label>
          <label>Preferred time and time zone (optional)
            <input maxLength={100} value={when} onChange={e => setWhen(e.target.value)} placeholder="Tue, 2 pm UK time" />
          </label>
        </div>
        <div className={css.tear}>
          <p className={css.notes} role="status">{notes}</p>
          <noscript>Turn on JavaScript to prepare a call sheet.</noscript>
          <div className="picks" data-call-actions>
            {canSend ? <Enquiry brief={() => notes} label="Request a call" /> : email && <a className="btn" href={'mailto:' + email + '?subject=Call%20request&body=' + encodeURIComponent(notes)}>Request by email</a>}
            <button className="btn" onClick={copy}>Copy call sheet</button>
            <form id="call-brief" action="/start" onSubmit={event => {
              event.preventDefault();
              if (question.trim() || when.trim() || service) keepNotes(notes);
              router.push(service ? '/start?service=' + service : '/start');
            }}><button className="btn decide">Put this in a brief</button></form>
          </div>
          <p role="status" className="small">{copyResult?.notes === notes && copyResult.message}</p>
        </div>
      </section>
    </div>
  </div>;
}
