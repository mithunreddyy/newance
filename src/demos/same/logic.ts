export type Look = { h: number; r: number; bg: string; w: number };
export type Button = Look & { screen: number; label: string; state?: 'chosen' | 'same' | 'fixed' | 'ask' };
export const screens = [['Basket', 'Two brass lamps, $180'], ['Visit', 'See the house on Tuesday'], ['Account', 'Signed in as Asha']];
export const made: Button[] = [
  { screen: 0, label: 'Pay $180', h: 56, r: 18, bg: '#18211d', w: 600 },
  { screen: 0, label: 'Save for later', h: 50, r: 8, bg: '#2a332e', w: 500 },
  { screen: 0, label: 'Add a note', h: 46, r: 25, bg: '#21392f', w: 700 },
  { screen: 1, label: 'Book 4:30', h: 60, r: 6, bg: '#1f1f22', w: 600 },
  { screen: 1, label: 'Ask a question', h: 48, r: 14, bg: '#26302b', w: 500 },
  { screen: 2, label: 'Save changes', h: 52, r: 30, bg: '#1b2a3a', w: 600 },
  { screen: 2, label: 'Change password', h: 44, r: 10, bg: '#30302c', w: 700 },
  { screen: 2, label: 'Delete account', h: 52, r: 16, bg: '#9c2f17', w: 600 },
];

const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const apart = (a: string, b: string) => { const to = rgb(b); return Math.hypot(...rgb(a).map((v, i) => v - to[i])); };
const shape = ({ h, r, w }: Look) => ({ h, r, w });
const kind = (b: Look) => [b.h, b.r, b.w, b.bg].join();
export const kinds = (list: Look[]) => new Set(list.map(kind)).size;

/** Small drifts are mistakes, so they are fixed. A clearly different colour is probably a decision, so it is asked about. */
export function follow(list: Button[], i: number): Button[] {
  const to = list[i];
  return list.map((b, at) => at === i ? { ...b, state: 'chosen' }
    : apart(b.bg, to.bg) > 60 ? { ...b, state: 'ask' }
    : { ...b, ...shape(to), bg: to.bg, state: kind(b) === kind(to) ? 'same' : 'fixed' });
}
/** Settles the ones that were asked about. They take the shape either way, and keep their colour if you say so. */
export function settle(list: Button[], i: number, keep: boolean): Button[] {
  const to = list[i];
  return list.map((b) => b.state !== 'ask' ? b : keep ? { ...b, ...shape(to) } : { ...b, ...shape(to), bg: to.bg, state: 'fixed' });
}
