'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { createStage, type Place, type StageEngine } from './engine';
import { board, formOf, useFont } from './forms';
import css from './Stage.module.css';

/** The right half of the page, out to the same edge as the bar. */
const beside = (): Place => {
  const W = innerWidth, edge = Math.max(Math.min(Math.max(18, W * 0.034), 56), (W - 1600) / 2), w = 0.5 - edge / W;
  return { x: w, y: -0.05, w, h: 0.8 };
};

/** The whole screen between the header and the foot of a room. */
const phoneRoomTop = 76;
const room = (tall: number, phone: boolean): Place => {
  const W = innerWidth, top = phone ? phoneRoomTop : 84, foot = phone ? 310 : 76, h = innerHeight - top - foot, edge = Math.max(Math.min(Math.max(18, W * 0.034), 56), (W - 1600) / 2);
  return { x: 0, y: 1 - (2 * top + h) / tall, w: (1 - (2 * edge) / W) / 0.94, h: h / tall / 0.94 };
};

// Without WebGL the same boards are painted flat, back to front.
function flat(canvas: HTMLCanvasElement, name: string, p: Place) {
  const g = canvas.getContext('2d'), f = formOf(name); if (!g) return;
  const W = (canvas.width = innerWidth), H = (canvas.height = canvas.clientHeight), k = Math.min((W * p.w) / f.w, (H * p.h) / f.h) * 0.94;
  g.fillStyle = f.ground; g.fillRect(0, 0, W, H); g.translate(W * (0.5 + p.x / 2) - (f.w * k) / 2, H * (0.5 - p.y / 2) - (f.h * k) / 2); g.scale(k, k);
  [...f.boards].sort((a, b) => a.z - b.z).forEach((b) => { g.save(); g.translate(b.x, b.y); board(g, b, true); g.restore(); });
}

let engine: StageEngine | null = null;
export const replayService = () => engine?.assemble();
export const walk = () => engine?.walk();
/** Sets the hour the room is lit for. Null goes back to the visitor’s own time. */
export const setHour = (h: number | null) => engine?.hour(h);
let now = ''; const told = new Set<() => void>();
const tell = (name: string) => { if (name !== now) { now = name; told.forEach((f) => f()); } };
/** The picture you are looking at. Empty once you have scrolled past it. */
export const useNow = () => useSyncExternalStore((f) => { told.add(f); return () => told.delete(f); }, () => now, () => '');
let again: (() => void) | undefined;
/** Call after changing a data-form without scrolling. */
export const look = () => again?.();

/**
 * One canvas behind every page. It reads the page instead of being told: whichever [data-form] element is
 * at the middle of the screen, pointed at or focused is the picture the boards make.
 */
