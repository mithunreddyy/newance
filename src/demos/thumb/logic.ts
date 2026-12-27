/** Everything is in millimetres on a phone 71 wide and 147 tall. The reach numbers are our estimate. */
export const phone = { w: 71, h: 147 };
export const KEY = 17;
const GAP = 3, EDGE = KEY / 2 + 1.5;
export const heights = { min: 104, max: 132 };
export const lengths = [['Shorter', 47], ['Middle', 54], ['Longer', 58]] as const;

/** Where the thumb joins the hand: a side of the phone, how far down it, and how long the thumb is. */
export type Grip = { side: 'left' | 'right'; y: number; length: number };
export type Spot = { name: string; x: number; y: number };
export const start: { grip: Grip; on: string[] } = { grip: { side: 'right', y: 110, length: 54 }, on: ['Called', 'Done', 'Photo', 'Signed'] };
export const actions = ['Called', 'Done', 'Photo', 'Signed', 'Late', 'Next door'];

export const point = ({ side, y, length }: Grip, angle: number, radius = length) => ({ x: side === 'right' ? phone.w - Math.cos(angle) * radius : Math.cos(angle) * radius, y: y - Math.sin(angle) * radius });

/** The easy part of the swing: no folding under, no stretching straight up, nothing off the screen. */
export function swing(grip: Grip): [number, number] {
  const low = Math.asin(Math.max(-1, (grip.y - (phone.h - EDGE)) / grip.length));
  return [Math.max(-0.45, low), Math.min(1.2, Math.acos(EDGE / grip.length))];
}
/** How many keys fit along the swing without touching. */
export function room(grip: Grip) {
  const [from, to] = swing(grip), step = 2 * Math.asin((KEY + GAP) / 2 / grip.length);
  return Math.floor((to - from) / step) + 1;
}

/** Puts the keys under the thumb. When they don't all fit, someone has to say which can wait. Those go to the top of the phone. */
export function place(on: string[], waiting: string[], grip: Grip): { spots: Spot[]; top: string[]; ask: number } {
  const n = room(grip), wanted = on.length <= n ? on : on.filter((a) => !waiting.includes(a));
  const keys = wanted.slice(0, n), [from, to] = swing(grip);
  const spots = keys.map((name, i) => ({ name, ...point(grip, keys.length === 1 ? (from + to) / 2 : from + ((to - from) * i) / (keys.length - 1)) }));
  return { spots, top: on.filter((a) => !keys.includes(a)), ask: Math.max(0, wanted.length - n) };
}
