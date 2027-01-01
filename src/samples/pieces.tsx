import { useEffect, useRef, useState, type ReactNode } from 'react';
import { calm, frames } from '@/scenes/canvas';
import data from './glyphs.json';
import { chance, fit, flat, gears, grains, inside, keys, letters, line, lines, path, route, tallest, train, tumble, worth, type Ball, type Board, type Font, type Letter, type Point } from './type';

export const font = data as unknown as Font;
const flame = '#ee6038', dark = '#18211d';
/** Ground, main ink, then three more inks. Each reads on the ground. */
export const papers = {
  Clay: ['#dcd2c5', '#18211d', '#21392f', '#fdfcf6', '#7f978a'], Mist: ['#ccd5cf', '#18211d', '#21392f', '#fdfcf6', '#a58e6e'],
  Pine: ['#21392f', '#f3f1ea', '#a9bcb0', '#cdb89c', '#587a69'], Night: ['#18211d', '#fdfcf6', '#a9bcb0', '#d9cdbd', '#4b6358'],
} as const;
export type Paper = keyof typeof papers;
export type Art = { set: Letter[]; W: number; H: number; ink: readonly string[]; v: number; k: number };
type Piece = {
  name: string; text: string; paper: Paper; Draw: (a: Art) => ReactNode;
  slide: { label: string; min: number; max: number; at: number; show?: (v: number) => string };
  /** Plays the slider from its first number to its second when the word changes. */
  run?: [number, number];
  picks?: string[]; upper?: boolean;
  say: (set: Letter[], v: number, k: number) => string;
};
const list = (set: Letter[]) => set.filter((l) => l.loops.length);
const upper = (set: Letter[]) => letters(set.map((l) => l.ch).join('').toUpperCase(), font);
const grow = (i: number) => ({ 'data-grow': '', style: { animationDelay: `${Math.min(i, 12) * 45}ms` } });
const lost = (set: Letter[]) => set.find((l) => !l.known)?.ch;

/** Brand identity. Each letter is stamped round a ring of its own, and the first one sits in the middle. */
function Seal({ set, W, H, ink, v }: Art) {
  const all = list(set), R = Math.min(W * 0.47, H * 0.46), core = R * Math.max(0.16, 0.5 - all.length * 0.04), band = Math.min(R * 0.3, (R - core) / all.length), wide = W > 800 && W > H;
  const seal = all.map((l, i) => {
    const r = core + band * (all.length - i - 0.5), h = band * 0.8, w = (l.box[2] - l.box[0]) * h / (l.box[3] - l.box[1] || 1), count = Math.max(3, Math.floor(2 * Math.PI * (r - h * 0.28) / (Math.min(w, h * 2.2) + band * 0.16)));
    const d = fit(l, h * 2.2, h, 0, -r);
    return <g key={i + l.ch} {...grow(i)}>{Array.from({ length: count }, (_, j) => <path key={j} d={d} fill={ink[[1, 2, 4][i % 3]]} transform={`rotate(${(j / count * 360 + (i % 2 ? -1 : 1) * v).toFixed(2)})`} />)}</g>;
  });
  const middle = <path d={fit(all[0], core * 1.05, core * 1.05, 0, 0)} fill={flame} />;
  return <>
    <g transform={`translate(${W * (wide ? 0.44 : 0.5)} ${H * (wide ? 0.5 : 0.48)})`}>{seal}<g key={all[0].ch} {...grow(0)}>{middle}</g></g>
    {[0.2, 0.08].map((s, i) => <g key={s} transform={wide ? `translate(${W * (0.84 + i * 0.09)} ${H * 0.76 + R * (0.2 - s)}) scale(${s})` : `translate(${W * (0.86 - i * 0.16)} ${H * 0.93 + R * (0.12 - s)}) scale(${s * 0.7})`}>{seal}{middle}</g>)}
  </>;
}

