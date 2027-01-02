'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { capital, type Font } from '@/demos/letters';
import { calm, frames, sized, spring, trace, type Spring } from '@/scenes/canvas';
import { hang, type Hung, type Tree } from './hang';
import { ink, mass } from './paper';
import { Wall } from './Wall';
import css from './Notice.module.css';

const word = [...'NOTICE'], WIDE = [0.74, 0.84, 0.7, 0.3, 0.74, 0.58], ORANGE = 3;
/** The heights the letters rest at, and the length of each wire. The small one is the one to notice. */
const REST = [250, 330, 240, 215, 300, 220], TALL = [190, 230, 170, 130, 190, 150], WIRE = [60, 26, 70, 74, 24, 96];
const across: Tree = [[0, 1], [[2, 3], [4, 5]]], down: Tree = [0, [[2, [3, [4, 5]]], 1]];
const INK = [24, 33, 29], PINE = [33, 57, 47], FLAME = [238, 96, 56], REF = 260, SOFT = 60;
const still = (x: number): Spring => ({ x, v: 0 });

/** The word hangs from beams. Press a letter and it grows, then every beam slides until it is level again. */
export function Notice() {
  const box = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), said = useRef<HTMLParagraphElement>(null), choose = useRef<(i: number) => void>(undefined);
  const [big, setBig] = useState(-1);

  useEffect(() => {
    let off = () => {}, gone = false;
    import('./letters.json').then((m) => {
      if (gone) return;
      const font = m.default as Font, room = box.current!, cv = canvas.current!, c = cv.getContext('2d')!, buttons = [...room.querySelectorAll('button')];
      const letters = word.map((ch, i) => {
        const { loops } = capital(font, ch, WIDE[i], 1, 0.21), path = new Path2D(), m2 = mass(loops);
        trace(path, loops, (x) => x, (y) => y);
        // Where the wire meets the paper. In an N that is partway down.
        let meets = 0; while (meets < 1 && !ink(loops, meets + 0.005).some(([a, b]) => m2.at >= a && m2.at <= b)) meets += 0.01;
        // The shadow is blurred once here, because blurring it on every frame is slow.
        const shade = document.createElement('canvas'), s = shade.getContext('2d')!; shade.width = WIDE[i] * REF + SOFT * 2; shade.height = REF + SOFT * 2;
        s.shadowColor = 'rgb(24 33 29 / 0.32)'; s.shadowBlur = 34; s.shadowOffsetX = 2000; s.setTransform(REF, 0, 0, REF, SOFT - 2000, SOFT); s.fill(path);
        return { path, shade, meets, ...m2 };
      });
      let W = 0, H = 0, D = 1, foot = 0, under = false, big = -1, top = 0;
      const heights = REST.map(still), glow = word.map(() => still(0)), held: Spring[] = [], tilts: Spring[] = [], zoom = still(1), left = still(0), drop = still(0);
      const want = (i: number) => { const r = under ? TALL : REST; return big < 0 ? r[i] : i === big ? (under ? 270 : 430) : r[i] * 0.86; };
      const lit = (i: number) => (i === (big < 0 ? ORANGE : big) ? 1 : 0);
      const make = (h: (i: number) => number, ...rest: [((id: number, level: number) => number)?, ((id: number) => number)?]) =>
        hang(under ? down : across, (i) => ({ w: h(i) * WIDE[i], h: h(i), at: letters[i].at / WIDE[i], weight: h(i) ** 2 * letters[i].area, wire: under ? 16 : WIRE[i] }), under ? 14 : 26, under ? 16 : 34, under, ...rest);
      /** How big it can be, and where its wire comes down, once it is still. */
      const fit = () => { const f = make(want), z = Math.min((W * (under ? 0.8 : 0.86)) / (f.right - f.left), (foot - top - 12) / f.down); return { f, z, x: W / 2 - ((f.left + f.right) / 2) * z, y: top + (foot - top - 12 - f.down * z) * 0.75 }; };

      const draw = (now: Hung) => {
        const z = zoom.x, X = (x: number) => left.x + x * z, Y = (y: number) => drop.x + y * z, far = z * 26 + 4;
        c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H);
        now.letters.forEach((l, i) => { const s = (l.h * z) / REF, b = letters[i].shade; c.drawImage(b, X(l.x) - SOFT * s + far, Y(l.y) - SOFT * s + far * 1.3, b.width * s, b.height * s); });
        const wires = () => { c.beginPath(); c.moveTo(left.x, -40); c.lineTo(left.x, drop.x); for (const l of now.lines) if (!l.held) { const end = l.letter === undefined ? 0 : letters[l.letter].meets * now.letters[l.letter].h + 1; c.moveTo(X(l.from[0]), Y(l.from[1])); c.lineTo(X(l.to[0]), Y(l.to[1] + end)); } c.lineWidth = 1.5; c.stroke(); };
        const beams = () => { c.beginPath(); for (const l of now.lines) if (l.held) { c.moveTo(X(l.from[0]), Y(l.from[1])); c.lineTo(X(l.to[0]), Y(l.to[1])); } c.lineWidth = Math.min(5, Math.max(2.5, z * 4.5)); c.stroke(); };
        c.lineCap = 'round'; c.strokeStyle = 'rgb(24 33 29 / 0.1)'; c.save(); c.translate(far, far * 1.3); wires(); beams(); c.restore();
        c.strokeStyle = c.fillStyle = `rgb(${INK})`; wires(); beams();
        for (const l of now.lines) if (l.held) { c.beginPath(); c.arc(X(l.held[0]), Y(l.held[1]), Math.min(7, Math.max(4, z * 6.5)), 0, 7); c.fill(); }
        now.letters.forEach((l, i) => {
          const s = l.h * z, x = X(l.x), y = Y(l.y), k = Math.min(1, Math.max(0, glow[i].x)), from = i % 2 ? PINE : INK;
          c.setTransform(s * D, 0, 0, s * D, x * D, y * D); c.fillStyle = `rgb(${from.map((v, j) => Math.round(v + (FLAME[j] - v) * k))})`; c.fill(letters[i].path);
          const w = Math.max(44, l.w * z), h = Math.max(44, s);
          buttons[i].style.cssText = `width:${w}px;height:${h}px;transform:translate(${x + (l.w * z - w) / 2}px,${y + (s - h) / 2}px)`;
        });
      };
      const rest = () => {
        const { f, z, x, y } = fit();
        heights.forEach((s, i) => Object.assign(s, still(want(i)))); glow.forEach((s, i) => Object.assign(s, still(lit(i))));
        f.beams.forEach((b, i) => { held[i] = still(b.level); tilts[i] = still(0); });
        Object.assign(zoom, still(z)); Object.assign(left, still(x)); Object.assign(drop, still(y)); draw(f);
      };
      const run = frames((d) => {
        const to = fit(); let on = false;
        heights.forEach((s, i) => { on = spring(s, want(i), 44, 12, d, 0.02) || on; on = spring(glow[i], lit(i), 120, 22, d, 1e-3) || on; });
        on = spring(zoom, to.z, to.z < zoom.x ? 120 : 46, to.z < zoom.x ? 22 : 13.5, d) || on; on = spring(left, to.x, 46, 13.5, d, 0.02) || on; on = spring(drop, to.y, 46, 13.5, d, 0.02) || on;
        // A beam tips by how far off balance it is. Its wire slides along until it is level.
        const now = make((i) => heights[i].x, (i) => held[i].x, (i) => tilts[i].x);
        // While it swings it is never bigger than the room it has.
        const low = Math.max(...now.letters.map((l) => l.y + l.h)), a = Math.min(...now.letters.map((l) => l.x)), b = Math.max(...now.letters.map((l) => l.x + l.w)), most = Math.min((foot - top - 2) / low, (W - 16) / (b - a));
        if (zoom.x > most) { zoom.x = most; zoom.v = 0; }
        drop.x = Math.max(top, Math.min(foot - 2 - low * zoom.x, drop.x)); left.x = Math.min(W - 8 - b * zoom.x, Math.max(8 - a * zoom.x, left.x));
        now.beams.forEach((b, i) => { on = spring(held[i], b.level, 22, 9.4, d, 5e-4) || on; on = spring(tilts[i], Math.atan(b.off * 1.3), 74, 8.8, d, 5e-4) || on; });
        if (on) draw(now); else rest();
        return on;
      });
      choose.current = (i) => {
        big = big === i ? -1 : i; setBig(big);
        said.current!.textContent = big < 0 ? 'Back to how it hung.' : `The ${word[i]} is the biggest now, and everything hangs level.`;
        if (calm()) rest(); else run.wake();
      };
      let opened = false;
      const watch = sized(room, (w, h, d) => {
        W = w; H = h; D = d; cv.width = w * d; cv.height = h * d; under = h > w * 1.05; top = h < 480 ? 74 : under ? 100 : Math.min(150, h * 0.145);
        foot = (room.lastElementChild as HTMLElement).offsetTop - 14; rest();
        // It opens with every letter the same size, then finds its balance.
        if (!opened && !calm()) { heights.forEach((s) => { s.x = under ? 170 : 250; }); glow.forEach((s) => { s.x = 0; }); run.wake(); }
        opened = true;
      });
      off = () => { watch(); run.stop(); };
    });
    return () => { gone = true; off(); };
  }, []);

  return (
    <Wall form="wall-clay" first box={box} foot={<><h1>Notice what others&nbsp;miss.</h1><Link className="btn" href="/studio/lab">Open the studio tools</Link><p ref={said} role="status" className="sr" /></>}>
      <canvas ref={canvas} className={css.canvas} aria-hidden="true" />
      <div role="group" aria-label="The letters of the word notice. Press one to make it matter.">{word.map((ch, i) => <button key={i} type="button" className={css.letter} aria-label={ch} aria-pressed={big === i} onClick={() => choose.current?.(i)} />)}</div>
    </Wall>
  );
}
