import type { Kind } from './logic';
/** A bike, drawn from its kind and its colour. */
export function Bike({ kind, colour }: { kind: Kind; colour: string }) {
  const kids = kind === 'kids', town = kind === 'town', cargo = kind === 'cargo', r = kids ? 28 : town ? 39 : 40, y = 104, a = kids ? 62 : 54, b = cargo ? 232 : kids ? 150 : 176, f = cargo ? 28 : r, m = a + (kids ? 36 : 46), h = b - (cargo ? 88 : 20), t = kids ? 50 : 42;
  const wheel = (x: number, R: number) => <g transform={`translate(${x} ${y + r - R})`}><circle r={R} fill="none" stroke="#18211d" strokeWidth="5" /><circle r={R - 5} fill="none" stroke="#a5a497" strokeWidth="1.5" />{[0, 30, 60, 90, 120, 150].map((d) => <path key={d} d={`M${5 - R} 0h${2 * R - 10}`} stroke="#a5a497" transform={`rotate(${d})`} />)}<circle r="4" fill="#18211d" /></g>;
  return <svg viewBox="0 0 280 150" aria-hidden="true">{wheel(a, r)}{wheel(b, f)}
    <g fill="none" stroke={colour} strokeWidth="6.5" strokeLinejoin="round" strokeLinecap="round"><path d={`M${a} ${y}L${m - 10} ${t + 6}L${m} ${y + 2}ZM${m - 10} ${t + 8}L${h} ${town ? t + 34 : t + 4}M${m} ${y + 2}L${h + 2} ${t + 16}`} /><path d={cargo ? `M${h} ${t}L${h + 8} ${y}H${b - 6}V${y + r - f}` : `M${h - 3} ${t - 8}L${h + 6} ${t + 24}Q${h + 10} ${y - 18} ${b} ${y}`} /></g>
    {cargo && <path d={`M${h + 18} ${y - 46}H${b + 8}L${b - 6} ${y - 4}H${h + 18}Z`} fill="#c6a97d" stroke="#18211d" strokeWidth="3" />}
    <g stroke="#18211d" fill="none" strokeWidth="5" strokeLinecap="round"><path d={`M${m - 10} ${t + 6}L${m - 14} ${t - 14}M${m - 28} ${t - 16}h26`} strokeWidth="6" /><path d={kind === 'racer' ? `M${h - 4} ${t - 10}h16q12 2 8 16q-4 8-14 4` : `M${h - 3} ${t - 8}V${t - 24}M${h - 20} ${t - 22}q10-8 22-4`} /><circle cx={m} cy={y + 2} r="10" strokeWidth="3.5" /><path d={`M${m} ${y + 2}l9 15m-5 0h11`} strokeWidth="3.5" /></g></svg>;
}
