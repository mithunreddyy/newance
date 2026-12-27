export type Order = { day: string; count: number; note: string };
export type Key = keyof Order;
export type Sides = [Order, Order];

export const keys: Key[] = ['day', 'count', 'note'];
export const days = ['Thu', 'Fri', 'Sat'];
export const people = ['Asha', 'Ravi'] as const;
export const start: Order = { day: 'Thu', count: 2, note: 'Ring the bell' };

export const changed = (base: Order, side: Order) => keys.filter((k) => side[k] !== base[k]);
const take = (to: Order, k: Key, from: Order): Order => ({ ...to, [k]: from[k] });

/** Joins two copies of one order. What one side changed is kept. What both changed differently is a clash, for a person. */
export function join(base: Order, [a, b]: Sides): { order: Order; clashes: Key[] } {
  let order = base;
  const clashes: Key[] = [];
  for (const k of keys) {
    if (a[k] === b[k] || b[k] === base[k]) order = take(order, k, a);
    else if (a[k] === base[k]) order = take(order, k, b);
    else clashes.push(k);
  }
  return { order, clashes };
}

/** Both sides after joining. A clash stays as each person left it until someone decides. */
export const settled = (order: Order, clashes: Key[], sides: Sides): Sides => sides.map((s) => clashes.reduce((o, k) => take(o, k, s), order)) as Sides;

export const show = (k: Key, o: Order) => k === 'count' ? `${o.count} ${o.count === 1 ? 'lamp' : 'lamps'}` : k === 'note' ? o.note.trim() || 'No note' : o.day;
