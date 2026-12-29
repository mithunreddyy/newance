'use client';
import { useEffect, useRef, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { arrow, drag } from '@/components/drag';
import { ends, outline, type Font } from '@/demos/letters';
import { drive, home, loner, right, run, tangle, train, turn, wrap, type Wheel } from '@/demos/wheels/logic';
import { calm, ease, once, sized, trace } from './canvas';
import { Moment } from './Moment';
import css from './wheels.module.css';

const INK = '#18211d', PAPER = '#d9cdbd', DISC = '#e8dfd2', FLAME = [238, 96, 56], PALE = [232, 223, 210], START = (140 * Math.PI) / 180;
type Yard = { grab: (e: PointerEvent<HTMLElement>) => void; key: (lone: boolean, by: number) => void; tap: () => void; reset: () => void };

/** One word, cut by wheels. Turn one and let go, and the rest run home. The orange wheel touches nothing, so it waits for you. */
export default function Wheels() {
  const box = useRef<HTMLDivElement>(null), said = useRef<HTMLParagraphElement>(null), yard = useRef<Yard>(null);

  useEffect(() => {
    const el = box.current!, cv = el.querySelector('canvas')!, cx = cv.getContext('2d')!, [first, lone] = [...el.querySelectorAll('button')], rest = [...el.querySelectorAll<HTMLElement>('i')];
    let font: Font | undefined, W = 0, H = 0, D = 1, word = new Path2D(), row: Wheel[] = [], one: Wheel | undefined, start = 0;
    let line = { travel: 0, speed: 0 }, angle = START, orange = 1, held: 'train' | 'one' | '' = '', going = false, loop = 0, last = 0, intro = 0, gone = false;
    const say = (t: string) => { if (said.current && said.current.textContent !== t) said.current.textContent = t; };

    const write = () => {
      const tall = H > W * 0.8, lines = tall ? ['do', 'ne'] : ['done'], gap = Math.min(W, H) * 0.035; word = new Path2D();
      const each = (H - gap * (lines.length - 1)) / lines.length;
      lines.forEach((line, r) => {
        const cells = [...line].map((ch) => { const o = outline(font![ch], 0.35, 3), [a, b] = ends(o.map((l) => l.filter((_, i) => i % 2 === 0))); return { o, a, w: b - a }; });
        const up = r ? 550 : 690, space = 26, wide = cells.reduce((t, c) => t + c.w, 0) + space * (cells.length - 1), kx = Math.min(W / wide, (each / up) * (tall ? 1.5 : 1.15)), ky = Math.min(each / up, kx * 1.42), base = r * (each + gap) + (each + (up - 20) * ky) / 2;
        let x = (W - wide * kx) / 2;
        for (const c of cells) { const at = x; trace(word, c.o, (v) => at + (v - c.a) * kx, (v) => base - v * ky - 10 * ky); x += (c.w + space) * kx; }
      });
    };
    const disc = (c: Wheel, a: number, fill: string) => {
      cx.save(); cx.beginPath(); cx.arc(c.x, c.y, c.r, 0, Math.PI * 2); cx.fillStyle = fill; cx.fill(); cx.clip();
      cx.translate(c.x, c.y); cx.rotate(a); cx.translate(-c.x, -c.y); cx.fillStyle = INK; cx.fill(word); cx.restore();
      cx.beginPath(); cx.arc(c.x, c.y, c.r, 0, Math.PI * 2); cx.lineWidth = 2.5; cx.strokeStyle = PAPER; cx.stroke();
    };
    const draw = () => {
      cx.setTransform(D, 0, 0, D, 0, 0); cx.clearRect(0, 0, W, H); cx.fillStyle = INK; cx.fill(word);
      for (const c of row) disc(c, turn(c, line.travel), DISC);
      if (one) disc(one, angle, `rgb(${PALE.map((v, k) => Math.round(v + (FLAME[k] - v) * orange))})`);
    };
    const tell = () => say(right(angle) ? (home(line) ? 'Every wheel is home. The word reads “done”.' : '') : home(line) ? `${row.length} wheels ran home. The orange one is waiting for you.` : '');
    const tick = (t: number) => {
      const dt = Math.min(0.04, last ? (t - last) / 1000 : 0.016); last = t;
      if (going && held !== 'train') { for (let i = 0; i < 6; i++) line = run(line, dt / 6); if (home(line)) { line = { travel: 0, speed: 0 }; going = false; tell(); } }
      const near = right(angle);
      if (near && held !== 'one') { const a = wrap(angle); angle = Math.abs(a) < 0.002 ? 0 : a * Math.exp(-dt * 11); }
      const want = near ? 0 : 1; orange += (want - orange) * (1 - Math.exp(-dt * 9)); if (Math.abs(want - orange) < 0.01) orange = want;
      draw();
      loop = going || held || intro || orange !== want || (near && angle) ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (calm() && !held) { if (going) { line = { travel: 0, speed: 0 }; going = false; } if (right(angle)) angle = 0; orange = right(angle) ? 0 : 1; draw(); tell(); return; }
      if (!loop) { last = 0; loop = requestAnimationFrame(tick); }
    };
    const hush = () => { if (intro) { cancelAnimationFrame(intro); intro = 0; line = { travel: start, speed: 0 }; } };

    const place = (b: HTMLElement | undefined, c: Wheel | undefined) => {
      if (!b) return;
      b.hidden = !c;
      if (!c) return;
      const r = b instanceof HTMLButtonElement ? Math.max(c.r, 22) : c.r;
      b.style.cssText = `left:${c.x - r}px;top:${c.y - r}px;width:${r * 2}px;height:${r * 2}px`;
    };
    const lay = (w: number, h: number, d: number) => {
      const fresh = !W, was = start ? line.travel / start : 1; W = w; H = h; D = d; cv.width = w * d; cv.height = h * d;
      write(); row = train(w, h); start = tangle(row); line = { travel: fresh ? start : was * start, speed: 0 };
      // The lone wheel goes where it cuts an edge, so you can see that it is turned.
      const see = document.createElement('canvas'), s = see.getContext('2d', { willReadFrequently: true })!, k = 0.25; see.width = Math.ceil(w * k); see.height = Math.ceil(h * k); s.scale(k, k); s.fill(word);
      const ink = s.getImageData(0, 0, see.width, see.height).data, at = (x: number, y: number) => (ink[(Math.floor(y * k) * see.width + Math.floor(x * k)) * 4 + 3] > 127 ? 1 : 0);
      one = loner(row, w, h, Math.max(26, Math.min(w, h) * 0.21), (x, y, r) => { let off = 0; for (let i = 0; i < 24; i++) for (const q of [0.45, 0.85]) { const a = (i / 24) * Math.PI * 2; off += Math.abs(at(x + Math.cos(a) * r * q, y + Math.sin(a) * r * q) - at(x + Math.cos(a + START) * r * q, y + Math.sin(a + START) * r * q)); } return off / 48; });
      const big = row.reduce((a, c, i) => (c.r > row[a].r ? i : a), 0), others = row.filter((_, i) => i !== big);
      place(first, row[big]); first.dataset.at = `${big}`; place(lone, one);
      rest.forEach((b, i) => { place(b, others[i]); b.dataset.at = `${others[i] ? row.indexOf(others[i]) : ''}`; });
      draw();
    };

    yard.current = {
      grab: (e) => {
        const b = e.currentTarget, solo = b === lone, c = solo ? one : row[Number(b.dataset.at)]; if (!c || held || e.button || !e.isPrimary) return;
        hush(); const r = el.getBoundingClientRect(), x0 = e.clientX - r.left - c.x, y0 = e.clientY - r.top - c.y, from = solo ? angle : line.travel; let a = Math.atan2(y0, x0), sum = 0, speed = 0, t0 = performance.now();
        held = solo ? 'one' : 'train'; b.dataset.held = '';
        const off = (n: Event) => { if ((n as globalThis.PointerEvent).pointerId === e.pointerId) { sum = 0; if (solo) angle = from; else line = { travel: from, speed: 0 }; cancelled = true; } }; let cancelled = false;
        b.addEventListener('pointercancel', off, { once: true, capture: true });
        drag(e, (dx, dy) => {
          const x = x0 + dx, y = y0 + dy; if (Math.hypot(x, y) < c.r * 0.12) return; // too near the middle to have an angle
          const n = Math.atan2(y, x), by = wrap(n - a), t = performance.now(); a = n; sum += by;
          if (solo) angle = from + sum; else { speed = drive(c, by) / Math.max(0.008, (t - t0) / 1000); t0 = t; line = { travel: from + drive(c, sum), speed: 0 }; }
          wake();
        }, () => {
          b.removeEventListener('pointercancel', off, { capture: true }); held = ''; delete b.dataset.held;
          if (!cancelled && !solo) { going = true; line.speed = performance.now() - t0 < 60 ? Math.max(-4000, Math.min(4000, speed)) : 0; }
          if (solo && !cancelled && Math.abs(sum) < 0.03) { yard.current?.tap(); return; } // a tap turns it one step
          wake(); if (solo) tell();
        });
        wake();
      },
      key: (solo, by) => {
        hush();
        if (solo) { angle = wrap(angle + (by * Math.PI) / 9); if (right(angle)) angle = calm() ? 0 : angle; wake(); tell(); }
        else { going = true; line.speed += by * W * 0.5; wake(); }
      },
      /** One step the short way home. */
      tap: () => yard.current?.key(true, wrap(angle) > 0 ? -1 : 1),
      reset: () => {
        hush(); say('Every wheel is out of place again.'); going = false; angle = START; orange = 1;
        if (calm()) { line = { travel: start, speed: 0 }; draw(); return; }
        const from = line.travel; let t0 = 0; const back = (t: number) => { t0 ||= t; const k = Math.min(1, (t - t0) / 700); line = { travel: from + (start - from) * ease(k), speed: 0 }; intro = k < 1 ? requestAnimationFrame(back) : 0; }; intro = requestAnimationFrame(back); wake();
      },
    };

    let stop = () => {}, unseen = () => {};
    import('@/demos/wheels/letters.json').then((m) => {
      if (gone) return; font = m.default as unknown as Font; stop = sized(el, lay);
      // The wheels rock once, so you can see they are joined.
      unseen = once(el, () => { if (calm() || held || going || loop) return; let t0 = 0; const rock = (t: number) => { t0 ||= t; const k = Math.min(1, (t - t0) / 1500); line = { travel: start - Math.sin(k * Math.PI) ** 2 * start * 0.16, speed: 0 }; intro = k < 1 ? requestAnimationFrame(rock) : 0; }; intro = requestAnimationFrame(rock); wake(); });
    });
    return () => { gone = true; stop(); unseen(); cancelAnimationFrame(loop); cancelAnimationFrame(intro); };
  }, []);

  const grab = (e: PointerEvent<HTMLElement>) => yard.current?.grab(e);
  /** A screen reader presses without a pointer. */
  const press = (solo: boolean) => (e: MouseEvent) => { if (e.detail) return; if (solo) yard.current?.tap(); else yard.current?.key(false, 1); };
  const keys = (solo: boolean) => (e: KeyboardEvent) => { const to = arrow(e); if (to) yard.current?.key(solo, to[0] || to[1]); };
  return (
    <Moment id="wheels" title="Turn one wheel" text="Let go, and the rest run home. The orange one waits for you." ground={PAPER} said={said} onReset={() => yard.current?.reset()}>
      <div ref={box} className={css.box}>
        <canvas aria-hidden="true" />
        {Array.from({ length: 9 }, (_, i) => <i key={i} className={css.hit} hidden onPointerDown={grab} />)}
        <button type="button" className={css.hit} aria-label="The wheels. Turn them with the arrow keys and they run home" onPointerDown={grab} onKeyDown={keys(false)} onClick={press(false)} />
        <button type="button" className={css.hit} aria-label="The orange wheel. Turn it with the arrow keys until it fits" onPointerDown={grab} onKeyDown={keys(true)} onClick={press(true)} />
      </div>
    </Moment>
  );
}
