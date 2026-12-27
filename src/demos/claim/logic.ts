export const months = ['June', 'July', 'August', 'September'];
/** Lamps sent back, of every 100 sold, in each month. */
export const start = [18, 17, 15, 12];
export const least = 1, most = 30;
/** `worth` is the drop the words promise: 0.5 is half, and below zero is a rise. `open` means that much or more. */
export type Claim = { text: string; worth: number; open?: boolean };

const parts: [number, string][] = [[0.1, 'a tenth'], [0.2, 'a fifth'], [0.25, 'a quarter'], [1 / 3, 'a third'], [0.4, 'two fifths'], [0.5, 'half'], [0.6, 'three fifths'], [2 / 3, 'two thirds'], [0.75, 'three quarters'], [0.9, 'nine tenths']];

/** How far the last month is below the first. */
export const drop = (v: number[]) => (v[0] ? (v[0] - v[v.length - 1]) / v[0] : 0);

/** The plainest true headline for a change. When no plain fraction is close, it says the number. */
export function headline(d: number): Claim {
  const size = Math.abs(d);
  if (size < 0.05) return { text: 'Returns stayed the same', worth: 0 };
  if (d < 0 && size >= 0.95) return size < 1.05 ? { text: 'Returns doubled', worth: -1 } : { text: 'Returns more than doubled', worth: -1.05, open: true };
  const [part, name] = parts.reduce((a, b) => (Math.abs(b[0] - size) < Math.abs(a[0] - size) ? b : a));
  const near = Math.abs(part - size) <= 0.05, percent = Math.round(size * 100);
  return { text: `Returns ${d > 0 ? 'fell' : 'rose'} by ${near ? name : `${percent}%`}`, worth: (near ? part : percent / 100) * Math.sign(d) };
}
/** Whether a headline is still true. */
export const holds = (c: Claim, d: number) => (c.open ? d < -1.05 + 1e-9 : Math.abs(c.worth - d) <= 0.051);

/** The last month that would make the headline true again, if there is one on the chart. */
export function rescue(c: Claim, v: number[]) {
  const to = Math.round(v[0] * (1 - c.worth));
  return !c.open && to >= least && to <= most && holds(c, drop([v[0], to])) ? to : undefined;
}
