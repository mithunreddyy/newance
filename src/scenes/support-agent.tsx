'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import { answerQuestion, samplePolicies } from '@/demos/support-agent/logic';
import css from './support-agent.module.css';

const asks = [
  ['Opening hours', 'Is the clinic open on Saturday?'],
  ['Lab reports', 'When will my lab reports be ready?'],
  ['A medicine question', 'Can I give my daughter paracetamol for a fever?'],
] as const;

const handoffs = {
  emergency: ['This may be urgent', 'Call 112 now. Don’t wait for a reply.'],
  medical: ['For the doctor', 'A person will answer this one.'],
  human: ['For the front desk', 'A person will take over here.'],
  unmatched: ['For the front desk', 'No clinic policy covers this.'],
};

export default function SupportAgent() {
  const [turns, setTurns] = useState(asks.map(([, q], id) => ({ id, q: q as string })));
  const [draft, setDraft] = useState('');
  const row = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const rowTop = useRef<number | null>(null);

  function ask(text: string) {
    const q = text.trim();
    if (!q) return;
    rowTop.current = row.current!.getBoundingClientRect().top;
    // A repeated question gets a new id, so it moves to the end and is announced again.
    setTurns((t) => [...t.filter((x) => x.q !== q).slice(-2), { id: t[t.length - 1].id + 1, q }]);
  }

  // A long question makes the page taller above the controls. Keep them where the visitor left them.
  useLayoutEffect(() => {
    if (rowTop.current === null) return;
    scrollBy({ top: row.current!.getBoundingClientRect().top - rowTop.current, behavior: 'instant' });
    // Only moves when the newest answer would be off screen, as with a phone keyboard open.
    row.current!.previousElementSibling!.lastElementChild!.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    rowTop.current = null;
  }, [turns]);

  const shown = turns.map((t) => ({ ...t, r: answerQuestion(t.q) }));
  return (
    <div className={css.scene}>
      <div className={css.log} role="log" aria-label="Questions to Aster Clinic">
        {shown.map(({ id, q, r }) => (
          <div key={id} className={css.pair} data-new={id >= asks.length || undefined} data-odd={r.kind === 'handoff' ? r.reason : undefined}>
            <p className={css.question}>{q}</p>
            {r.kind === 'answer' && <div><p>{r.answer}</p><p className="small">From “{r.policyTitle}”</p></div>}
            {r.kind === 'handoff' && <div><p className="waits">{handoffs[r.reason][0]}</p><p className={css.who}>{handoffs[r.reason][1]}</p></div>}
          </div>
        ))}
      </div>
      <div className={css.below} ref={row}>
        <p className="soft">{shown.filter((t) => t.r.kind === 'answer').length} of {shown.length} answered</p>
        <div>
          <form onSubmit={(e) => { e.preventDefault(); ask(draft); setDraft(''); field.current?.focus({ preventScroll: true }); }}>
            <label htmlFor="clinic-question">Ask your own question</label>
            <div className={css.field}>
              <input id="clinic-question" ref={field} maxLength={160} autoComplete="off" value={draft} onChange={(e) => setDraft(e.target.value)} />
              <button type="submit" className="btn" disabled={!draft.trim()}>Ask</button>
            </div>
          </form>
          <div className={css.asks} role="group" aria-label="Or ask one of these">
            {asks.map(([label, q]) => <button key={label} type="button" className="btn" onClick={() => ask(q)}>{label}</button>)}
          </div>
          <p className={`small soft ${css.note}`}>A sample clinic. It searches {samplePolicies.length} policies, with no AI model behind it.</p>
        </div>
      </div>
    </div>
  );
}
