'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { arrow, drag } from '@/components/drag';
import { useNext } from '@/components/useNext';
import { dress, lonely, move, repapered, start, type Strip } from '@/demos/shuffle/logic';
import { Ask, Room } from './Room';
import css from './shuffle.module.css';

type State = {
  list: Strip[]; off: Strip[]; note: string;
  /** The strip that carries the orange handle. */
  last: string;
  asking?: string;
  /** Under a finger, and how far down the page it is. */
  held?: { id: string; y: number };
};
const fresh: State = { list: start, off: [], last: 'work', note: 'Five strips. Whichever comes first is the opening.' };
type Sizes = { first: number; rest: number; gap: number };
const top = (i: number, z: Sizes) => (i ? z.first + (i - 1) * z.rest + i * z.gap : 0);

function go(s: State, id: string, to: number): State {
  const list = move(s.list, id, to), from = s.list.findIndex((x) => x.id === id);
  if (to === from || to < 0 || to >= list.length) return s;
  const names = repapered(s.list, list, id).map((x) => x.kind).join(' and ');
  return { ...s, list, last: id, note: `${list[0] === s.list[0] ? `${list[to].kind} moved ${to < from ? 'up' : 'down'}.` : `${list[0].kind} is first now, so it took the big type.`} ${names ? `${names} changed paper, so no two neighbours match.` : 'No two neighbours match.'}` };
}

/** A page in strips. Move them, rewrite them, take them off: the first always opens and no two neighbours share a paper. */
export default function Shuffle() {
  const page = useRef<HTMLDivElement>(null), next = useNext();
  const [s, set] = useState(fresh);
  const { list, off, held, asking } = s, looks = dress(list), stopped = list.findIndex((x) => x.id === asking);
  // Reading order follows what you see, but only once a dragged strip has landed. Moving it in the page earlier would drop it from the finger.
  const [order, setOrder] = useState(start.map((x) => x.id));
  const ids = list.map((x) => x.id).join();
  useEffect(() => {
    if (held) return;
    const wait = setTimeout(() => setOrder(ids.split(',')), 450);
    return () => clearTimeout(wait);
  }, [ids, held]);
  const drawn = list.toSorted((a, b) => order.indexOf(a.id) - order.indexOf(b.id));

  const write = (id: string, text: string) => set((o) => {
    const to = o.list.map((x) => (x.id === id ? { ...x, text } : x)), i = to.findIndex((x) => x.id === id);
    return { ...o, list: to, note: !text.trim() ? `${to[i].kind} has no words yet.` : `${to[i].kind} says something new. ${i ? 'Nothing else moved.' : 'The words set their own size, so they still fit.'}` };
  });
  const take = (me: Strip, note: string) => { next(`back-${me.id}`); set({ ...s, asking: undefined, list: list.filter((x) => x !== me), off: [...off, me], note }); };
  const back = (me: Strip) => { next(`grip-${me.id}`); setOrder([...list.map((x) => x.id), me.id]); set({ ...s, list: [...list, me], off: off.filter((x) => x !== me), last: me.id, note: `${me.kind} is back, at the end.` }); };

  return (
    <Room name="Shuffle" ground="var(--fern)" ink="var(--ink)" says={asking ? 'Taking this off is allowed. It’s just worth a second look.' : s.note} moving={!!held}
      text="Move a strip, change its words, or take it off. The page keeps its own rules."
      note="A made-up practice, in a small editor of our own. Framer and Webflow aren’t running here, and nothing is saved."
      tools={<>
        {off.map((x) => <button key={x.id} id={`back-${x.id}`} type="button" className="btn" onClick={() => back(x)}>Put {x.kind} back</button>)}
        <button type="button" className="btn" disabled={s === fresh} onClick={() => { setOrder(start.map((x) => x.id)); set(fresh); }}>Start again</button>
      </>}>
      <div className={css.page} ref={page} data-asking={asking ? '' : undefined}>
        {drawn.map((x) => {
          const i = list.indexOf(x), ask = x.id === asking, drop = stopped > 0 && i > stopped ? ' + var(--ask) - var(--rest)' : '';
          const y = held?.id === x.id ? `${held.y}px` : i ? `calc(var(--first) + ${i - 1} * var(--rest) + ${i} * var(--gap)${drop})` : '0px';
          return (
            <div key={x.id} className={css.strip} role="group" aria-label={x.kind} data-paper={looks[i]} data-first={!i || undefined} data-ask={ask || undefined} data-held={held?.id === x.id || undefined} data-last={(x.id === s.last && !asking) || undefined}
              style={{ translate: `0 ${y}`, '--long': Math.max(8, x.text.length) } as CSSProperties}>
              {ask ? (
                <Ask title="This is the only way to reach you">
                  <button type="button" id="keep-strip" onClick={() => { next(`grip-${x.id}`); set({ ...s, asking: undefined, note: `${x.kind} stays. People can still reach you.` }); }}>Keep it</button>
                  <button type="button" onClick={() => take(x, `${x.kind} is off. Nobody can reach you from this page now.`)}>Take it off</button>
                </Ask>
              ) : <>
                <button type="button" id={`grip-${x.id}`} className={css.grip} aria-label={`Move ${x.kind}. Use the up and down arrow keys`}
                  onPointerDown={(e) => {
                    const px = getComputedStyle(page.current!), size = (n: string) => parseFloat(px.getPropertyValue(n)), z = { first: size('--first'), rest: size('--rest'), gap: size('--gap') }, from = top(i, z);
                    drag(e, (_, dy) => set((o) => {
                      const y = from + dy, now = o.list.findIndex((b) => b.id === x.id);
                      let to = now;
                      while (to > 0 && y < (top(to - 1, z) + top(to, z)) / 2) to--;
                      while (to < o.list.length - 1 && y > (top(to, z) + top(to + 1, z)) / 2) to++;
                      return { ...go(o, x.id, to), last: x.id, held: { id: x.id, y } };
                    }), () => set((o) => ({ ...o, held: undefined })));
                  }}
                  onKeyDown={(e) => {
                    const to = arrow(e)?.[1], moved = to && go(s, x.id, i + to);
                    if (!moved || moved === s) return;
                    next(`grip-${x.id}`); setOrder(moved.list.map((b) => b.id)); set(moved);
                  }}>
                  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M11 3v16M6.5 7.5 11 3l4.5 4.5M6.5 14.5 11 19l4.5-4.5" /></svg>
                </button>
                <label className={css.words}>
                  <span className="sr">Words for {x.kind}</span>
                  <span className={css.fit} data-text={`${x.text || 'No words yet'} `}>
                    <textarea rows={1} maxLength={44} autoComplete="off" placeholder="No words yet" value={x.text} onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }} onChange={(e) => write(x.id, e.target.value.replace(/\n/g, ' '))} />
                  </span>
                </label>
                <span className={css.kind} aria-hidden="true">{x.kind}</span>
                <button type="button" className={css.off} aria-label={`Take ${x.kind} off the page`} disabled={list.length === 1}
                  onClick={() => { if (lonely(list, x.id)) { next('keep-strip'); set({ ...s, asking: x.id }); } else take(x, `${x.kind} is off the page, and kept here.`); }}>×</button>
              </>}
            </div>
          );
        })}
      </div>
    </Room>
  );
}
