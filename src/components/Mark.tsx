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

const Card = ({ c }: { c: (typeof cards)[number] }) => <><rect x="3" y="1" width={c.w - 6} height={CARD - 2} rx="26" fill={c.fill} stroke="#18211d" strokeOpacity="0.14" strokeWidth="2" /><path d={c.d} fill={c.ink} transform={`translate(${c.w / 2} 53) scale(0.8) translate(${-c.w / 2} -54)`} /></>;
const replay = (el: Element) => { const all = el.getAnimations({ subtree: true }); if (all.every((a) => a.playState !== 'running')) all.forEach((a) => { a.currentTime = 0; a.play(); }); };

/** The bar: seven small cards. They read new, then newance, once. Point at them to see it again. Phones show the first card alone. */
export const Mark = () => (
  <>
    <svg className={css.mark} viewBox={`0 0 ${WIDTH} ${CARD}`} aria-hidden="true" onPointerEnter={(e) => { if (e.pointerType === 'mouse') replay(e.currentTarget); }}>
      {cards.map((c, i) => <g key={i} className={i > 2 ? css.joins : undefined} style={{ '--x': `${c.x}px`, '--i': i - 3 } as CSSProperties}><Card c={c} /></g>)}
    </svg>
    <svg className={css.mark} viewBox={`0 0 ${cards[0].w} ${CARD}`} aria-hidden="true"><Card c={cards[0]} /></svg>
  </>
);