/** Pitch deck. The word as a chart. Each letter is as tall as its place in the alphabet. */
function Chart({ set, W, H, ink, v, k }: Art) {
  const all = list(upper(set)), best = tallest(all), order = all.map((_, i) => i);
  if (k) order.sort((a, b) => worth(all[b].ch) - worth(all[a].ch) || a - b);
  const col = Math.min(W * 0.88 / all.length, H * 0.34), left = (W - col * all.length) / 2, foot = H * 0.9, room = H * 0.72, most = Math.max(1, worth(all[best].ch));
  return <>
    {[0.25, 0.5, 0.75, 1].map((t) => <path key={t} d={`M${left} ${foot - room * t}H${left + col * all.length}`} stroke={ink[1]} strokeOpacity=".18" strokeWidth="1.5" />)}
    {all.map((l, i) => {
      const h = room * Math.max(0.07, worth(l.ch) / most), x = left + col * (order.indexOf(i) + 0.5), hot = i === best, size = Math.min(26, col * 0.32);
      return <g key={i} style={{ transform: `translate(${x}px, 0)`, transition: 'transform 700ms cubic-bezier(.22,1,.36,1)' }} opacity={hot ? 1 : 1 - v * 0.0085}>
        <g key={l.ch} {...grow(i)}><path d={fit(l, col * 0.84, h, 0, foot - h / 2, true)} fill={hot ? flame : ink[1]} /></g>
        {[...(worth(l.ch) ? String(worth(l.ch)) : '–')].map((c, j, a) => <path key={j} d={path(font[c][1], size / 660, size / 660, (j - a.length / 2) * size * 0.82, foot - h - size * 0.7)} fill={ink[1]} />)}
      </g>;
    })}
    <path d={`M${left} ${foot + 3}H${left + col * all.length}`} stroke={ink[1]} strokeWidth="5" />
  </>;
}

/** Design system. One rule sets every tile. One tile can be let off it. */
function Tiles({ set, W, H, ink, v, k }: Art) {
  const all = list(set), cols = W > 800 ? 10 : 6, gap = 10, size = (W * 0.94 - gap * (cols - 1)) / cols, rows = Math.max(2, Math.floor((H * 0.97 + gap) / (size + gap))), left = W * 0.03, top = (H - rows * (size + gap) + gap) / 2, odd = Math.floor(rows / 2) * cols + Math.floor(cols * 0.62);
  const looks = [[ink[1], ink[0]], [ink[2], ink[0]], [ink[3], dark], [ink[4], dark], [ink[0], ink[1]]];
  return Array.from({ length: cols * rows }, (_, i) => {
    const x = i % cols, y = Math.floor(i / cols), at = (x + y * 3) % all.length, hot = i === odd, r = size * (hot && k ? (v < 25 ? 50 : 0) : v) / 100, [back, front] = hot ? [flame, dark] : looks[(at + y) % looks.length];
    return <g key={i + all[at].ch} {...grow(x + y)}><rect x={left + x * (size + gap) + 1} y={top + y * (size + gap) + 1} width={size - 2} height={size - 2} rx={r} fill={back} stroke={ink[1]} strokeWidth={back === ink[0] ? 2 : 0} transform={hot && k ? `rotate(9 ${left + x * (size + gap) + size / 2} ${top + y * (size + gap) + size / 2})` : undefined} />
      <path d={fit(all[at], size * 0.56, size * 0.56, left + x * (size + gap) + size / 2, top + y * (size + gap) + size / 2)} fill={front} /></g>;
  });
}

/** Animation. A letter drops in, and every place it passed through stays on the sheet. */
function Trail({ set, W, H, ink, v, k }: Art) {
  const word = line(set, W * 0.8, H * 0.34, W * 0.53, H * 0.74), count = 15, odd = Math.floor((set.length - 1) / 2);
  const place = (t: number, i: number) => {
    const wait = set.length > 1 ? i / (set.length - 1) * 0.3 : 0, u = Math.min(1, Math.max(0, (t - wait) / 0.7)), left = 1 - u;
    return { x: -left * W * 0.1, y: -(k ? left * left * H * 0.56 : left ** 1.25 * Math.abs(Math.cos(u * 9.6)) * H * 0.56), turn: left * (k ? -50 : -26) };
  };
  return set.map((l, i) => {
    if (!l.loops.length) return null;
    const x = word.at[i], d = path(l.loops, word.s, word.s, 0, 0), cx = l.w * word.s / 2, cy = -270 * word.s, put = (t: number) => { const p = place(t, i); return `translate(${(x + p.x).toFixed(1)} ${(word.y + p.y).toFixed(1)}) rotate(${p.turn.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})`; };
    return <g key={i}>
      {Array.from({ length: count }, (_, n) => <path key={n} d={d} fill="none" stroke={ink[n % 3 === 1 ? 3 : 2]} strokeWidth="1.5" strokeOpacity={0.25 + 0.6 * n / count} transform={put(v / 100 * n / count)} />)}
      <path d={d} fill={i === odd ? flame : ink[1]} transform={put(v / 100)} />
    </g>;
  });
}

