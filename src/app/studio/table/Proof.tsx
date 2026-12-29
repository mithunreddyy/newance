'use client';
import { useEffect, useRef } from 'react';
import type { Line } from '@/stage/line';
import { services } from '@/data/services';
import { initial, inks, phoneButton, plan, type Project } from './project';
import { useStudio } from './session';

const paper = '#fdfcf6', ink = '#18211d', tan = '#d9cdbd', sage = '#ccd5cf';
export const titles = ['The box', 'The pitch', 'Type & colour', 'Opening frames', 'The site', 'The editor', 'The order', 'The phone', 'The button', 'Stock', 'The reply', 'The receipt'];
type Pen = CanvasRenderingContext2D;
export const lampMark = 'M0 70L32 2H108L140 70H0M70 4V70';
export function sign(g: Pen, line: Line | null, x: number, y: number, w: number, h: number, colour: string) {
  g.save();
  const scale = line ? Math.min(w / (line.w || 1), h / (line.h || 1)) : Math.min(w / 140, h / 72);
  g.translate(x + (w - (line?.w ?? 140) * scale) / 2, y + (h - (line?.h ?? 72) * scale) / 2);
  g.scale(scale, scale);
  g.strokeStyle = colour; g.lineWidth = Math.min(w, h) * 0.09 / scale; g.lineJoin = g.lineCap = 'round';
  g.stroke(new Path2D(line?.d ?? lampMark));
  g.restore();
}

// The same artwork is used on the table, in the brief and on the large print.
function paint(g: Pen, slug: string, p: Project, line: Line | null) {
  const q = plan(p), colour = inks[p.ink], fg = p.ink === 'Mist' ? ink : paper;
  const box = (x: number, y: number, w: number, h: number, fill: string, r = 0) => {
    g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
  };
  const type = (s: string, x: number, y: number, size: number, c = ink, width = 520) => {
    g.font = '600 ' + size + 'px ' + getComputedStyle(document.body).fontFamily;
    g.fillStyle = c; g.fillText(s, x, y, width);
  };
  const lamp = (x: number, y: number, scale: number, c: string) => {
    g.save(); g.translate(x, y); g.scale(scale, scale);
    box(-6, 80, 12, 146, c); box(-65, 218, 130, 12, c, 6);
    g.fillStyle = c; g.fill(new Path2D('M-64 0H64L112 105H-112Z'));
    sign(g, line, -43, 25, 86, 52, c === paper ? ink : paper);
    g.restore();
  };
  const order = q.quantity + (q.quantity === 1 ? ' lamp' : ' lamps');
  switch (slug) {
    case 'brand-identity':
      box(91, 12, 420, 392, tan, 6); box(91, 12, 420, 60, '#cdb89c', 6);
      box(250, 12, 102, 60, colour); sign(g, line, 165, 110, 270, 146, ink);
      type(q.name, 130, 363, 58, ink, 340); break;
    case 'pitch-deck':
      box(0, 0, 600, 420, colour, 16); type(q.name, 32, 58, 28, fg);
      type(p.hotels ? 'A light for' : 'One light.', 28, 194, 72, fg, 310);
      type(p.hotels ? 'every room.' : 'One chair.', 28, 262, 72, fg, 310);
      lamp(476, 92, 1, fg); type(q.audience + '   /   ' + order, 32, 382, 26, fg); break;
    case 'design-system':
      box(0, 0, 600, 420, paper, 18); type('Aa', 22, 208, p.size * 5.3, ink, 300);
      sign(g, line, 360, 43, 200, 140, ink);
      [colour, tan, sage].forEach((c, i) => box(28 + 185 * i, 250, 170, 140, c, p.radius)); break;
    case 'animation':
      box(0, 36, 600, 348, ink, 12);
      for (let i = 0; i < 12; i++) { box(10 + i * 50, 48, 29, 16, tan, 3); box(10 + i * 50, 356, 29, 16, tan, 3); }
      [0.45, 0.7, 1].forEach((k, i) => { box(10 + 196 * i, 78, 188, 264, i === 2 ? tan : sage); lamp(104 + i * 196, 320 - 185 * k, k * 0.8, ink); }); break;
    case 'website':
    case 'framer-webflow': {
      const editor = slug === 'framer-webflow' || p.features.includes('Editor');
      box(0, 0, 600, 420, paper, 18); box(0, 0, 600, 60, sage, 15);
      if (line || p.features.includes('Existing brand')) sign(g, line, 20, 12, 60, 34, ink);
      type(q.name, line || p.features.includes('Existing brand') ? 95 : 25, 41, 30, ink, 295); type(editor ? 'Edit page' : p.pages + ' / ' + p.pages, 420, 40, 25);
      type(p.hotels ? 'Room by' : 'Light for', 24, 166, 67, ink, 284); type(p.hotels ? 'room.' : 'one chair.', 24, 230, 67, ink, 284);
      const count = p.features.includes('Catalogue') || p.hotels ? 3 : 1;
      for (let i = 0; i < count; i++) lamp(460 + (i - (count - 1) / 2) * 80, count === 1 ? 92 : 170, count === 1 ? 1.15 : 0.34, ink);
      if (slug === 'framer-webflow') {
        box(22, 256, 290, 32, sage, 6);
        type('Headline   /   Body   /   Action', 31, 279, 19, ink, 267);
      }
      box(24, 306, 304, 82, colour, p.radius); type(q.action, 24 + p.gap, 358, p.size, paper, 304 - p.gap * 2);
      if (p.features.includes('Stock connection')) type(p.stock + ' in stock', 385, 368, 26);
      break;
    }
    case 'mobile-app':
      box(153, 0, 294, 420, ink, 42); box(163, 10, 274, 400, paper, 34);
      type(q.name, 193, 58, 28, ink, 210); lamp(300, 96, 0.8, ink);
      box(p.left ? 178 : 202, 312, phoneButton.width, 70, colour, p.radius);
      type(q.action, (p.left ? 178 : 202) + p.gap, 356, p.size * phoneButton.scale, paper, phoneButton.width - 2 * p.gap); break;
    case 'design-engineering':
      box(0, 80, 600, 260, paper, 20);
      box(50, 148, 500, 124, colour, p.radius * 1.6);
      type(q.action, 50 + p.gap * 1.6, 226, p.size * 1.6, paper, 500 - 3.2 * p.gap); break;
    case 'full-stack':
      box(0, 0, 600, 420, paper, 18); type('On the shelf', 28, 66, 48);
      for (let i = 0; i < p.stock; i++) box(30 + i % 12 * 45, 103 + Math.floor(i / 12) * 60, 37, 52, i < q.quantity ? ink : sage, 4);
      type(p.stock + ' available', 30, 370, 43); break;
    case 'ai-agents':
      box(0, 0, 600, 420, sage, 20); box(28, 35, 450, 124, paper, 32);
      type('Can I buy ' + order + '?', 54, 111, 36, ink, 395);
      box(106, 187, 466, 192, colour, 32); type(q.review ? 'We have ' + p.stock + '.' : 'Yes, in stock.', 134, 261, 40, fg);
      type(q.review ? 'I’ll ask the shop.' : q.action, 134, 320, p.size, fg, 390); break;
    default: {
      const slip = slug === 'automations';
      box(50, 0, 500, 420, slip ? paper : tan, 12);
      type(q.name, 80, 66, 40, ink, 420); type(slip ? 'Payment review' : 'Order sheet', 80, 123, 26);
      box(80, 156, 440, 2, ink); type(order, 80, 214, 36); type('$' + q.total, 80, 297, 74);
      type(q.result, 80, 374, 32, ink, 438);
    }
  }
}

