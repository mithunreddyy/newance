'use client';
import { useEffect, useRef, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { arrow, drag } from '@/components/drag';
import { Moment } from '@/scenes/Moment';
import { cover, settled, splash, step, still, type Water } from './water';
import css from './Ripple.module.css';

const REST = 0.3, LOOKS = 40, WIDEST = 0.543; // the widest “a”, in ems
/** All three axes are set each time, so the browser never changes one behind our back. */
const looks = Array.from({ length: LOOKS + 1 }, (_, i) => `"wght" ${Math.round(200 + (600 * i) / LOOKS)}, "wdth" ${(75 + (25 * i) / LOOKS).toFixed(1)}, "opsz" 96`);
const keep = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ease = (k: number) => (k < 0.5 ? 8 * k ** 4 : 1 - (2 - 2 * k) ** 4 / 2);

type Pond = { at: () => [number, number]; tow: (x: number, y: number) => void; drop: (x: number, y: number) => void; ring: () => void; hush: () => void; unit: () => [number, number]; reset: () => void };

/** A field of letters that behaves like water. It moves once when you reach it, and stops when it settles. */
export function Ripple() {
  const field = useRef<HTMLDivElement>(null), stone = useRef<HTMLButtonElement>(null), said = useRef<HTMLParagraphElement>(null), pond = useRef<Pond>(null);

  useEffect(() => {
    const box = field.current!, rock = stone.current!, calm = matchMedia('(prefers-reduced-motion: reduce)');
    let W = 0, H = 0, w = 1, h = 1, size = 80, water: Water = still(0, 0), at: [number, number] = [0, 0], letters: HTMLElement[] = [], shown: number[] = [];
    let loop = 0, intro = 0, last = 0, spare = 0;
    const moved = new Set<number>(), say = (t: string) => { if (said.current && said.current.textContent !== t) said.current.textContent = t; };

    const paint = () => letters.forEach((el, i) => {
      const look = Math.round(keep(REST + water.height[i] * 1.5, 0, 1) * LOOKS);
      if (look === shown[i]) return;
      shown[i] = look; el.style.fontVariationSettings = looks[look];
      if (Math.abs(look / LOOKS - REST) > 0.08) moved.add(i);
    });
    const place = () => {
      cover(water, (x, y) => Math.hypot(x * w - at[0], y * h - at[1]) < size / 2);
      rock.style.transform = `translate(${at[0] - size / 2}px, ${at[1] - size / 2}px)`;
    };
    const tick = (t: number) => {
      spare = Math.min(spare + (last ? t - last : 17), 50); last = t;
      for (; spare >= 16.6; spare -= 16.6) step(water);
      paint();
      if (!settled(water)) { loop = requestAnimationFrame(tick); return; }
      water.height.fill(0); water.speed.fill(0); paint(); loop = 0;
      if (moved.size) say(`The ripple moved ${moved.size} letters.`);
    };
    const wake = () => {
      if (calm.matches) { for (let i = 0; i < 9; i++) step(water); paint(); say(`The ripple moved ${moved.size} letters.`); return; }
      if (!loop) { last = 0; spare = 0; loop = requestAnimationFrame(tick); }
    };
    const fresh = () => { if (loop) return; moved.clear(); say(''); if (calm.matches) { water.height.fill(0); water.speed.fill(0); } };
    const hush = () => { cancelAnimationFrame(intro); intro = 0; };

    const drop = (x: number, y: number) => { fresh(); splash(water, x / w, y / h, -1.5); wake(); };
    const ring = () => { fresh(); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) splash(water, (at[0] + x * size * 0.6) / w, (at[1] + y * size * 0.6) / h, 0.9, 1); wake(); };
    /** The stone piles water up in front of it and leaves a hollow behind. */
    const tow = (x: number, y: number) => {
      const from = at; at = [keep(x, size / 2, W - size / 2), keep(y, size / 2, H - size / 2)];
      const dx = at[0] - from[0], dy = at[1] - from[1], far = Math.hypot(dx, dy);
      if (!far) return;
      fresh(); place();
      const force = Math.min(1.5, (far / w) * 1.15), k = (size * 0.62) / far;
      splash(water, (at[0] + dx * k) / w, (at[1] + dy * k) / h, force, 1.1); splash(water, (at[0] - dx * k) / w, (at[1] - dy * k) / h, -force, 1.1);
      wake();
    };
    const reset = () => {
      hush(); cancelAnimationFrame(loop); loop = 0; moved.clear(); say('');
      water.height.fill(0); water.speed.fill(0);
      at = [W * 0.3, H * 0.52]; place(); paint();
      if (calm.matches) { splash(water, water.across * 0.68, water.down * 0.42, -1.5); for (let i = 0; i < 9; i++) step(water); paint(); moved.clear(); }
    };
    const lay = () => {
      if (box.clientWidth === W && box.clientHeight === H) return;
      W = box.clientWidth; H = box.clientHeight; if (!W || !H) return;
      const pitch = keep(Math.sqrt((W * H) / 460), 25, 60);
      water = still(Math.round(W / pitch), Math.round(H / (pitch * 1.02))); w = W / water.across; h = H / water.down; size = Math.max(56, pitch * 2); shown = [];
      box.style.fontSize = `${Math.min((w * 1.12) / WIDEST, h * 1.6)}px`; rock.style.width = rock.style.height = `${size}px`;
      letters = water.height.map((_, i) => { const el = document.createElement('span'); el.textContent = 'a'; el.style.cssText = `left:${(i % water.across) * w}px;top:${Math.floor(i / water.across) * h}px;width:${w}px;height:${h}px`; return el; });
      box.replaceChildren(...letters); reset();
    };
    pond.current = { at: () => at, tow, drop, ring, hush, unit: () => [w, h], reset };
    lay();
    const sized = new ResizeObserver(() => requestAnimationFrame(lay)); sized.observe(box);
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect(); if (calm.matches || loop) return;
      const [x, y] = at; let from = 0;
      const show = (t: number) => { from ||= t; const k = Math.min(1, (t - from) / 1100), q = ease(k); tow(x + (W * 0.72 - x) * q, y + (H * 0.4 - y) * q); intro = k < 1 ? requestAnimationFrame(show) : 0; };
      intro = requestAnimationFrame(show);
    }, { threshold: 0.6 });
    seen.observe(box);
    return () => { hush(); cancelAnimationFrame(loop); sized.disconnect(); seen.disconnect(); box.replaceChildren(); };
  }, []);

  const grab = (e: PointerEvent<HTMLElement>) => { const p = pond.current; if (!p) return; p.hush(); const [x, y] = p.at(); drag(e, (dx, dy) => p.tow(x + dx, y + dy), () => {}); };
  const nudge = (e: KeyboardEvent) => { const p = pond.current, to = arrow(e); if (!p || !to) return; p.hush(); const [x, y] = p.at(), [w, h] = p.unit(); p.tow(x + to[0] * w * 0.8, y + to[1] * h * 0.8); };
  const press = (e: MouseEvent<HTMLElement>) => { const p = pond.current; if (!p) return; const r = e.currentTarget.getBoundingClientRect(); p.hush(); p.drop(e.clientX - r.left, e.clientY - r.top); };

  return (
    <Moment id="ripple" title="Move one thing" text="Drag the stone, or press anywhere." ground="#d9d7cd" form="wall-tan" said={said} onReset={() => pond.current?.reset()}>
      <div ref={field} className={css.field} aria-hidden="true" onClick={press} />
      <button ref={stone} type="button" className={css.stone} aria-label="The stone. Press it to make a ripple, or move it with the arrow keys" onPointerDown={grab} onKeyDown={nudge} onClick={() => { pond.current?.hush(); pond.current?.ring(); }} />
    </Moment>
  );
}