/** Website. The word is a street. The later it gets, the more windows are lit. One door is open. */
function Street({ set, W, H, ink, v }: Art) {
  const up = upper(set), word = line(up, W * 0.84, H * 0.7, W * 0.48, H * 0.55), s = word.s, sy = Math.max(s, Math.min(s * (H > W ? 4 : 2.5), H * 0.72 / 680)), y = H * 0.9, deep = Math.min(26, 90 * s), all = list(up), home = Math.floor(all.length / 2);
  const pane = 46, lit = 0.12 + 0.75 * (v - 18) / 6;
  let seen = -1;
  return <>
    <path d={`M0 ${y}H${W}V${H}H0Z`} fill={ink[4]} fillOpacity=".55" />
    {up.map((l, i) => {
      if (!l.loops.length) return null;
      seen++;
      const x = word.at[i], shape = flat(l.loops), panes: Point[] = [], out = { lit: '', off: '' };
      for (let b = 64; b < l.box[3] - 20; b += 92 * s / sy) for (let a = l.box[0] + 30; a < l.box[2] - 20; a += 76) if ([[-4, -6], [pane + 4, -6], [-4, 66 * s / sy], [pane + 4, 66 * s / sy]].every(([p, q]) => inside(shape, a + p, b + q))) panes.push([a, b]);
      let door: Point | undefined;
      if (seen === home) for (let a = l.box[0] + 20; a < l.box[2] && !door; a += 12) if ([[0, 4], [84, 4], [0, 120 * s / sy], [84, 120 * s / sy]].every(([p, q]) => inside(shape, a + p, q))) door = [a, 0];
      panes.forEach(([a, b], j) => { if (door && b * sy < 170 * s && a > door[0] - 60 && a < door[0] + 100) return; out[chance(i * 97 + l.ch.charCodeAt(0), j) < lit ? 'lit' : 'off'] += `M${(x + a * s).toFixed(1)} ${(y - b * sy).toFixed(1)}h${(pane * s).toFixed(1)}v${(-62 * s).toFixed(1)}h${(-pane * s).toFixed(1)}Z`; });
      return <g key={i + l.ch} {...grow(i)}>
        {Array.from({ length: 9 }, (_, n) => <path key={n} d={path(l.loops, s, sy, x + deep * (9 - n) / 9, y - deep * 0.55 * (9 - n) / 9)} fill={ink[4]} stroke={ink[4]} />)}
        <path d={path(l.loops, s, sy, x, y)} fill={ink[1]} />
        <path d={out.off} fill={ink[0]} fillOpacity=".28" /><path d={out.lit} fill="#e0a13d" stroke={dark} strokeOpacity=".35" />
        {door && <path d={`M${x + door[0] * s} ${y}v${-112 * s}h${84 * s}v${112 * s}Z`} fill={flame} />}
        {door && <path d={`M${x + door[0] * s} ${y}h${84 * s}l${70 * s} ${H - y}h${-170 * s}Z`} fill={flame} fillOpacity=".45" />}
      </g>;
    })}
  </>;
}

/** Framer and Webflow. The same few parts, snapped to a grid, make every letter. */
function Blocks({ set, W, H, ink, v, k }: Art) {
  const word = lines(set, W * 0.93, H * 0.86, W / 2, H / 2), cell = 620 / v, c = cell * word.s, all = list(set), hot = Math.floor(all.length / 2);
  let seen = -1;
  return set.map((l, i) => {
    if (!l.loops.length) return null;
    seen++;
    const shape = flat(l.loops), a0 = l.box[0], b0 = Math.floor(l.box[1] / cell), cols = Math.max(1, Math.round((l.box[2] - a0) / cell)), step = (l.box[2] - a0) / cols, rows = Math.ceil(l.box[3] / cell - 0.35) - b0;
    const on = (x: number, y: number) => { if (x < 0 || y < 0 || x >= cols || y >= rows) return false; let hit = 0; for (const p of [0.15, 0.38, 0.62, 0.85]) for (const q of [0.15, 0.38, 0.62, 0.85]) hit += +inside(shape, a0 + (x + p) * step, (b0 + y + q) * cell); return hit >= 8; };
    const grid = Array.from({ length: rows }, (_, y) => Array.from({ length: cols }, (_, x) => on(x, y))), at = (x: number, y: number) => !!grid[y]?.[x], w = step * word.s, parts: ReactNode[] = [];
    const first = grid.flatMap((r, y) => r.flatMap((o, x) => (o ? [[x, y]] : []))), odd = seen === hot ? first[Math.floor(first.length * 0.6)] : undefined;
    for (const [x, y] of first) {
      const px = word.at[i] + a0 * word.s + x * w, py = word.base[i] - (b0 + y + 1) * c, r = (p: number, q: number) => (k === 0 && !at(x + p, y) && !at(x, y + q) ? 1 : 0), fill = odd && odd[0] === x && odd[1] === y ? flame : ink[[1, 1, 2, 1, 4, 1, 1][Math.floor(chance(i * 31 + x, y) * 7)]], g = Math.min(1.5, c * 0.04);
      const [tl, tr, br, bl] = [r(-1, 1), r(1, 1), r(1, -1), r(-1, -1)], ww = w - g * 2, cc = c - g * 2;
      parts.push(k === 2 ? <ellipse key={`${x} ${y}`} cx={px + w / 2} cy={py + c / 2} rx={w * 0.46} ry={c * 0.46} fill={fill} /> :
        <path key={`${x} ${y}`} fill={fill} transform={`translate(${(px + g).toFixed(1)} ${(py + g).toFixed(1)})`} d={k === 1 ? `M0 0H${ww}V${cc}H0Z${(x + y) % 2 ? '' : `M${ww * 0.3} ${cc * 0.3}V${cc * 0.7}H${ww * 0.7}V${cc * 0.3}Z`}` :
          round(ww, cc, tl, tr, br, bl)} />);
    }
    return <g key={i + l.ch} {...grow(i)}>{parts}</g>;
  });
}
/** A tile with a quarter circle at each corner that needs one. Two on a side share it. */
function round(w: number, h: number, tl: number, tr: number, br: number, bl: number) {
  const x = tl + tr > 1 || br + bl > 1 ? w / 2 : w, y = tl + bl > 1 || tr + br > 1 ? h / 2 : h;
  return `M${tl * x} 0H${w - tr * x}${tr ? `A${x} ${y} 0 0 1 ${w} ${y}` : ''}V${h - br * y}${br ? `A${x} ${y} 0 0 1 ${w - x} ${h}` : ''}H${bl * x}${bl ? `A${x} ${y} 0 0 1 0 ${h - y}` : ''}V${tl * y}${tl ? `A${x} ${y} 0 0 1 ${x} 0` : ''}Z`;
}

