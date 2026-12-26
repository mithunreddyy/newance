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

/** The bar: seven small tiles in their own colours. Phones show the first one alone. */
export const Mark = () => (
  <>
    {[cards, cards.slice(0, 1)].map((hand) => (
      <svg key={hand.length} className={css.mark} viewBox={`0 0 ${hand.length > 1 ? WIDTH : hand[0].w} ${CARD}`} aria-hidden="true">
        {hand.map((c, i) => <g key={i} transform={`translate(${c.x})`}><rect x="3" y="1" width={c.w - 6} height={CARD - 2} rx="26" fill={c.fill} stroke="#18211d" strokeOpacity="0.14" strokeWidth="2" /><path d={c.d} fill={c.ink} transform={`translate(${c.w / 2} 53) scale(0.8) translate(${-c.w / 2} -54)`} /></g>)}
      </svg>
    ))}
  </>
);