export function Proof({ slug, original = false }: { slug: string; original?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null), studio = useStudio();
  const job = original ? initial : studio.job, line = original ? null : studio.line;
  useEffect(() => {
    const canvas = ref.current!;
    const render = () => {
      const g = canvas.getContext('2d')!;
      const scale = canvas.clientWidth * window.devicePixelRatio > 600 ? 2 : 1;
      if (canvas.width !== 600 * scale) { canvas.width = 600 * scale; canvas.height = 420 * scale; }
      g.setTransform(scale, 0, 0, scale, 0, 0); g.clearRect(0, 0, 600, 420);
      paint(g, slug, job, line);
    };
    render();
    if (document.fonts.status === 'loading') {
      let active = true;
      document.fonts.ready.then(() => { if (active) render(); });
      return () => { active = false; };
    }
  }, [job, line, slug]);
  return <canvas ref={ref} width={600} height={420} style={{ display: 'block', width: '100%', height: 'auto' }} aria-hidden="true" />;
}

export function presentation(job: Project, line: Line | null) {
  const c = document.createElement('canvas'); c.width = 2760; c.height = 1770;
  const g = c.getContext('2d')!;
  g.fillStyle = '#e6e4dc'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = ink; g.font = '600 90px ' + getComputedStyle(document.body).fontFamily;
  g.fillText(plan(job).name, 72, 116, 1760); g.font = '500 42px ' + getComputedStyle(document.body).fontFamily;
  g.fillText('Newance   /   Studio studies', 2130, 110, 540);
  services.forEach((s, i) => {
    g.save(); g.translate(66 + i % 4 * 674, 205 + Math.floor(i / 4) * 520); paint(g, s.slug, job, line); g.restore();
  });
  return c;
}

export function download(c: HTMLCanvasElement, name: string) {
  const link = document.createElement('a'); link.href = c.toDataURL(); link.download = name + '.png'; link.click();
}