export const boards: Board[] = ['QWERTY', 'AZERTY', 'A to Z'];
/** Web app. The shape a word makes under one finger. */
function Keys({ set, W, H, ink, v, k }: Art) {
  const u = Math.min(W * 0.97 / 10.45, H * 0.94 / 4), tall = Math.min(H * 0.94 / 4, u * 1.45), left = (W - u * 10.45) / 2, top = (H - tall * 4) / 2, { stops } = route(set.map((l) => l.ch).join(''), boards[k]), at = (s: { x: number; y: number }): Point => [left + (s.x + 0.5) * u, top + (s.y + 0.5) * tall];
  const used = new Set(stops.map((s) => s.ch));
  let d = stops.length ? `M${at(stops[0])}` : '';
  stops.slice(1).forEach((s, i) => { const [ax, ay] = at(stops[i]), [bx, by] = at(s), bend = i % 2 ? 0.16 : -0.16; d += `Q${(ax + bx) / 2 - (by - ay) * bend} ${(ay + by) / 2 + (bx - ax) * bend} ${bx} ${by}`; });
  return <>
    {keys(boards[k]).map((key) => { const [x, y] = at(key), on = used.has(key.ch); return <rect key={key.ch} x={x - u * 0.44} y={y - tall * 0.5 + u * 0.06} width={u * 0.88} height={tall - u * 0.12} rx={u * 0.2} fill={on ? ink[1] : 'none'} stroke={ink[1]} strokeOpacity={on ? 1 : 0.35} strokeWidth="2" />; })}
    <path d={d} pathLength="100" strokeDasharray={`${v} 101`} fill="none" stroke={flame} strokeWidth={u * 0.11} strokeLinecap="round" strokeLinejoin="round" />
    {stops.length > 0 && <circle cx={at(stops[0])[0]} cy={at(stops[0])[1]} r={u * 0.3} fill={flame} />}
    {keys(boards[k]).map((key) => { const [x, y] = at(key), on = used.has(key.ch); return <path key={key.ch} d={fit(letters(key.ch, font)[0], u * 0.36, u * 0.36, x, y)} fill={on ? (key.ch === stops[0].ch ? dark : ink[0]) : ink[1]} fillOpacity={on ? 1 : 0.55} />; })}
  </>;
}

