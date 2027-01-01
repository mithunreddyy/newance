import { Otter } from './Otter';
import { inks, lines, type Notice } from './logic';

export const sizes = { Poster: [600, 850], Badge: [700, 700], Board: [1000, 560] } as const;
const T = { fontFamily: 'inherit', fontWeight: 850, fontStretch: '70%' } as const;

/** One notice at its full size. The colours are checked before they get here. */
export function Sheet({ n }: { n: Notice }) {
  const [W, H] = sizes[n.kind], g = inks[n.ground], c = inks[n.type], round = n.kind === 'Badge', board = n.kind === 'Board', warm = '#ee6038';
  const rows = lines(n.title, board ? 13 : 10), most = Math.max(...rows.map((r) => r.length), 4), wide = board ? 560 : round ? 430 : W - 72, size = Math.min(wide / most * 1.95, (board ? 330 : round ? 190 : 400) / Math.max(1, rows.length) * 1.1);
  if (round) return <><circle cx="350" cy="350" r="350" fill={g} /><circle cx="350" cy="350" r="330" fill="none" stroke={c} strokeWidth="7" /><g transform="translate(350 236) scale(1.650)"><Otter c={c} g={g} /></g><g textAnchor="middle" fill={c} style={T}>{rows.map((r, i) => <text key={i} x="350" y={350 + size * .84 * (i + 1)} fontSize={size}>{r}</text>)}<text x="350" y="620" fontSize="34" style={{ ...T, fontWeight: 650, fontStretch: '90%' }}>{n.when}</text></g></>;
  const x = 36, top = board ? 50 : 40;
  return <><rect width={W} height={H} fill={g} />
    {Array.from({ length: board ? 4 : 5 }, (_, i) => <path key={i} d={`M-80 ${(board ? 400 : 560) + i * 48 + (20 - n.degrees) * 2}q40-34 80 0${'t80 0'.repeat(Math.ceil(W / 80) + 1)}`} stroke={c} strokeWidth="17" fill="none" />)}
    <g transform={board ? 'translate(810 300) scale(1.750)' : `translate(${W / 2 + 90} ${556 + (20 - n.degrees) * 2}) scale(1.900)`}><path d="M-64 8C-68-40-42-71 0-71S68-40 64 8Z" fill={g} /><Otter c={c} g={g} /></g>
    <g fill={c} style={T}>{rows.map((r, i) => <text key={i} x={x - 4} y={top + size * .8 + i * size * .84} fontSize={size}>{r}</text>)}</g>
    <rect y={H - (board ? 76 : 96)} width={W} height="100" fill={c} /><g fill={g} style={{ ...T, fontWeight: 750, fontStretch: '85%' }} fontSize={board ? 30 : 27}><text x={x} y={H - (board ? 29 : 55)}>{n.when}</text><text x={board ? 520 : x} y={H - (board ? 29 : 22)}>{n.where}</text></g>
    <g transform={`translate(${W - (board ? 92 : 84)} ${H - (board ? 92 : 112)})`}><circle r="62" fill={warm} stroke={g} strokeWidth="7" /><text textAnchor="middle" y="16" fontSize="48" fill="#18211d" style={T}>{n.degrees}°</text></g></>;
}
