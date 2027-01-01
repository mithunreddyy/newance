import type { Flower } from './logic';
const shape = { dinner: [8, 17, .3, 1], ball: [8, 15, .34, .72], cactus: [4, 11, .13, 1.1], single: [1, 8, .46, 1], pompon: [7, 12, .38, .6] } as const;
const r = (n: number) => +n.toFixed(1);

/** One flower head, drawn petal by petal from its form. */
export function Head({ f, R }: { f: Flower; R: number }) {
  const [rings, n, w, tip] = shape[f.form], out = [];
  for (let k = 0; k < rings; k++) {
    const L = R * (1 - k * (f.form === 'cactus' ? .2 : .108)), W = L * w, c = Math.max(6, Math.round(n - k * .9));
    for (let i = 0; i < c; i++) {
      const d = f.form === 'cactus' ? `M0 0C${r(W)} ${r(-L * .3)} ${r(W * .9)} ${r(-L * .7)} 0 ${r(-L)}C${r(-W * .9)} ${r(-L * .7)} ${r(-W)} ${r(-L * .3)} 0 0Z`
        : `M0 0C${r(W)} ${r(-L * .3)} ${r(W * 1.15)} ${r(-L * .78)} ${r(W * (1 - tip) * .9)} ${r(-L * .97)}Q0 ${r(-L * (tip < 1 ? 1.02 : 1.06))} ${r(-W * (1 - tip) * .9)} ${r(-L * .97)}C${r(-W * 1.15)} ${r(-L * .78)} ${r(-W)} ${r(-L * .3)} 0 0Z`;
      out.push(<path key={k + '-' + i} d={d} transform={`rotate(${r((i / c) * 360 + (k % 2) * (180 / c) + k * 1.5)})`} fill={f.tones[k % 2]} stroke={f.tones[2]} strokeWidth={r(R * .008)} strokeOpacity=".7" />);
    }
  }
  return <g>{out}{f.form === 'single' && <><circle r={R * .26} fill={f.tones[2]} />{Array.from({ length: 16 }, (_, i) => <circle key={i} r={R * .035} cx={r(R * .2 * Math.cos(i * .3927))} cy={r(R * .2 * Math.sin(i * .3927))} fill="#f2c14b" />)}</>}{f.form === 'cactus' && <circle r={R * .14} fill={f.tones[2]} />}</g>;
}