/** Mobile app. The letters are loose in a phone. Tip it and they roll. */
function Pocket({ set, W, H, ink, v }: Art) {
  const all = list(set), h = Math.min(H * 0.84, W * 1.02), w = h * 0.52, inner = w - 24, tall = h - 24, word = all.map((l) => l.ch).join(''), balls = useRef<Ball[]>([]), [, paint] = useState(0), tilt = useRef(v), loop = useRef<ReturnType<typeof frames>>(undefined);
  tilt.current = v;
  const base = Math.min(inner * 0.3, Math.sqrt(inner * tall * 0.5 / Math.PI / Math.max(1, all.length))), size = (l: Letter, i: number) => base * (0.78 + Math.min(0.3, l.w / 3000) + (i % 3) * 0.05);
  const now = all.map((l, i) => balls.current[i] ?? { x: inner * (0.3 + 0.4 * (i % 2)) + i % 3 * 6, y: tall - base - Math.floor(i / 2) * base * 1.7, r: size(l, i), vx: 0, vy: 0, turn: 0 });
  useEffect(() => {
    const was = balls.current.length;
    balls.current = all.map((l, i) => { const b = i < was ? balls.current[i] : undefined, r = size(l, i); return b ? { ...b, r } : { x: inner * (0.25 + 0.5 * chance(i, l.ch.charCodeAt(0))), y: r + (calm() ? 0 : -i * 2), r, vx: 0, vy: 0, turn: (chance(i, 4) - 0.5) * 0.8 }; });
    let still = 0;
    const move = () => { const fast = tumble(balls.current, inner, tall, tilt.current * Math.PI / 180); still = fast < 0.35 ? still + 1 : 0; return still < 24; };
    if (calm()) { for (let i = 0; i < 900 && move(); i++); paint((n) => n + 1); return; }
    let count = 0;
    loop.current = frames(() => { const go = move() && ++count < 900; paint((n) => n + 1); return go; });
    loop.current.wake();
    return () => loop.current?.stop();
  }, [word, v, inner]); // eslint-disable-line react-hooks/exhaustive-deps
  return <g transform={`translate(${W / 2} ${H / 2}) rotate(${-v}) translate(${-w / 2} ${-h / 2})`}>
    <rect width={w} height={h} rx={w * 0.15} fill={ink[1]} /><rect x="12" y="12" width={inner} height={tall} rx={w * 0.12} fill={ink[0]} />
    {now.map((b, i) => { const hot = i === Math.floor(all.length / 2), [back, front] = hot ? [flame, dark] : [[ink[2], ink[0]], [ink[3], dark], [ink[4], dark]][i % 3]; return <g key={i} transform={`translate(${(12 + b.x).toFixed(1)} ${(12 + b.y).toFixed(1)}) rotate(${(b.turn * 57.3).toFixed(1)})`}><circle r={b.r - 1} fill={back} /><path d={fit(all[i], b.r * 1.05, b.r * 1.05, 0, 0)} fill={front} /></g>; })}
    <rect x={w * 0.37} y="21" width={w * 0.26} height={w * 0.055} rx={w * 0.028} fill={ink[1]} />
  </g>;
}

/** Design engineering. The drawing on one side of the line, the finished thing on the other. */
function Plan({ set, W, H, ink, v }: Art) {
  const word = lines(set, W * 0.92, H * 0.84, W / 2, H * 0.5), { s } = word, x = word.left - 20 + (word.right - word.left + 40) * v / 100, unit = W / 30;
  const arms: string[] = [], ends: string[] = [], grips: string[] = [];
  set.forEach((l, i) => l.loops.forEach((p) => {
    const px = (a: number) => (word.at[i] + a * s).toFixed(1), py = (b: number) => (word.base[i] - b * s).toFixed(1);
    for (let k = 2; k < p.length; k += 4) {
      const [ax, ay, cx, cy, bx, by] = [p[k - 2], p[k - 1], p[k], p[k + 1], p[k + 2], p[k + 3]];
      ends.push(`M${px(bx)} ${py(by)}m-4 -4h8v8h-8Z`);
      if (Math.abs((bx - ax) * (cy - ay) - (by - ay) * (cx - ax)) < 400) continue;
      arms.push(`M${px(ax)} ${py(ay)}L${px(cx)} ${py(cy)}L${px(bx)} ${py(by)}`); grips.push(`M${px(cx)} ${py(cy)}m-3.5 0a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0Z`);
    }
  }));
  const shape = set.map((l, i) => path(l.loops, s, s, word.at[i], word.base[i])).join('');
  return <>
    <defs><clipPath id="built"><path d={`M0 0H${x}V${H}H0Z`} /></clipPath><clipPath id="drawn"><path d={`M${x} 0H${W}V${H}H${x}Z`} /></clipPath></defs>
    <path clipPath="url(#drawn)" d={Array.from({ length: 31 }, (_, i) => `M${i * unit} 0V${H}`).join('') + Array.from({ length: Math.ceil(H / unit) }, (_, i) => `M0 ${i * unit}H${W}`).join('')} stroke={ink[1]} strokeOpacity=".09" />
    <path d={[...new Set(word.base)].flatMap((y) => [0, 526, 660].map((m) => `M0 ${y - m * s}H${W}`)).join('')} stroke={ink[1]} strokeOpacity=".4" strokeDasharray="7 7" />
    <path d={shape} fill={ink[1]} clipPath="url(#built)" />
    <g clipPath="url(#drawn)"><path d={shape} fill="none" stroke={ink[1]} strokeWidth="2.5" /><path d={arms.join('')} fill="none" stroke={ink[2]} strokeWidth="1.3" /><path d={grips.join('')} fill={ink[2]} /><path d={ends.join('')} fill={ink[0]} stroke={ink[1]} strokeWidth="1.8" /></g>
    <path d={`M${x} 0V${H}`} stroke={flame} strokeWidth="5" />
  </>;
}

