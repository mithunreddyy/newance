'use client';
import { useEffect, useRef, type CSSProperties } from 'react';
import { EYE, FULL, RAISE, letters, set } from './letters';
import css from './Mark.module.css';

const nuance = set('nuance.').at, fresh = set('new.').at, full = FULL.at;
type Glyph = [kind: 'n' | 'u' | 'e' | 'w' | 'a' | 'c' | '.', move: string, from: number, mid: number, to: number];
// Where each letter is in nuance, in new and in newance.
const glyphs: Glyph[] = [
  ['n', '', full[0], full[0], full[0]], ['u', css.leaves, nuance[1], nuance[1], nuance[1]], ['e', css.arrives, full[1], fresh[1], full[1]], ['w', css.arrives, full[2], fresh[2], full[2]],
  ...(['a', 'n', 'c', 'e'] as const).map((l, i): Glyph => [l, css.returns, nuance[i + 2], full[i + 3], full[i + 3]]),
  ['.', css.moves, nuance[6], fresh[3], full[7]],
];
const replay = (el: Element) => el.getAnimations({ subtree: true }).forEach((a) => { if (a.playState !== 'running') { a.currentTime = 0; a.play(); } });

/** The name. It reads nuance, then new, then newance, once, when you first see it. Point at it to see it again. */
export function Wordmark({ className = '', onView = false }: { className?: string; onView?: boolean }) {
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (!onView) return;
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) { e.target.setAttribute('data-play', ''); watch.disconnect(); } });
    watch.observe(svg.current!);
    return () => watch.disconnect();
  }, [onView]);
  return (
    <svg ref={svg} className={`${css.word} ${className}`} data-play={onView ? undefined : ''} viewBox={`0 4 ${FULL.width} 92`} aria-hidden="true" onPointerEnter={(e) => { if (e.pointerType === 'mouse') replay(e.currentTarget); }}>
      {glyphs.map(([l, move, from, mid, to], i) => (
        <g key={i} className={`${css.glyph} ${move}`} style={{ '--from': from, '--mid': mid, '--to': to } as CSSProperties}>
          {l === '.' ? <circle cx="11.5" cy="82.6" r="11.5" /> : l === 'u' ? <path d={letters.n} transform="rotate(180 50 53.2)" /> : i === 2 ? <g transform={`translate(0 ${-RAISE})`}><path d={letters.e} /><path d={EYE} className={css.eye} /></g> : <path fillRule="evenodd" d={l === 'e' ? letters.e + EYE : letters[l]} />}
        </g>
      ))}
    </svg>
  );
}

/** For a phone’s bar: the letter that is different. */
export const Tile = () => (
  <svg className={css.tile} viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="28" /><g transform="translate(10 6.7) scale(.8)"><path d={letters.e} /><path d={EYE} className={css.eye} /></g></svg>
);
