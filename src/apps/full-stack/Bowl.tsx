/** The bowl fills with what is in the order. */
export function Bowl({ bag }: { bag: Record<string, number> }) {
  const eggs = Math.min(4, (bag.miso ?? 0) + (bag.double ?? 0) * 2 + (bag.egg ?? 0)), noodles = (bag.miso ?? 0) + (bag.plain ?? 0) + (bag.double ?? 0) > 0;
  return <svg viewBox="0 0 420 230" aria-hidden="true">
    <ellipse cx="214" cy="212" rx="128" ry="11" fill="#18211d" opacity=".18" /><path d="M36 84H384C384 160 318 208 262 208H158C102 208 36 160 36 84Z" fill="#21392f" /><path d="M262 84H384C384 160 318 208 262 208H212C262 186 276 130 262 84Z" fill="#18211d" opacity=".34" /><path d="M58 122Q210 168 362 122" stroke="#ccd5cf" strokeWidth="4" fill="none" opacity=".75" />
    <ellipse cx="210" cy="84" rx="174" ry="38" fill="#fdfcf6" /><ellipse cx="210" cy="87" rx="158" ry="30" fill={noodles ? '#b98a50' : '#e0dbcd'} />
    {noodles && <><g fill="none" stroke="#ecd8a4" strokeWidth="7" strokeLinecap="round">{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${88 + i * 7} ${76 + i * 6}q24-${15 - i} 48 0t48 0 48 0 48 0`} />)}</g>{[[262, 70], [276, 78], [254, 82], [284, 90], [268, 96], [296, 80]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="6.500" ry="4" fill={i % 2 ? '#5d7f49' : '#8fa86a'} />)}</>}
    {Array.from({ length: eggs }, (_, i) => <g key={i} transform={`translate(${[128, 316, 176, 226][i]} ${[72, 92, 64, 98][i]}) rotate(${[-12, 10, 6, -4][i]})`}><ellipse cy="4" rx="30" ry="19" fill="#18211d" opacity=".16" /><ellipse rx="30" ry="19" fill="#fdfcf6" /><ellipse rx="14" ry="10" fill="#d9983a" /><ellipse cx="-4" cy="-3" rx="5" ry="3" fill="#f0c27a" /></g>)}
    {noodles && <path d="M330 4L238 84M352 12L254 88" stroke="#8f7350" strokeWidth="7" strokeLinecap="round" />}
  </svg>;
}