/** Full-stack. The same word three times: what you see, what runs it, and what it remembers. */
function Stack({ set, W, H, ink, v }: Art) {
  const w = W * 0.76, h = Math.min(H * 0.6, W * 0.42), word = line(set, w * 0.84, h * 0.7, 0, 0), part = v / 100 * (H * 0.9 - h * 0.5) / 2.05, top = H / 2 - part, shape = set.map((l, i) => path(l.loops, word.s, word.s, word.at[i], word.y)).join(''), all = list(set);
  const plane = (n: number) => `matrix(1 0 -.42 .5 ${W / 2} ${top + part * n})`, gap = 8 / word.s;
  const dots = set.map((l, i) => grains(l, Math.max(34, gap)).map(([a, b]) => `M${(word.at[i] + a * word.s).toFixed(1)} ${(word.y - b * word.s).toFixed(1)}h.01`).join('')).join('');
  const thread = set.findIndex((l) => l === all[Math.floor(all.length / 2)]), [ga, gb] = grains(set[thread], 40)[0] ?? [0, 0], tx = word.at[thread] + ga * word.s, ty = word.y - gb * word.s, sx = W / 2 + tx - 0.42 * ty, sy = 0.5 * ty;
  const slab = (fill: string) => <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="26" fill={fill} stroke={ink[1]} strokeWidth="2" />;
  return <>
    <defs><clipPath id="server"><path d={shape} /></clipPath></defs>
    <g transform={plane(2)}>{slab(ink[0])}<path d={dots} stroke={ink[1]} strokeWidth="6" strokeLinecap="round" /></g>
    <path d={`M${sx} ${top + part * 2 + sy}V${top + part + sy}`} stroke={flame} strokeWidth="5" strokeLinecap="round" />
    <g transform={plane(1)}><g>{slab(ink[4])}</g><path clipPath="url(#server)" d={Array.from({ length: Math.ceil(h / 9) }, (_, i) => `M${-w / 2} ${-h / 2 + i * 9}H${w / 2}`).join('')} stroke={ink[1] === dark ? '#fdfcf6' : ink[1]} strokeWidth="5" /></g>
    <path d={`M${sx} ${top + part + sy}V${top + sy}`} stroke={flame} strokeWidth="5" strokeLinecap="round" />
    <g transform={plane(0)}>{slab(ink[1])}<path d={shape} fill={ink[0]} /></g>
    <circle cx={sx} cy={top + sy} r="8" fill={flame} />
  </>;
}

/** AI agents. Hundreds of dots each look for a place in the word. Those with nowhere to go wait for a person. */
function Swarm({ set, W, H, ink, v }: Art) {
  const word = lines(set, W * 0.94, H * 0.84, W / 2, H / 2), area = set.reduce((t, l) => t + (l.known ? l.w * 330 : 0), 1), gap = Math.max(26, Math.sqrt(area / 1100)), groups = ['', '', ''];
  let n = 0, last: Point | undefined;
  set.forEach((l, i) => {
    const places: (Point | undefined)[] = l.known ? grains(l, gap) : Array.from({ length: 60 });
    for (const p of places) {
      n++;
      const a = chance(n, 1), b = chance(n, 2), from: Point = [a * W, b * H], u = Math.min(1, Math.max(0, v / 100 * 1.6 - chance(n, 3) * 0.6)), e = u * u * (3 - 2 * u), swing = Math.sin(Math.PI * e) * (chance(n, 5) - 0.5) * W * 0.3;
      let at: Point;
      if (p) { const to: Point = [word.at[i] + (p[0] + (chance(n, 6) - 0.5) * gap * 0.35) * word.s, word.base[i] - (p[1] + (chance(n, 7) - 0.5) * gap * 0.35) * word.s]; at = [from[0] + (to[0] - from[0]) * e - (to[1] - from[1]) / H * swing, from[1] + (to[1] - from[1]) * e + (to[0] - from[0]) / W * swing]; last = at; }
      else { const r = (0.55 + b * 0.35) * 420 * word.s, to: Point = [word.at[i] + 300 * word.s + Math.cos(a * 6.283) * r, word.base[i] - 330 * word.s + Math.sin(a * 6.283) * r]; at = [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e]; }
      groups[n % 7 === 0 ? 1 : n % 11 === 0 ? 2 : 0] += `M${at[0].toFixed(1)} ${at[1].toFixed(1)}h.01`;
    }
  });
  const size = Math.max(3.5, gap * word.s * 0.8), stray = set.findIndex((l) => !l.known);
  return <>
    {groups.map((d, i) => <path key={i} d={d} stroke={ink[[1, 2, 3][i]]} strokeWidth={size} strokeLinecap="round" fill="none" />)}
    {stray >= 0 ? <path d={path(font['?'][1], word.s * 0.7, word.s * 0.7, word.at[stray] + 130 * word.s, word.base[stray] - 90 * word.s)} fill={flame} /> : last && <circle cx={last[0]} cy={last[1]} r={size * 1.1} fill={flame} />}
  </>;
}