function Wall() {
  const canvas = useRef<HTMLCanvasElement>(null), read = useRef<() => void>(undefined), path = usePathname();

  useEffect(() => {
    let c = canvas.current!, over: HTMLElement | null = null, shown: Element | null = null, queued = 0, placed = false;
    const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)');
    const start = () => { engine = createStage(c, { calm: calm.matches, onGround: (g, dark) => { root.style.setProperty('--ground', g); root.toggleAttribute('data-dark', dark); } }); };
    let ready = false, gone = false;
    const family = getComputedStyle(root).getPropertyValue('--bricolage') || getComputedStyle(document.body).fontFamily;
    Promise.all([500, 700].map((w) => document.fonts.load(`${w} 20px ${family}`))).catch(() => {}).then(() => { if (gone) return; ready = true; useFont(family); start(); ask(); });
    let painted: (Place & { name: string }) | undefined;
    const update = () => {
      queued = 0; if (!ready) return;
      const phone = innerWidth <= 1100 && innerWidth <= innerHeight, mid = innerHeight / 2, tall = c.clientHeight, all = [...document.querySelectorAll<HTMLElement>('[data-form]:not([data-row])')];
      const here = all.filter(e => {
        const r = e.getBoundingClientRect();
        // On Home, keep the headline until it clears the header. The drawing
        // has its own print, so the first room can enter at the bottom edge.
        if (e.hasAttribute('data-line')) {
          const headline = e.previousElementSibling?.querySelector('[data-spot]');
          return r.height && (!headline || headline.getBoundingClientRect().bottom <= (phone ? 62 : 84));
        }
        if (e.hasAttribute('data-entry')) return r.height && r.top <= (phone ? innerHeight : innerHeight * 0.85);
        return r.height && r.top <= (phone ? innerHeight * 0.66 : mid);
      }).pop();
      const el = here ?? all.find((e) => e.offsetHeight);
      if (!el) return;
      if (!over?.isConnected || !el.contains(over)) over = null;
      const changed = el !== shown, name = (phone && el.dataset.tall) || (over ?? el).dataset.form!, spot = el.querySelector<HTMLElement>('[data-spot]');
      const r = el.getBoundingClientRect(), inPage = !!spot?.offsetHeight;
      tell(r.bottom > innerHeight * 0.3 ? name.replace(/^.*\//, '') : '');
      let p = 'room' in el.dataset ? room(tall, phone) : beside();
      if (inPage) { // the picture has its own space in the page, and scrolls with it
        const s = spot.getBoundingClientRect(), y = s.top - r.top + s.height / 2;
        p = { x: ((s.left + s.width / 2) / innerWidth) * 2 - 1, y: 1 - (2 * y) / tall, w: s.width / innerWidth, h: s.height / tall };
      }
      const enters = 'room' in el.dataset && !el.previousElementSibling?.matches('[data-room]') && r.top > 0; // the first room comes in with the page, under what is still above it
      // Reserve header space only as the room approaches the top.
      const inset = enters && el.hasAttribute('data-entry') ? Math.min(r.top, phone ? phoneRoomTop : 84) : 0;
      const away = inPage || enters ? inset - r.top : el.nextElementSibling ? 0 : Math.max(0, innerHeight - r.bottom);
      // Across a solid sample, the boards enter in their own space instead
      // of travelling from the previous picture several screens away.
      const handoff = changed && !!shown && (shown.hasAttribute('data-line') ||
        el.hasAttribute('data-line') || (inPage && el.hasAttribute('data-entry')));
      if (changed) { all.forEach((e) => e.toggleAttribute('data-active', e === el)); shown = el; }
      el.querySelectorAll<HTMLElement>('[data-row]').forEach((e) => e.toggleAttribute('data-active', e.dataset.form === name));
      if (engine) {
        const opening = changed && el.hasAttribute('data-service-scene') && r.top >= -2;
        engine.place(p, !placed || handoff || opening);
        engine.lift((2 / tall) * away, (inPage || enters) && changed && placed && !handoff && !opening);
        placed = true;
        engine.go(name, handoff || opening);
        if (opening) engine.assemble(true);
        // Lined up while its scene is centred, or its own space is. The first one is lined up before you scroll.
        const off = 'first' in el.dataset ? Math.min(0, r.top) : inPage ? r.top + tall * (0.5 - p.y / 2) - innerHeight * 0.42 : r.top + r.height / 2 - mid;
        // A room opens less, so its name can be read wherever you stop. Less again on a phone, where the letters are half the size and hang just as far apart.
        engine.sweep(el.querySelector('form[data-solid]') || over ? 0 : Math.max(-0.7, Math.min(0.7, (off / innerHeight) * ('room' in el.dataset ? (phone ? 0.1 : 0.2) : 1))));
      } else {
        // A pinned picture stays identical through many scroll events.
        const y = p.y + (2 * away) / tall;
        if (!painted || painted.name !== name || painted.x !== p.x || painted.y !== y ||
            painted.w !== p.w || painted.h !== p.h || c.width !== innerWidth || c.height !== tall) {
          painted = { ...p, name, y };
          flat(c, name, painted);
          const form = formOf(name);
          root.style.setProperty('--ground', form.ground);
          root.toggleAttribute('data-dark', !!form.dark);
        }
      }
      const mode = engine ? (calm.matches ? 'calm' : 'on') : 'flat';
      if (root.dataset.stage !== mode) root.dataset.stage = mode;
    };
    const ask = () => { queued ||= requestAnimationFrame(update); };
    again = ask;
    read.current = () => { over = null; shown = null; ask(); };
    // The last row you touched stays built until you leave its section.
    const hold = (e: Event) => { const t = (e.target as Element).closest?.<HTMLElement>('[data-row]') ?? null; if (t && t !== over) { over = t; ask(); } };
    // The canvas is taller than the window while a phone shows its address bar.
    const point = (e: PointerEvent) => engine?.point((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / c.clientHeight) * 2);
    const move = (e: PointerEvent) => { if (e.pointerType === 'mouse') point(e); };
    let down: PointerEvent | null = null;
    // A mouse walks round on the press. A finger might be scrolling, so wait for a tap.
    const press = (e: PointerEvent) => {
      const mouse = e.pointerType === 'mouse', from = down;
      if (e.type === 'pointerdown') { down = e; if (!mouse) return; }
      else { down = null; if (mouse || !from || Math.hypot(e.clientX - from.clientX, e.clientY - from.clientY) > 10) return; }
      if (e.button || (e.target as Element).closest('a, button, input, select, textarea, label, summary, [data-solid]') || !(e.target as Element).closest('[data-form]')) return;
      engine?.walk();
    };
    const leave = () => engine?.point(9, 9);
    const lost = (e: Event) => { e.preventDefault(); engine?.destroy(); engine = null; };
    const back = () => { start(); placed = false; ask(); };
    const calmer = () => { engine?.destroy(); start(); placed = false; ask(); };
    const on: [EventTarget, string, EventListener][] = [[window, 'scroll', ask], [window, 'resize', ask], [document, 'pointerover', hold], [document, 'focusin', hold], [window, 'pointermove', move as EventListener], [window, 'pointerdown', press as EventListener], [window, 'pointerup', press as EventListener], [window, 'pointercancel', () => { down = null; }], [root, 'pointerleave', leave], [c, 'webglcontextlost', lost], [c, 'webglcontextrestored', back], [calm, 'change', calmer]];
    on.forEach(([t, n, f]) => t.addEventListener(n, f, { passive: n !== 'webglcontextlost' }));
    ask();
    return () => { gone = true; on.forEach(([t, n, f]) => t.removeEventListener(n, f)); cancelAnimationFrame(queued); engine?.destroy(); engine = null; again = undefined; };
  }, []);

  useEffect(() => { read.current?.(); }, [path]);
  return <canvas ref={canvas} className={css.stage} aria-hidden="true" />;
}

/** A full-size app covers the whole screen, so nothing is drawn behind it. */
export function Stage() { return usePathname().startsWith('/apps/') ? null : <Wall />; }
