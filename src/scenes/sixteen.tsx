'use client';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { arrow } from '@/components/drag';
import { useNext } from '@/components/useNext';
import { decide, N, sharpest } from '@/demos/sixteen/logic';
import { Ask, Room } from './Room';
import css from './sixteen.module.css';

const K = 8, spots = [0, 0.25, 0.5, 0.75];
const tries = [12, 13, 14].flatMap((size) => spots.flatMap((x) => spots.map((y) => ({ size, x, y }))));
const none = new Array<number>(N * N).fill(0);

/** Draws the letter large at many sizes and positions, and measures how much of each tile it fills. */
function read(letter: string, family: string) {
  const g = Object.assign(document.createElement('canvas'), { width: N * K, height: N * K }).getContext('2d', { willReadFrequently: true });
  if (!g || !letter.trim()) return;
  g.font = `700 100px ${family}`;
  const m = g.measureText(letter), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  if (!w || !h) return;
  const cover = (size: number, x: number, y: number) => {
    const k = (size * K) / Math.max(w, h), out = [...none];
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, N * K, N * K);
    g.setTransform(k, 0, 0, k, (N * K - w * k) / 2 + x * K, (N * K - h * k) / 2 + y * K);
    g.fillText(letter, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
    const { data } = g.getImageData(0, 0, N * K, N * K);
    for (let i = 0; i < N * N * K * K; i++) out[Math.floor(i / (N * K * K)) * N + Math.floor((i % (N * K)) / K)] += data[i * 4 + 3] / 255 / K / K;
    return out;
  };
  return { plain: cover(14, 0.3, 0.2), ...decide(sharpest(tries.map(({ size, x, y }) => ({ size, cover: cover(size, x, y) })))!) };
}

/** The tiles at their true size, 16 pixels across. CSS makes it bigger where you need to look closer. */
function Pixels({ tiles, className }: { tiles: number[]; className: string }) {
  const at = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = at.current!.getContext('2d');
    if (!g) return;
    g.clearRect(0, 0, N, N);
    tiles.forEach((v, i) => { g.fillStyle = `rgb(24 33 29 / ${v})`; g.fillRect(i % N, Math.floor(i / N), 1, 1); });
  }, [tiles]);
  return <canvas ref={at} className={className} width={N} height={N} aria-hidden="true" />;
}

type State = { letter: string; choice?: 'gap' | 'weight'; /** Tiles after you changed some by hand. */ own?: number[]; hand: number };
const fresh: State = { letter: 'e', hand: 0 };