/** Automations. Every letter drives the next. Turn one and they all go. */
function Cogs({ set, W, H, ink, v }: Art) {
  const all = list(set), chain = train(all, W > 800 ? 0.62 : 1.05), x0 = Math.min(...chain.map((c) => c.x - c.r)) - 1, x1 = Math.max(...chain.map((c) => c.x + c.r)) + 1, y0 = Math.min(...chain.map((c) => c.y - c.r)) - 1, y1 = Math.max(...chain.map((c) => c.y + c.r)) + 1, s = Math.min(W * 0.95 / (x1 - x0), H * 0.95 / (y1 - y0), H * 0.36 / 9), ox = W / 2 - (x0 + x1) / 2 * s, oy = H / 2 - (y0 + y1) / 2 * s;
  return chain.map((c, i) => {
    const last = i === all.length - 1, pitch = 2 * Math.PI / c.teeth, p = (r: number, a: number) => `${(Math.cos(a) * r * s).toFixed(1)} ${(Math.sin(a) * r * s).toFixed(1)}`, turn = v * c.way;
    const d = 'M' + Array.from({ length: c.teeth }, (_, t) => [p(c.r - 0.95, (t - 0.3) * pitch), p(c.r + 0.8, (t - 0.15) * pitch), p(c.r + 0.8, (t + 0.15) * pitch), p(c.r - 0.95, (t + 0.3) * pitch)].join('L')).join('L') + 'Z', [back, front] = last ? [flame, dark] : [[ink[1], ink[0]], [ink[2], ink[0]], [ink[4], dark]][i % 3];
    return <g key={i + all[i].ch} transform={`translate(${(ox + c.x * s).toFixed(1)} ${(oy + c.y * s).toFixed(1)})`}><g {...grow(i)}>
      <path d={d} fill={back} strokeLinejoin="round" stroke={back} strokeWidth={s * 0.25} transform={`rotate(${(c.start * 57.2958 + turn).toFixed(2)})`} />
      <g transform={`rotate(${turn.toFixed(2)})`}><path d={fit(all[i], c.r * s * 1.05, c.r * s * 1.05, 0, 0)} fill={front} /></g>
    </g></g>;
  });
}

