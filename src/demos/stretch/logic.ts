export type Box = { x: number; y: number; w: number; h: number };
export type Choice = { day: string; time: number };
/** Times already gone, by day. */
export type Taken = Record<string, number[]>;

export const days = ['Tue', 'Wed', 'Thu'];
export const times = ['9:00', '10:30', '12:00', '1:30', '3:00', '4:30', '5:15', '6:00'];
export const start: { choice: Choice; taken: Taken } = { choice: { day: 'Tue', time: 5 }, taken: { Tue: [0, 2], Wed: [1, 5], Thu: [3, 4, 7] } };
export const smallest = { w: 120, h: 64 };

export const isTaken = (taken: Taken, { day, time }: Choice) => !!taken[day]?.includes(time);
/** The free time closest to the chosen one, or -1 when the day is full. */
export const nearest = (taken: Taken, { day, time }: Choice) =>
  times.map((_, i) => i).filter((i) => !isTaken(taken, { day, time: i })).sort((a, b) => Math.abs(a - time) - Math.abs(b - time))[0] ?? -1;

export type Plan = {
  name: string;
  /** Only the parts there is room for. */
  book: Box; head?: Box; view?: Box; days?: Box[]; times: (Box | undefined)[];
  /** Free times with no room here. They are counted, never dropped quietly. */
  hidden: number;
};

const GAP = 6;
/** One set of parts, laid out for any width and height. */
export function plan(w: number, h: number, choice: Choice, taken: Taken): Plan {
  const slots: (Box | undefined)[] = times.map(() => undefined);
  const free = times.map((_, i) => i).filter((i) => !isTaken(taken, { day: choice.day, time: i }));

  function fit(x: number, y: number, W: number, H: number, most: number, tallest: number) {
    const across = Math.min(most, Math.floor((W + GAP) / 88)), down = Math.floor((H + GAP) / 50), n = Math.max(0, across * down);
    if (!n) return;
    let list = n >= times.length ? times.map((_, i) => i) : free.slice(0, n);
    // The chosen time is always one of those on show.
    if (!list.includes(choice.time) && free.includes(choice.time)) list = [...list.slice(0, n - 1), choice.time];
    if (!list.length) return;
    const c = Math.min(across, list.length), r = Math.ceil(list.length / c), cw = (W - GAP * (c - 1)) / c, ch = Math.min(tallest, (H - GAP * (r - 1)) / r);
    list.forEach((i, k) => { slots[i] = { x: x + (k % c) * (cw + GAP), y: y + Math.floor(k / c) * (ch + GAP), w: cw, h: ch }; });
  }
  const done = (p: Omit<Plan, 'times' | 'hidden'>): Plan => ({ ...p, times: slots, hidden: free.filter((i) => !slots[i]).length });

  const p = h < 110 ? 7 : w < 300 ? 12 : 18;
  if (h < 110 && w < 430) return done({ name: w < 230 ? 'a button' : 'a button that knows the time', book: { x: p, y: p, w: w - 2 * p, h: h - 2 * p } });
  if (h < 110) {
    const bw = 128, th = Math.min(64, h - 2 * p);
    fit(p + 168, (h - th) / 2, w - bw - 2 * p - 176, th, times.length, 64);
    return done({ name: 'a strip', book: { x: w - p - bw, y: p, w: bw, h: h - 2 * p }, head: { x: p + 12, y: (h - 48) / 2, w: 150, h: 48 } });
  }
  let x = p, y = p, iw = w - 2 * p, ih = h - 2 * p, name = 'a card', view: Box | undefined, head: Box | undefined, dayBoxes: Box[] | undefined;
  if (w >= 600 && h >= 250) {
    const vw = Math.round(iw * 0.46);
    view = { x, y, w: vw, h: ih }; x += vw + p + 4; iw -= vw + p + 4; name = 'a page';
  } else if (h >= 440) {
    const vh = Math.round(ih - 300);
    view = { x, y, w: iw, h: vh }; y += vh + 14; ih -= vh + 14; name = 'a page';
  }
  const book = { x, y: y + ih - 52, w: iw, h: 52 };
  ih -= 62;
  if (ih >= 100) { head = { x: x + 2, y: y + 2, w: iw - 2, h: 50 }; y += 62; ih -= 62; }
  if (ih >= 94 && iw >= 3 * 44 + 2 * GAP) { const dw = (iw - 2 * GAP) / 3; dayBoxes = days.map((_, i) => ({ x: x + i * (dw + GAP), y, w: dw, h: 44 })); y += 54; ih -= 54; }
  if (ih >= 44) fit(x, y, iw, ih, ih >= 94 ? 4 : times.length, ih >= 94 ? 130 : 64);
  return done({ name, view, head, days: dayBoxes, book });
}
