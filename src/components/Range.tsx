import type { CSSProperties } from 'react';
import css from './Range.module.css';

export function Adjust({ label, value, min, max, step = 1, display, decrease, increase, onValue }: {
  label: string; value: number; min: number; max: number; step?: number;
  display?: string; decrease?: string; increase?: string; onValue: (next: number) => void;
}) {
  const steps = (max - min) / step;
  const position = steps > 0 ? (value - min) / (max - min) : 0;
  const tick = (direction: number) => {
    const next = min + (Math.round((value - min) / step) + direction) * step;
    onValue(Math.max(min, Math.min(max, next)));
  };
  return <div className={'adjust ' + css.fader}>
    <span className={css.label} aria-hidden="true">{label}</span>
    <div className={css.readout}>
      <button type="button" disabled={value <= min} onClick={() => tick(-1)}>
        <span className="sr">{decrease ?? 'Decrease ' + label.toLowerCase()}</span>
      </button>
      <b aria-hidden="true">{display ?? value}</b>
      <button type="button" disabled={value >= max} onClick={() => tick(1)}>
        <span className="sr">{increase ?? 'Increase ' + label.toLowerCase()}</span>
      </button>
    </div>
    <div className={css.rail} style={{ '--position': position } as CSSProperties}>
      <div className={css.paper} aria-hidden="true">
        {steps > 1 && steps <= 16 && Array.from({ length: steps - 1 }, (_, i) =>
          <i key={i} style={{ left: (i + 1) / steps * 100 + '%' }} />)}
      </div>
      <input type="range" min={min} max={max} step={step} value={value} disabled={max <= min}
        aria-label={label} aria-valuetext={display} onChange={e => onValue(e.target.valueAsNumber)} />
      <span className={css.tab} aria-hidden="true" />
    </div>
  </div>;
}