const count = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;
export const pieces: Record<string, Piece> = {
  'brand-identity': { name: 'Seal', text: 'Each letter gets a ring of its own. Your name becomes a mark you can stamp at any size.', paper: 'Clay', Draw: Seal, slide: { label: 'Turn the rings', min: 0, max: 60, at: 0, show: (v) => v + '°' }, say: (s) => `${count(list(s).length, 'ring')}, one for each letter. The same seal is drawn at three sizes.` },
  'pitch-deck': { name: 'Point', text: 'A is 1 and Z is 26. Your word becomes a chart, and the tallest letter makes the point.', paper: 'Night', Draw: Chart, slide: { label: 'Quiet the rest', min: 0, max: 100, at: 0, show: (v) => v + '%' }, picks: ['As written', 'By size'], say: (s) => { const u = list(upper(s)), b = u[tallest(u)], w = worth(b.ch); return w ? `${b.ch} makes the point, at ${w}.` : 'Only letters and digits have a height.'; } },
  'design-system': { name: 'Rule', text: 'One rule shapes every tile. Change it once, or let one tile break it.', paper: 'Mist', Draw: Tiles, slide: { label: 'Corners', min: 0, max: 50, at: 22, show: (v) => v + '%' }, picks: ['Keep the rule', 'Break one'], say: (_, v, k) => (k ? 'One tile has left the system. Every other tile still follows the rule.' : `Every tile has the same corner, ${v}% of its side.`) },
  animation: { name: 'Trail', text: 'Your letters drop in. Every place they passed through stays on the sheet.', paper: 'Pine', Draw: Trail, slide: { label: 'Time', min: 0, max: 100, at: 100, show: (v) => Math.round(v) + '%' }, run: [0, 100], picks: ['Bounce', 'Glide'], say: (_, v, k) => `${k ? 'Glide' : 'Bounce'}, drawn 15 times for each letter.${v >= 100 ? ' They have landed.' : ''}` },
  website: { name: 'Street', text: 'Your name is an address. The later it gets, the more windows are lit.', paper: 'Night', Draw: Street, slide: { label: 'Time', min: 18, max: 24, at: 21, show: (v) => (v === 24 ? 'Midnight' : `${v - 12} pm`) }, say: (s, v) => `${count(list(upper(s)).length, 'building')} at ${v === 24 ? 'midnight' : `${v - 12} pm`}. One door is open.` },
  'framer-webflow': { name: 'Parts', text: 'A few parts on a grid make every letter. Swap the parts and the word stays yours.', paper: 'Clay', Draw: Blocks, slide: { label: 'Parts in a capital’s height', min: 6, max: 16, at: 9 }, picks: ['Curves', 'Frames', 'Dots'], say: (_, v, k) => `Built from ${['curves and squares', 'frames and squares', 'dots'][k]}, ${v} to the height of a capital.` },
  'web-app': { name: 'Route', text: 'One finger types your word. This is the path it takes.', paper: 'Pine', Draw: Keys, slide: { label: 'Typed', min: 0, max: 100, at: 100, show: (v) => Math.round(v) + '%' }, run: [0, 100], picks: boards, say: (s, _, k) => { const word = s.map((l) => l.ch).join(''), all = boards.map((b) => route(word, b).cm), best = all.indexOf(Math.min(...all)), skip = list(s).length - route(word, boards[k]).stops.length; return `${all[k]} cm on ${boards[k]}. ${best === k || all[best] === all[k] ? 'No shorter way here.' : `${boards[best]} takes ${all[best]} cm.`}${skip ? ` ${count(skip, 'letter')} not on these keys.` : ''}`; } },
  'mobile-app': { name: 'Pocket', text: 'Your letters are loose in a phone. Tip it and they roll.', paper: 'Mist', Draw: Pocket, slide: { label: 'Tip the phone', min: -80, max: 80, at: 0, show: (v) => `${Math.abs(v)}°${v ? (v < 0 ? ' left' : ' right') : ''}` }, say: (s, v) => `${count(list(s).length, 'letter')}, ${v ? 'rolling to the ' + (v < 0 ? 'left' : 'right') : 'resting at the bottom'}.` },
  'design-engineering': { name: 'Handover', text: 'The drawing on one side, the built word on the other. Move the line between them.', paper: 'Mist', Draw: Plan, slide: { label: 'Built', min: 0, max: 100, at: 46, show: (v) => v + '%' }, say: (s, v) => { const points = s.reduce((t, l) => t + l.loops.reduce((a, p) => a + (p.length - 2) / 4, 0), 0); return v === 100 ? `Built. All ${points} points are where they were drawn.` : `${points} points, ${v}% of the way across.`; } },
  'full-stack': { name: 'Layers', text: 'The same word three times: what you see, what runs it, and what it remembers.', paper: 'Clay', Draw: Stack, slide: { label: 'Pull apart', min: 0, max: 100, at: 72, show: (v) => v + '%' }, say: (_, v) => (v < 8 ? 'Closed, you only see the screen.' : 'Screen, server and data, with one thread through all three.') },
  'ai-agents': { name: 'Swarm', text: 'Hundreds of dots each look for their place in your word. No AI model runs here.', paper: 'Night', Draw: Swarm, slide: { label: 'Gathered', min: 0, max: 100, at: 100, show: (v) => Math.round(v) + '%' }, run: [0, 100], say: (s, v) => (lost(s) ? `“${lost(s)}” isn’t in our alphabet. Its dots wait for a person.` : v >= 100 ? 'Every dot found its place. Try a letter from another alphabet.' : 'Each dot is looking for its place.') },
  automations: { name: 'Drive', text: 'Every letter drives the next. Turn the first and the rest follow.', paper: 'Clay', Draw: Cogs, slide: { label: 'Turn the first', min: -360, max: 360, at: 0, show: (v) => Math.round(v) + '°' }, run: [-240, 0], say: (s) => { const all = list(s), c = gears(all, 0.6), last = c.length - 1; return last ? `Turn ${all[0].ch} once and ${all[last].ch} turns ${Math.abs(c[last].way) === 1 ? 'once too' : Math.abs(c[last].way).toFixed(2).replace(/\.?0+$/, '') + ' times'}.` : 'One letter turns alone. Add another for it to drive.'; } },
};
