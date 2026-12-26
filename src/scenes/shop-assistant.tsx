'use client';
import { useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { answer, items, type Reason } from '@/demos/shop-assistant/logic';
import css from './shop-assistant.module.css';

const asks = ['Is the brass lamp back yet?', 'How tall is the stool?', 'Are you open on Sunday?', 'Is the lamp dimmable?'];
const opening = ['Is the brass lamp back yet?', 'My bowl arrived chipped. Can I send it back?'];
const why: Record<Reason, string> = { damage: 'Something went wrong with an order.', person: 'They asked for a person, or for something only you can give.', unknown: 'The list and the rules don’t cover this.' };

/** A shop's messages. Change the stock and the answers change. The one it can't answer is left for you to write. */
export default function ShopAssistant() {
  const [turns, setTurns] = useState(opening.map((q, id) => ({ id, q }))), [stock, setStock] = useState(items.map((i) => i.stock)), [replies, setReplies] = useState<Record<number, string>>({}), [draft, setDraft] = useState('');
  const below = useRef<HTMLDivElement>(null), log = useRef<HTMLDivElement>(null), top = useRef<number | null>(null);
  const list = items.map((i, k) => ({ ...i, stock: stock[k] })), changed = stock.some((n, k) => n !== items[k].stock) || turns.length !== opening.length || turns.some((t, i) => t.q !== opening[i]) || Object.keys(replies).length > 0;

  function ask(q: string) {
    if (!q.trim()) return;
    top.current = below.current!.getBoundingClientRect().top;
    setTurns((t) => [...t.slice(-2), { id: Math.max(...t.map((x) => x.id)) + 1, q: q.trim() }]);
  }
  // The log can change height above the controls. Keep them where they were.
  useLayoutEffect(() => {
    if (top.current === null) return;
    scrollBy({ top: below.current!.getBoundingClientRect().top - top.current, behavior: 'instant' }); top.current = null;
    log.current!.lastElementChild!.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [turns]);

  function reply(e: FormEvent<HTMLFormElement>, id: number) {
    e.preventDefault(); const text = String(new FormData(e.currentTarget).get('reply')).trim();
    if (text) { setReplies({ ...replies, [id]: text }); log.current!.focus({ preventScroll: true }); }
  }

  return (
    <div className={css.scene}>
      <div className={css.list}>
        <h3>Stock list</h3>
        <ol>
          {list.map((i, k) => (
            <li key={i.name} data-none={!i.stock || undefined}>
              <b>{i.name}</b><span className="num">${i.price}</span>
              <div role="group" aria-label={`${i.name} in stock`}>
                <button type="button" aria-label={`One ${i.name.toLowerCase()} fewer`} disabled={!i.stock} onClick={() => setStock(stock.with(k, i.stock - 1))}>−</button>
                <output className="num">{i.stock}</output>
                <button type="button" aria-label={`One ${i.name.toLowerCase()} more`} disabled={i.stock > 98} onClick={() => setStock(stock.with(k, i.stock + 1))}>+</button>
              </div>
            </li>
          ))}
        </ol>
        <p>Change a number. The answers follow&nbsp;it.</p>
        <button type="button" className="btn" disabled={!changed} onClick={() => { setTurns(opening.map((q, id) => ({ id, q }))); setStock(items.map((i) => i.stock)); setReplies({}); setDraft(''); }}>Put it back</button>
      </div>
      <div className={css.talk}>
        <div className={css.log} ref={log} role="log" tabIndex={-1} aria-label="Messages to the shop">
          {turns.map(({ id, q }) => {
            const r = answer(q, list);
            return (
              <div key={id} className={css.pair} data-new={id >= opening.length || undefined}>
                <p className={css.asked}>{q}</p>
                {r.kind === 'answer' && <div className={css.said}><p>{r.text}</p><p className="small">From “{r.from}”</p></div>}
                {r.kind === 'person' && replies[id] && <div className={css.said}><p>{replies[id]}</p><p className="small">Written by you <button type="button" onClick={() => setReplies(Object.fromEntries(Object.entries(replies).filter(([k]) => +k !== id)))}>Take it back</button></p></div>}
                {r.kind === 'person' && !replies[id] && (
                  <form className={css.yours} onSubmit={(e) => reply(e, id)}>
                    <p><b>This one is for you</b></p>
                    <p>{why[r.reason]}{r.reason === 'unknown' && r.about.length > 0 && ` It doesn’t know “${r.about[0]}”.`}</p>
                    <div><input name="reply" aria-label={`Your reply to: ${q}`} maxLength={160} autoComplete="off" required placeholder="Write your reply" /><button className="btn decide">Answer it</button></div>
                  </form>
                )}
                {r.kind === 'empty' && <div className={css.said}><p>There are no words in that one.</p></div>}
              </div>
            );
          })}
        </div>
        <div className={css.below} ref={below}>
          <form onSubmit={(e) => { e.preventDefault(); ask(draft); setDraft(''); }}>
            <label htmlFor="shop-question">Ask the shop something</label>
            <div><input id="shop-question" maxLength={120} autoComplete="off" value={draft} onChange={(e) => setDraft(e.target.value)} /><button className="btn" disabled={!draft.trim()}>Ask</button></div>
          </form>
          <div className="picks" role="group" aria-label="Or ask one of these">{asks.map((q) => <button key={q} type="button" onClick={() => ask(q)}>{q}</button>)}</div>
          <p className="small soft">A made-up shop. It looks words up in the list and four shop rules. No AI model runs here, and nothing is&nbsp;sent.</p>
        </div>
      </div>
    </div>
  );
}
