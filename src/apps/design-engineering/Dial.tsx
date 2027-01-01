'use client';
import { useId, type KeyboardEvent, type PointerEvent } from 'react';
import { allow, angle, high, low, turn, type Feel } from './logic';

const n = (v: number) => +v.toFixed(1);
/** The dial. It turns by finger or by keyboard, in clicks, and stops at the limit. */
export function Dial({ t, feel, words, put }: { t: number; feel: Feel; words: string; put: (v: number) => void }) {
  const id = useId(), a = angle(t), set = (v: number) => put(allow(v, feel));
  const spin = (e: PointerEvent<SVGSVGElement>) => {
    const el = e.currentTarget; el.setPointerCapture(e.pointerId);
    const to = (m: { clientX: number; clientY: number }) => { const r = el.getBoundingClientRect(), x = m.clientX - r.left - r.width / 2, y = m.clientY - r.top - r.height / 2; if (Math.hypot(x, y) > 14) set(turn(Math.atan2(x, -y) * 180 / Math.PI)); };
    to(e); const move = (m: globalThis.PointerEvent) => to(m), up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('lostpointercapture', up); }; el.addEventListener('pointermove', move); el.addEventListener('lostpointercapture', up);
  };
  const nudge = (e: KeyboardEvent) => { const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 4, PageDown: -4 }[e.key]; if (by) { e.preventDefault(); set(t + by * feel.click); } if (e.key === 'Home') { e.preventDefault(); set(low); } if (e.key === 'End') { e.preventDefault(); set(high); } };
  return <svg viewBox="-240 -240 480 480" role="slider" tabIndex={0} aria-label="Temperature" aria-valuemin={low} aria-valuemax={feel.most} aria-valuenow={t} aria-valuetext={`${t} degrees, ${words}`} onPointerDown={spin} onKeyDown={nudge}>
        <defs><linearGradient id={id + 'a'} x1="0" y1="0" x2=".7" y2="1"><stop stopColor="#fdfcf6" /><stop offset="1" stopColor="#c3beb0" /></linearGradient><linearGradient id={id + 'b'} x1="0" y1="0" x2=".7" y2="1"><stop stopColor="#d3cfc2" /><stop offset="1" stopColor="#f6f4ec" /></linearGradient></defs>
        <ellipse cx="10" cy="26" rx="186" ry="186" fill="#18211d" opacity=".13" /><circle r="186" fill={`url(#${id}a)`} /><circle r="158" fill={`url(#${id}b)`} /><circle r="154" fill="#eceae1" />
        {Array.from({ length: (high - low) * 2 + 1 }, (_, k) => { const v = low + k / 2; return <path key={k} d={k % 4 ? 'M0-212V-202' : 'M0-218V-202'} stroke="#18211d" strokeOpacity={v > feel.most ? .08 : v <= t ? 1 : .3} strokeWidth={k % 4 ? 2 : 3.5} transform={`rotate(${n(angle(v))})`} />; })}
        <g transform={`rotate(${n(a)})`}><path d="M0-184V-162" stroke="#ee6038" strokeWidth="11" strokeLinecap="round" /></g>
        <text textAnchor="middle" y="38" fontSize="118" fontWeight="500" letterSpacing="-8" fill="#18211d">{Math.floor(t)}<tspan fontSize="50" dy="-44" dx="6" letterSpacing="0">{t % 1 ? '.5' : ''}°</tspan></text>
      </svg>;
}
