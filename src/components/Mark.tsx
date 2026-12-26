'use client';
import type { CSSProperties } from 'react';
import { CARD, LIFT, WIDTH, cards } from './cards';
import css from './Mark.module.css';

/** The name as seven coloured cards. `up` says how far each is pulled, from 0 to 1. Point at one and it comes up. */
export function Wordmark({ className = '', up }: { className?: string; up: number[] }) {
  return (
    <svg className={`${css.cards} ${className}`} viewBox={`0 ${-LIFT} ${WIDTH} ${CARD + LIFT}`} aria-hidden="true">
      {cards.map((c, i) => (
        <g key={i} transform={`translate(${c.x})`}>
          <g className={css.card} style={{ '--up': up[i] } as React.CSSProperties}>
            <path d={`M0 ${CARD + LIFT}V24a24 24 0 0 1 24-24h${c.w - 48}a24 24 0 0 1 24 24V${CARD + LIFT}z`} fill={c.fill} />
            <path d={c.d + c.art} fill={c.ink} />
          </g>
        </g>
      ))}
    </svg>
  );
}

// Like the name in the footer, upside down: the cards run off the top edge.
const HANG = 122;
const Card = ({ c }: { c: (typeof cards)[number] }) => <><rect x="2" y="-40" width={c.w - 4} height={HANG + 38} rx="26" fill={c.fill} stroke="#18211d" strokeOpacity="0.14" strokeWidth="2" /><path d={c.d} fill={c.ink} transform={`translate(${c.w * 0.07} 12) scale(0.86)`} /></>;
const replay = (el: Element) => { const all = el.getAnimations({ subtree: true }).filter((a) => a.timeline === document.timeline); if (all.every((a) => a.playState !== 'running')) all.forEach((a) => { a.currentTime = 0; a.play(); }); };

/** The header. It reads new, then the last four cards slide out from behind the w. Further down the page they slide back. Phones show the first card alone. */
export const Mark = () => (
  <>
    <svg className={css.mark} viewBox={`0 0 ${WIDTH} ${HANG}`} aria-hidden="true" onPointerEnter={(e) => { if (e.pointerType === 'mouse') replay(e.currentTarget); }}>
      {cards.map((c, i) => ({ c, i })).reverse().map(({ c, i }) => (
        <g key={i} transform={`translate(${c.x})`}>
          {i > 2 ? <g className={css.folds} style={{ '--back': `${218 - c.x}px`, '--i': i - 3 } as CSSProperties}><g className={css.joins}><Card c={c} /></g></g> : <Card c={c} />}
        </g>
      ))}
    </svg>
    <svg className={css.mark} viewBox={`0 0 ${cards[0].w} ${HANG}`} aria-hidden="true"><Card c={cards[0]} /></svg>
  </>
);