/** Type a letter. It is redrawn for a browser tab, and when its gap and its weight can’t both fit, you say which stays. */
export default function Sixteen() {
  const field = useRef<HTMLDivElement>(null), ink = useRef<number>(undefined), mouse = useRef(false), next = useNext();
  const [family, setFamily] = useState(''), [s, set] = useState(fresh), [at, setAt] = useState(119), [looking, setLooking] = useState(false);
  const plan = useMemo(() => (family ? read(s.letter, family) : undefined), [family, s.letter]);
  const ask = !!plan?.ask && !s.choice, grid = s.own ?? (plan ? (s.choice ? plan[s.choice] : plan.grid) : none);

  useEffect(() => {
    let here = true;
    const name = getComputedStyle(field.current!).fontFamily, ready = () => { if (here) setFamily(name); };
    document.fonts.load(`700 20px ${name}`).then(ready, ready);
    return () => { here = false; };
  }, []);

  const go = (to: State) => { set(to); setLooking(false); };
  const flip = (i: number, to = grid[i] ? 0 : 1) => {
    if (!plan || ask) return;
    setAt(i); setLooking(false);
    set((o) => { const own = o.own ?? grid; return own[i] === to ? o : { ...o, own: own.with(i, to), hand: o.hand + 1 }; });
  };
  const under = (e: MouseEvent) => {
    const r = field.current!.getBoundingClientRect(), pad = parseFloat(getComputedStyle(field.current!).paddingLeft);
    const x = Math.floor(((e.clientX - r.left - pad) / (r.width - 2 * pad)) * N), y = Math.floor(((e.clientY - r.top - pad) / (r.height - 2 * pad)) * N);
    return x < 0 || y < 0 || x >= N || y >= N ? undefined : y * N + x;
  };
  function key(e: KeyboardEvent) {
    const to = arrow(e);
    if (to) {
      const x = at % N + to[0], y = Math.floor(at / N) + to[1];
      if (x >= 0 && y >= 0 && x < N && y < N) setAt(y * N + x);
      setLooking(true);
    } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(at); }
  }
  const choose = (choice: State['choice']) => { next('icon'); go({ ...s, choice }); };

  const says = !s.letter.trim() ? 'Type a letter, a number or a sign.'
    : !plan ? 'One letter, on 256 tiles.'
    : looking ? `Row ${Math.floor(at / N) + 1}, column ${at % N + 1}, ${grid[at] ? 'full' : 'empty'}.`
    : ask ? `${tries.length} ways to place it, and the gap or the stroke has to give. Which one is up to you.`
    : s.hand ? `You changed ${s.hand} ${s.hand === 1 ? 'tile' : 'tiles'} by hand. The browser tab follows.`
    : s.choice ? `You kept the ${s.choice}. ${grid.filter(Boolean).length} tiles, every one full.`
    : `${tries.length} ways to place it, and this one is the sharpest. Every tile is full or empty.`;

  return (
    <Room name="Sixteen" ground="#1d2925" ink="var(--fern)" dark says={says}
      text="Type a letter. It’s redrawn for a browser tab, where every tile counts."
      note="Drawn in your browser from the typeface on this site. Plain rules, no AI model, and nothing is sent."
      tools={<>
        {s.choice && <button type="button" className="btn" onClick={() => { next('keep-gap'); go({ letter: s.letter, hand: 0 }); }}>Choose again</button>}
        <button type="button" className="btn" disabled={s === fresh} onClick={() => go(fresh)}>Put it back</button>
      </>}>
      <div className={css.six}>
        <div className={css.field} id="icon" ref={field} tabIndex={0} role="application" aria-label="The icon, 16 tiles by 16. Arrow keys move, Space changes a tile"
          data-ask={ask || undefined} data-hand={s.own ? '' : undefined} onKeyDown={key}
          onPointerDown={(e) => {
            mouse.current = e.pointerType === 'mouse';
            const i = under(e);
            // A mouse paints. A finger scrolls the page, and a tap changes one tile.
            if (!mouse.current || e.button || i === undefined) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            ink.current = grid[i] ? 0 : 1;
            flip(i, ink.current);
          }}
          onPointerMove={(e) => { const i = ink.current === undefined ? undefined : under(e); if (i !== undefined) flip(i, ink.current); }}
          onLostPointerCapture={() => { ink.current = undefined; }}
          onClick={(e) => { const i = under(e); if (!mouse.current && i !== undefined) flip(i); }}>
          {grid.map((on, i) => <i key={i} data-on={on || undefined} data-at={i === at || undefined} style={{ transitionDelay: s.own ? undefined : `${Math.round(Math.hypot(i % N - 7.5, Math.floor(i / N) - 7.5)) * 9}ms` }} />)}
        </div>
        <div className={css.side}>
          <div className={css.type}>
            <label htmlFor="letter">Your letter</label>
            <input id="letter" value={s.letter} autoComplete="off" autoCapitalize="off" spellCheck={false} onFocus={(e) => e.target.select()}
              onChange={(e) => go({ letter: [...new Intl.Segmenter().segment(e.target.value)].pop()?.segment ?? '', hand: 0 })} />
            <div role="group" aria-label="Or try one of these">{['a', 'g', '&'].map((l) => <button key={l} type="button" onClick={() => go({ letter: l, hand: 0 })}>{l}</button>)}</div>
          </div>
          <div className={css.proof}>
            {([['Drawn for 16 pixels', grid], ['Only made smaller', plan?.plain ?? none]] as const).map(([name, tiles]) => (
              <figure key={name}><div className={css.tab}><Pixels tiles={tiles} className={css.true} />Your site</div><Pixels tiles={tiles} className={css.close} /><figcaption>{name}</figcaption></figure>
            ))}
          </div>
          {ask && <Ask title={`At this size, “${s.letter}” can’t keep both`}>
            <button type="button" id="keep-gap" onClick={() => choose('gap')}><Pixels tiles={plan.gap} className={css.pick} />Keep the gap</button>
            <button type="button" onClick={() => choose('weight')}><Pixels tiles={plan.weight} className={css.pick} />Keep the weight</button>
          </Ask>}
        </div>
      </div>
    </Room>
  );
}
