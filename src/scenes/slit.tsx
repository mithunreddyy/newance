'use client';
import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { arrow, drag } from '@/components/drag';
import { ends, outline, type Font, type Loops } from '@/demos/letters';
import { bounce, DRAWINGS, fastest, glide, lean, moment, shown, swell } from '@/demos/slit/logic';
import { calm, once, sized, trace } from './canvas';
import { Moment } from './Moment';
import css from './slit.module.css';

const PITCH = 12, STEPS = 24, BONE = '#f3f1ea', FLAME = '#ee6038';
type Rail = { grab: (e: PointerEvent<HTMLElement>) => void; nudge: (by: number) => void; reset: () => void };

/** Animation from before there were screens. The print holds eight drawings at once, and the film shows one of them at a time. */
export default function Slit() {
  const box = useRef<HTMLDivElement>(null), said = useRef<HTMLParagraphElement>(null), rail = useRef<Rail>(null);

  useEffect(() => {
    const el = box.current!, [print, view] = [...el.querySelectorAll('canvas')], film = el.querySelector<HTMLElement>('[role=slider]')!, cx = view.getContext('2d')!;
    let font: Font | undefined, W = 0, H = 0, D = 1, cycle = 160, wide = 0, lo = 0, hi = 0, s = { x: 0, v: 0 }, loop = 0, intro = 0, gone = false, base = 0;
    let looks: Record<string, { o: Loops; mid: number }[]> = {}, spots: { ch: string; x: number; y: number }[] = [], kx = 1, ky = 1;
    const say = (t: string) => { if (said.current && said.current.textContent !== t) said.current.textContent = t; };

    const word = (g: CanvasRenderingContext2D, at: number) => {
      const p = new Path2D(), dot = new Path2D();
      spots.forEach(({ ch, x, y }, i) => {
        const { o, mid } = looks[ch][Math.round(swell(at, i) * STEPS)];
        trace(p, o, (v) => x + (v - mid) * kx, (v) => y - v * ky);
        if (ch === 'ı') { const up = bounce(at), r = Math.min(kx, ky) * 96; dot.ellipse(x, y - 605 * ky - r * 0.9 - up * r * 1.15, r * (1.14 - up * 0.14), r * (0.84 + up * 0.18), 0, 0, Math.PI * 2); }
      });
      g.fillStyle = BONE; g.fill(p); g.fillStyle = FLAME; g.fill(dot);
    };
    const put = () => {
      const x = Math.round(s.x * D) / D; film.style.transform = `translateX(${x}px)`; film.ariaValueNow = `${Math.round(((s.x - lo) / (hi - lo)) * 100)}`;
      cx.setTransform(D, 0, 0, D, 0, 0); cx.fillStyle = '#26362f'; cx.fillRect(0, 0, wide, H);
      cx.save(); cx.translate(-x, 0); word(cx, moment(shown(s.x - base, cycle))); cx.restore();
    };
    const stop = () => { cancelAnimationFrame(loop); cancelAnimationFrame(intro); loop = intro = 0; s.v = 0; };
    const roll = () => { let last = 0; const go = (t: number) => { s = glide(s, last ? Math.min(40, t - last) : 16, lo, hi); last = t; put(); loop = s.v ? requestAnimationFrame(go) : 0; }; loop = requestAnimationFrame(go); };

    const lay = (w: number, h: number, d: number) => {
      const was = W ? (s.x - lo) / (hi - lo) : 0; stop(); W = w; H = h; D = d; cycle = Math.min(200, Math.max(120, w * 0.12));
      const rows = h > w * 0.8 ? ['al', 'ıve'] : ['alıve'], cell = (ch: string) => { const [a, b] = ends(looks[ch][STEPS].o.map((l) => l.filter((_, i) => i % 2 === 0))); return b - a; };
      const span = Math.max(...rows.map((r) => [...r].reduce((t, ch) => t + cell(ch), 0) + (r.length - 1) * 22)), each = h / rows.length, top = 905;
      kx = Math.min((w * 0.93) / span, (each / top) * 1.1); ky = Math.min((each * 0.96) / top, kx * 1.45);
      spots = rows.flatMap((r, j) => { let x = (w - ([...r].reduce((t, ch) => t + cell(ch), 0) + (r.length - 1) * 22) * kx) / 2; return [...r].map((ch) => { const c = cell(ch) * kx, at = { ch, x: x + c / 2, y: each * (j + 1) - (each - top * ky) / 2 - 12 * ky }; x += c + 22 * kx; return at; }); });
      // The print: eight drawings, a strip each, laid side by side again and again.
      print.width = w * d; print.height = h * d; const g = print.getContext('2d')!, a = lean(PITCH, cycle), one = Object.assign(document.createElement('canvas'), { width: w * d, height: h * d }), q = one.getContext('2d')!, far = Math.hypot(w, h);
      for (let f = 0; f < DRAWINGS; f++) {
        q.setTransform(d, 0, 0, d, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w, h); word(q, moment(f));
        q.globalCompositeOperation = 'destination-in'; q.rotate(-a); q.beginPath(); for (let y = Math.floor(-far / PITCH) * PITCH; y < far * 2; y += PITCH) q.rect(-far, y + (f * PITCH) / DRAWINGS, far * 3, PITCH / DRAWINGS); q.fill();
        g.drawImage(one, 0, 0);
      }
      wide = Math.round(w * (h > w * 0.8 ? 0.72 : 0.6)); film.style.width = `${wide}px`; view.width = wide * d; view.height = h * d;
      film.style.setProperty('--lean', `${180 - (a * 180) / Math.PI}deg`);
      lo = -wide * 0.25; hi = w - wide * 0.75; base = w * 0.03; s = { x: was ? lo + was * (hi - lo) : base, v: 0 }; put();
    };

    rail.current = {
      grab: (e) => {
        if (!font || e.button || !e.isPrimary) return;
        stop(); const from = s.x, b = e.currentTarget; let seen: [number, number][] = [], cancelled = false; b.dataset.held = '';
        const off = (n: Event) => { if ((n as globalThis.PointerEvent).pointerId === e.pointerId) cancelled = true; }; b.addEventListener('pointercancel', off, { once: true, capture: true });
        drag(e, (dx) => { s.x = Math.min(hi, Math.max(lo, from + dx)); const t = performance.now(); seen = [...seen.filter((k) => t - k[0] < 90), [t, s.x]]; put(); }, () => {
          b.removeEventListener('pointercancel', off, { capture: true }); delete b.dataset.held;
          if (cancelled) { s.x = from; put(); return; }
          if (seen.length > 1 && !calm() && performance.now() - seen[seen.length - 1][0] < 60) { const [t0, x0] = seen[0], [t1, x1] = seen[seen.length - 1]; s.v = Math.max(-fastest(cycle), Math.min(fastest(cycle), (x1 - x0) / Math.max(8, t1 - t0))); if (Math.abs(s.v) > 0.02) roll(); }
          if (Math.abs(s.x - from) > 4) say('The letters swell and the dot bounces as the film passes over them.');
        });
      },
      nudge: (by) => { if (!font) return; stop(); s.x = Math.min(hi, Math.max(lo, s.x + (by * cycle) / DRAWINGS)); put(); },
      reset: () => { if (!font) return; stop(); s.x = base; put(); say('The film is back where it started.'); },
    };

    let quit = () => {}, unseen = () => {};
    import('@/demos/slit/letters.json').then((m) => {
      if (gone) return; font = m.default as unknown as Font;
      looks = Object.fromEntries(Object.entries(font).map(([ch, g]) => [ch, Array.from({ length: STEPS + 1 }, (_, i) => { const o = outline(g, i / STEPS, 0.35 + (2.65 * i) / STEPS), [a, b] = ends(o.map((l) => l.filter((_, k) => k % 2 === 0))); return { o, mid: (a + b) / 2 }; })]));
      quit = sized(el, lay);
      unseen = once(el, () => { if (calm() || loop || s.x !== base) return; const to = Math.min(hi, W * 0.24); let t0 = 0; const go = (t: number) => { t0 ||= t; const k = Math.min(1, (t - t0) / 2600); s.x = base + (to - base) * (1 - (1 - k) ** 2.2); put(); intro = k < 1 ? requestAnimationFrame(go) : 0; }; intro = requestAnimationFrame(go); });
    });
    return () => { gone = true; stop(); quit(); unseen(); };
  }, []);

  const keys = (e: KeyboardEvent) => { const to = arrow(e); if (to) rail.current?.nudge(to[0] || -to[1]); };
  return (
    <Moment id="slit" title="Slide the film" text="One print holds eight drawings. The film shows them one by one." ground="#1d2925" dark said={said} onReset={() => rail.current?.reset()}>
      <div ref={box} className={css.box}>
        <canvas className={css.print} aria-hidden="true" />
        <div className={css.film} role="slider" tabIndex={0} aria-label="The film" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0} onPointerDown={(e) => rail.current?.grab(e)} onKeyDown={keys}><canvas aria-hidden="true" /></div>
      </div>
    </Moment>
  );
}
