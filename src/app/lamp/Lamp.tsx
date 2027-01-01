'use client';
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { arrow, drag } from '@/components/drag';
import { useChoice } from '@/app/studio/table/session';
import { glide } from '@/scenes/glide';
import { cast, cut, hang, type Point } from './light';
import css from './Lamp.module.css';

const ours = 'newance', papers = ['#f3f1ea', '#ccd5cf', '#d9cdbd', '#7f978a', '#cdb89c', '#a9bcb0'];
/** Shares of the wall, so the spot is in the same place on every screen. */
const spot = { x: 0.42, y: 0.88 }, off = { x: 0.78, y: 0.72 };
type Bit = { at: Point; w: number; h: number; depth: number; hot: boolean; ink: HTMLCanvasElement; paper: HTMLCanvasElement; edge: HTMLCanvasElement };

/** Loose scraps of paper in front of a wall. With the lamp in one place their shadows make a word. */
export function Lamp() {
  const section = useRef<HTMLElement>(null), wall = useRef<HTMLCanvasElement>(null), bulb = useRef<HTMLButtonElement>(null);
  const at = useRef<Point>(off), size = useRef({ w: 1, h: 1, k: 1 }), bits = useRef<Bit[]>([]), shade = useRef<HTMLCanvasElement>(null), stop = useRef(() => {});
  const [word, setWord] = useChoice('own'), [say, setSay] = useState<'' | 'near' | 'reads'>(''), latest = useRef(word);
  latest.current = word;

  const draw = () => {
    const g = wall.current?.getContext('2d'), dark = shade.current?.getContext('2d'), { w, h, k } = size.current;
    if (!g || !dark) return;
    const lamp = { x: at.current.x * w, y: at.current.y * h }, far = Math.hypot(lamp.x - spot.x * w, lamp.y - spot.y * h);
    g.setTransform(k, 0, 0, k, 0, 0);
    const glow = g.createRadialGradient(lamp.x, lamp.y, 0, lamp.x, lamp.y, Math.max(w, h) * 0.95);
    for (const [s, c] of [[0, '#ffe2a6'], [0.16, '#e2bd7e'], [0.45, '#9a8c68'], [0.78, '#46544a'], [1, '#1d2925']] as const) glow.addColorStop(s, c);
    g.fillStyle = glow; g.fillRect(0, 0, w, h);
    // The ceiling stays dark, so the heading can be read wherever the lamp is.
    const top = g.createLinearGradient(0, 0, 0, h * 0.36);
    for (const [s, c] of [[0, '#111a16'], [0.55, '#111a16c8'], [1, '#111a1600']] as const) top.addColorStop(s, c);
    g.fillStyle = top; g.fillRect(0, 0, w, h * 0.36);
    // Shadows join before they fall on the wall, so two that overlap are no darker than one.
    dark.setTransform(k, 0, 0, k, 0, 0); dark.clearRect(0, 0, w, h);
    for (const b of bits.current) {
      const s = cast(b.at, b.depth, lamp);
      dark.drawImage(b.ink, s.x, s.y, b.w, b.h); dark.drawImage(b.ink, s.x + 0.8, s.y + 0.8, b.w, b.h);
    }
    g.globalAlpha = 0.86; g.drawImage(shade.current!, 0, 0, w, h); g.globalAlpha = 1;
    for (const b of bits.current) {
      const { x, y } = b.at, bw = b.w * b.depth, bh = b.h * b.depth;
      g.drawImage(b.edge, x + (x - lamp.x) * 0.02, y + (y - lamp.y) * 0.02 + 2, bw, bh); g.drawImage(b.paper, x, y, bw, bh);
    }
    g.strokeStyle = '#101815'; g.lineWidth = 2; g.beginPath(); g.moveTo(lamp.x, lamp.y + 28); g.quadraticCurveTo(lamp.x - 20, h * 0.98, w * 0.5, h + 10); g.stroke();
    Object.assign(bulb.current!.style, { left: `${lamp.x}px`, top: `${lamp.y}px` });
    setSay(far < 7 ? 'reads' : far < w * 0.09 ? 'near' : '');
  };

  const build = () => {
    const canvas = wall.current;
    if (!canvas) return;
    const w = canvas.clientWidth, h = canvas.clientHeight, k = Math.min(2, devicePixelRatio || 1), family = getComputedStyle(canvas).fontFamily;
    size.current = { w, h, k };
    shade.current ??= document.createElement('canvas');
    for (const c of [canvas, shade.current]) { c.width = w * k; c.height = h * k; }
    const text = latest.current.trim(), phone = w < 800, pen = document.createElement('canvas').getContext('2d')!;
    const type = (g: CanvasRenderingContext2D, px: number) => { g.font = `700 ${px}px ${family}`; g.letterSpacing = `${-0.03 * px}px`; };
    type(pen, 100);
    const long = pen.measureText(text).width || 1, px = Math.min(100 * w * 0.86 / long, h * (phone ? 0.24 : 0.36)), wide = long * px / 100, left = (w - wide) / 2, base = h * (phone ? 0.46 : 0.57);
    const scraps = cut(text, { left: left - 8, right: left + wide + 8, top: base - px * 0.9, bottom: base + px * 0.3 }, phone ? 0.36 : 0.26, phone ? 0.66 : 0.52);
    bits.current = scraps.map(({ shape, depth, hot }, n) => {
      const x = Math.min(...shape.map((p) => p.x)) - 2, y = Math.min(...shape.map((p) => p.y)) - 2, bw = Math.max(...shape.map((p) => p.x)) + 2 - x, bh = Math.max(...shape.map((p) => p.y)) + 2 - y;
      const make = (colour: string) => {
        const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(bw * k)); c.height = Math.max(1, Math.ceil(bh * k));
        const g = c.getContext('2d')!; g.scale(c.width / bw, c.height / bh); g.translate(-x, -y);
        g.beginPath(); shape.forEach((p) => g.lineTo(p.x, p.y)); g.closePath(); g.clip();
        type(g, px); g.fillStyle = colour; g.fillText(text, left, base);
        return c;
      };
      return { at: hang({ x, y }, depth, { x: spot.x * w, y: spot.y * h }), w: bw, h: bh, depth, hot, ink: make('#0a110e'), paper: make(hot ? '#ee6038' : papers[(n * 5 + (n >> 1)) % 6]), edge: make('#0008') };
    }).sort((a, b) => Number(a.hot) - Number(b.hot) || b.depth - a.depth);
    draw();
  };

  const put = (x: number, y: number) => {
    const { w, h } = size.current, p = { x: Math.max(0.04, Math.min(0.96, x)), y: Math.max(0.36, Math.min(0.93, y)) };
    at.current = Math.hypot((p.x - spot.x) * w, (p.y - spot.y) * h) < 16 ? spot : p; // it settles into the spot once you are close
    draw();
  };
  const go = (to: Point) => { stop.current(); const a = at.current; stop.current = glide(1500, (k) => { at.current = k === 1 ? to : { x: a.x + (to.x - a.x) * k, y: a.y + (to.y - a.y) * k }; draw(); }); };

  useEffect(() => {
    let gone = false, seen: IntersectionObserver | undefined;
    const size = new ResizeObserver(build);
    document.fonts.load(`700 40px ${getComputedStyle(wall.current!).fontFamily}`).catch(() => {}).then(() => {
      if (gone) return;
      size.observe(wall.current!);
      // It finds the spot once when you reach it. After that the lamp is yours.
      seen = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; seen!.disconnect(); if (at.current === off) go(spot); }, { threshold: 0.4 });
      seen.observe(section.current!);
    });
    return () => { gone = true; size.disconnect(); seen?.disconnect(); stop.current(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // The word can change elsewhere on the page, so cutting waits for a pause in the typing.
  useEffect(() => { const t = setTimeout(build, 180); return () => clearTimeout(t); }, [word]); // eslint-disable-line react-hooks/exhaustive-deps

  const hold = (e: PointerEvent<HTMLButtonElement>) => { stop.current(); const a = at.current, { w, h } = size.current; drag(e, (dx, dy) => put(a.x + dx / w, a.y + dy / h), () => {}); };
  const nudge = (e: KeyboardEvent) => {
    const to = arrow(e);
    if (!to) return;
    stop.current();
    const by = e.shiftKey ? 40 : 12, { w, h } = size.current, away = Math.hypot((at.current.x - spot.x) * w, (at.current.y - spot.y) * h);
    if (away < 1) { at.current = { x: spot.x + to[0] * 20 / w, y: spot.y + to[1] * 20 / h }; draw(); return; } // out of the spot, past where it settles
    put(at.current.x + to[0] * by / w, at.current.y + to[1] * by / h);
  };
  const point = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType !== 'mouse' || e.button) return;
    const r = e.currentTarget.getBoundingClientRect();
    go({ x: Math.max(0.04, Math.min(0.96, (e.clientX - r.left) / r.width)), y: Math.max(0.36, Math.min(0.93, (e.clientY - r.top) / r.height)) });
  };
  const text = word.trim();

  return <section ref={section} className={css.lamp} data-solid aria-labelledby="lamp-title">
    <div className={css.room}>
      <canvas ref={wall} aria-hidden="true" onPointerDown={point} />
      <div className={css.say}>
        <h2 id="lamp-title">Move the lamp</h2>
        <p>Scraps of paper hang in front of a wall. From one spot, their shadows make a word.</p>
      </div>
      <button ref={bulb} type="button" className={css.bulb} onPointerDown={hold} onKeyDown={nudge} aria-label="Lamp. Drag it, or use the arrow keys.">
        <svg viewBox="-38 -38 76 76" aria-hidden="true"><circle r="34" fill="#ffe9b8" opacity=".22" /><path d="M0-21a17 17 0 0 1 10 31v6h-20v-6a17 17 0 0 1 10-31z" fill="#fff6dc" /><path d="M-9 19h18v4h-18zM-7 26h14v4h-14z" fill="#cdb89c" /></svg>
      </button>
    </div>
    <div className={css.foot}>
      <label>Cut another word<input value={word} maxLength={10} autoComplete="off" spellCheck={false} onChange={(e) => setWord(e.target.value)} /></label>
      <p role="status">{!text ? 'Type a word and it gets cut up.' : say === 'reads' ? 'It reads. Only the light moved.' : say === 'near' ? 'Nearly. A little more.' : 'One spot makes this a word.'}</p>
      <div>
        {word !== ours && <button type="button" className="btn" onClick={() => setWord(ours)}>Put newance back</button>}
        <button type="button" className="btn" disabled={!text} onClick={() => go(say === 'reads' ? off : spot)}>{say === 'reads' ? 'Move it away' : 'Show me the spot'}</button>
      </div>
    </div>
  </section>;
}
