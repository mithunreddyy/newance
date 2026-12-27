'use client';
import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { arrow } from '@/components/drag';
import { capital, type Font } from '@/demos/letters';
import { calm as still, chain, grip, grips, lines, parts, reach, refit, release, roomy, settle, soft, step, type Chain, type Grip } from '@/demos/pull/logic';
import { calm, ease, once, sized, trace } from './canvas';
import { Moment } from './Moment';
import css from './pull.module.css';

const START: Record<string, number[]> = { PULL: [0.1, 0.75, -0.35, -0.35], ONE: [0.95, 0.1, -0.25], THEY: [-0.25, -0.15, 0.25, 0.55], ALL: [0.7, -0.4, -0.4], MOVE: [0.3, 0.75, 0.05, -0.35] };
const TALL: Record<number, number[]> = { 2: [0.2, 0], 3: [0.38, -0.28, 0.12], 5: [-0.15, 0.5, -0.4, -0.05, 0.3] };
const BONE = [243, 241, 234], FLAME = [238, 96, 56], STEPS = 6, MOST = 0.64;
type Row = { chars: string[]; gaps: number[]; extra: number; c: Chain };
/** One edge in the hand. `on` once the pull has a direction. */
type Hold = { c: Chain; g: Grip; most: number; on: boolean; far: number; from: number; now: number; to: number; lim: [number, number]; d0: number };
type Press = { down: (e: PointerEvent<HTMLElement>) => void; move: (e: PointerEvent<HTMLElement>) => void; up: (e: PointerEvent<HTMLElement>) => void; key: (x: number, y: number) => void; next: () => void; reset: () => void };

/** Every letter takes its room from the others. Pull one wider or taller and the rest squeeze, swing and settle. */
export default function Pull() {
  const box = useRef<HTMLDivElement>(null), said = useRef<HTMLParagraphElement>(null), press = useRef<Press>(null);

  useEffect(() => {
    const el = box.current!, cv = el.querySelector('canvas')!, cx = cv.getContext('2d')!, hit = el.querySelector<HTMLElement>('div')!, one = el.querySelector('button')!;
    let font: Font | undefined, W = 0, H = 0, D = 1, gap = 0, space = 0, names = '', rows: Row[] = [], col = chain([0], 1), gone = false;
    let sel: [number, number] = [0, 0], glow = new Map<string, number>(), held: { x: Hold; y: Hold; px: number; py: number } | null = null, loop = 0, last = 0, intro = 0;
    let id: number | null = null, sx = 0, sy = 0, was: { sel: [number, number]; rest: number[][] } | null = null;
    const say = (t: string) => { if (said.current) said.current.textContent = t; };
    const all = () => [col, ...rows.map((r) => r.c)], before = (r: Row, i: number) => r.gaps[i] * space + i * gap, most = (r: Row) => (r.chars.length < 5 ? 0.72 : 0.52); // a short line has room for one very wide letter

    const build = () => {
      const ls = lines(W, H); names = ls.join('/');
      rows = ls.map((t) => {
        const words = t.split(' '), chars = [...t.replaceAll(' ', '')], gaps = words.flatMap((w, g) => [...w].map(() => g)), extra = (words.length - 1) * space + (chars.length - 1) * gap;
        return { chars, gaps, extra, c: chain(words.flatMap((w) => START[w]), W - extra) };
      });
      col = chain(TALL[rows.length], H - (rows.length - 1) * gap); sel = rows.length === 5 ? [1, 0] : [0, 4]; glow = new Map([[`${sel}`, 1]]);
    };
    const cell = (j: number, i: number) => { const r = rows[j], e = r.c.e; return [e[i] + before(r, i), col.e[j] + j * gap, e[i + 1] - e[i], col.e[j + 1] - col.e[j]]; };
    const draw = () => {
      if (!font) return;
      cx.setTransform(D, 0, 0, D, 0, 0); cx.clearRect(0, 0, W, H);
      const mean = (W * H) / rows.reduce((a, r) => a + r.chars.length, 0), ink = Math.sqrt(mean) * 0.2;
      rows.forEach((r, j) => r.chars.forEach((ch, i) => {
        const [x, y, w, h] = cell(j, i), q = glow.get(`${j},${i}`) ?? 0, p = new Path2D();
        trace(p, capital(font!, ch, w, h, ink * ((w * h) / mean) ** 0.42).loops, (v) => x + v, (v) => y + v);
        cx.fillStyle = `rgb(${BONE.map((v, k) => Math.round(v + (FLAME[k] - v) * q))})`; cx.fill(p);
      }));
      const [x, y, w, h] = cell(...sel); one.style.cssText = `transform:translate(${x - 4}px,${y - 4}px);width:${w + 8}px;height:${h + 8}px`;
    };
    const pick = (j: number, i: number) => { sel = [j, i]; if (!glow.has(`${sel}`)) glow.set(`${sel}`, 0); one.ariaLabel = `The letter ${rows[j].chars[i]}, ${i + 1} of ${rows[j].chars.length} in line ${j + 1}. Pull it with the arrow keys. Enter takes the next letter`; };
    const tell = () => { const [j, i] = sel, r = rows[j]; say(`${r.chars[i]} takes ${Math.round((parts(r.c)[i] / r.c.room) * 100)} percent of its line. The other letters share the rest.`); };

    const tick = (t: number) => {
      const dt = Math.min(0.032, (t - last) / 1000 || 0.016) / STEPS, h = held; last = t;
      for (let s = 1; s <= STEPS; s++) {
        const pins = (a?: Hold) => (a ? { [a.g.far]: a.far, [a.g.edge]: a.now + ((a.to - a.now) * s) / STEPS } : {});
        for (const r of rows) step(r.c, dt, pins(h?.x.c === r.c ? h.x : undefined));
        step(col, dt, pins(h?.y), 420, 13);
      }
      if (h) { h.x.now = h.x.to; h.y.now = h.y.to; }
      let turning = false;
      for (const [k, v] of glow) { const to = k === `${sel}` ? 1 : 0, n = v + (to - v) * 0.22; if (Math.abs(to - n) < 0.01) { if (to) glow.set(k, 1); else glow.delete(k); } else { glow.set(k, n); turning = true; } }
      const done = !held && !turning && !intro && all().every(still);
      if (done) all().forEach(settle);
      draw(); loop = done ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => { if (!loop) { last = performance.now(); loop = requestAnimationFrame(tick); } };
    const finish = () => { all().forEach(settle); glow = new Map([[`${sel}`, 1]]); draw(); };
    const rest = () => { if (calm()) finish(); else wake(); };

    const hold = (c: Chain, g: Grip, m: number): Hold => ({ c, g, most: m, on: false, far: c.e[g.far], from: c.e[g.edge], now: c.e[g.edge], to: c.e[g.edge], lim: reach(c, g, m), d0: 0 });
    const take = (j: number, i: number, px: number, py: number) => { const r = rows[j]; held = { x: hold(r.c, grips(r.c, i, px)[0], most(r)), y: hold(col, grips(col, j, py)[0], MOST), px, py }; pick(j, i); };
    /** Which edge moves is settled by the first few pixels, so a pull always has somewhere to go. */
    const along = (k: 'x' | 'y', d: number, slop: number) => {
      const h = held!, o = h[k];
      if (!o.on) { if (Math.abs(d) <= slop) return; h[k] = { ...hold(o.c, grip(o.c, o.g.i, k === 'x' ? h.px : h.py, d, o.most)!, o.most), on: true, d0: Math.sign(d) * slop }; }
      h[k].to = soft(h[k].from, d - h[k].d0, h[k].lim);
    };
    const drop = () => { const h = held; held = null; if (h) for (const a of [h.x, h.y]) if (a.on) { a.c.e[a.g.edge] = a.to; release(a.c, a.g); } };
    const hush = () => { if (intro) { cancelAnimationFrame(intro); intro = 0; drop(); } };
    const under = (px: number, py: number): [number, number] => {
      let j = rows.findIndex((_, k) => py < col.e[k + 1] + k * gap + gap / 2); if (j < 0) j = rows.length - 1;
      const off = rows[j].chars.map((_, i) => { const [x, , w] = cell(j, i); return Math.max(x - px, px - x - w, 0); });
      return [j, off.indexOf(Math.min(...off))];
    };

    press.current = {
      down: (e) => {
        if (e.button || !e.isPrimary || id !== null || !font) return;
        hush(); id = e.pointerId; hit.setPointerCapture(id); sx = e.clientX; sy = e.clientY;
        const b = hit.getBoundingClientRect(), px = sx - b.left, py = sy - b.top, [j, i] = under(px, py);
        was = { sel, rest: all().map((c) => [...c.rest]) }; take(j, i, px - before(rows[j], i), py - j * gap); hit.dataset.held = ''; wake();
      },
      move: (e) => { if (e.pointerId !== id || !held) return; along('x', e.clientX - sx, 3); along('y', e.clientY - sy, 7); wake(); },
      up: (e) => {
        if (e.pointerId !== id) return;
        id = null; delete hit.dataset.held;
        if (e.type === 'pointercancel' && was) { held = null; all().forEach((c, k) => { c.rest = was!.rest[k]; }); pick(...was.sel); rest(); } // the page took the touch to scroll, so nothing was pulled
        else { drop(); rest(); tell(); }
      },
      key: (x, y) => {
        if (id !== null || !font) return;
        hush(); all().forEach(settle);
        const [j, i] = sel, r = rows[j], c = x ? r.c : col, m = x ? most(r) : MOST, g = roomy(c, x ? i : j, m); if (!g) return;
        c.e[g.edge] = soft(c.e[g.edge], (x || -y) * (g.edge > g.far ? 1 : -1) * c.room * 0.05, reach(c, g, m)); release(c, g); finish(); tell();
      },
      next: () => { if (!font) return; hush(); let [j, i] = sel; if (++i >= rows[j].chars.length) { i = 0; j = (j + 1) % rows.length; } pick(j, i); rest(); },
      reset: () => { if (!font) return; hush(); const old = all(); build(); if (!calm()) all().forEach((c, k) => { c.e = old[k].e; c.v = old[k].v; }); pick(...sel); rest(); say('Every letter is back where it started.'); },
    };

    const lay = (w: number, h: number, d: number) => {
      hush(); drop(); W = w; H = h; D = d; cv.width = w * d; cv.height = h * d; gap = Math.max(5, Math.min(13, w * 0.0085)); space = w * 0.028;
      if (lines(w, h).join('/') !== names) build();
      else { for (const r of rows) { r.extra = r.gaps.at(-1)! * space + (r.chars.length - 1) * gap; refit(r.c, w - r.extra); } refit(col, h - (rows.length - 1) * gap); }
      pick(...sel); draw();
    };
    /** It moves once by itself, so you can see what it does. */
    const show = () => {
      if (calm() || id !== null || loop) return;
      take(...sel, 1e6, 1e6); const o = held!.x, dir = o.g.edge > o.g.far ? 1 : -1; o.on = true; let t0 = 0;
      const go = (t: number) => { t0 ||= t; const k = Math.min(1, (t - t0) / 900); along('x', dir * W * (rows.length === 5 ? -0.18 : 0.07) * ease(k), 0); if (k < 1) intro = requestAnimationFrame(go); else { intro = 0; drop(); } };
      intro = requestAnimationFrame(go); wake();
    };
    let stop = () => {}, unseen = () => {};
    import('@/demos/pull/letters.json').then((m) => { if (gone) return; font = m.default as unknown as Font; stop = sized(el, lay); unseen = once(el, show); });
    return () => { gone = true; stop(); unseen(); cancelAnimationFrame(loop); cancelAnimationFrame(intro); };
  }, []);

  const down = (e: PointerEvent<HTMLElement>) => press.current?.down(e), move = (e: PointerEvent<HTMLElement>) => press.current?.move(e), up = (e: PointerEvent<HTMLElement>) => press.current?.up(e);
  const keys = (e: KeyboardEvent) => { const to = arrow(e); if (to) press.current?.key(...to); };
  return (
    <Moment id="pull" title="Take hold of a letter" text="Pull it wider or taller. The others make room." ground="#21392f" dark said={said} onReset={() => press.current?.reset()}>
      <div ref={box} className={css.box}>
        <canvas aria-hidden="true" />
        <div className={css.hit} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up} />
        <button type="button" className={css.one} aria-label="A letter. Pull it with the arrow keys" onKeyDown={keys} onClick={() => press.current?.next()} />
      </div>
    </Moment>
  );
}
