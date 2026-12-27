export type House = {
  /** On sale, kept aside for this customer, and sold. */
  stock: number; held: number; sold: number;
  /** Lamps they want, and whether their card works. */
  n: number; card: boolean;
  /** What the rules said: enough in stock, card accepted. */
  marks: [boolean?, boolean?]; twice: boolean;
  /** What the customer reads. */
  told: string;
};
/** One stop on the way. `floor` is 0 for the screen, 1 for the rules, 2 for the data. */
export type Step = { floor: 0 | 1 | 2; told?: string; rule?: 0 | 1; ok?: boolean; again?: boolean; hold?: number; sell?: number };
export type End = 'paid' | 'short' | 'ask';
export const start: House = { stock: 6, held: 0, sold: 0, n: 2, card: false, marks: [], twice: false, told: '' };

/** Everything one order does, in order. Lamps already kept for this customer are used first. */
export function order({ stock, held, n, card }: House): { steps: Step[]; end: End } {
  const left = stock + held, enough = n > 0 && n <= left;
  const steps: Step[] = [{ floor: 0, told: 'Working on it.' }, { floor: 1, rule: 0, ok: enough }];
  if (!enough) return { steps: [...steps, { floor: 0, told: n < 1 ? 'Choose at least one lamp.' : left ? `Only ${left} left. Nothing was charged.` : 'Sold out. Nothing was charged.' }], end: 'short' };
  steps.push({ floor: 2, hold: Math.max(0, n - held) }, { floor: 1, rule: 1, ok: card });
  return card
    ? { steps: [...steps, { floor: 2, sell: n }, { floor: 0, told: `Paid. ${n === 1 ? 'One lamp is' : `${n} lamps are`} yours.` }], end: 'paid' }
    : { steps: [...steps, { floor: 1, rule: 1, ok: false, again: true }, { floor: 0, told: 'We’re checking your card.' }], end: 'ask' };
}
/** One step, done. No lamp is ever made or lost. */
export function apply(h: House, { told = h.told, rule, ok, again = false, hold = 0, sell = 0 }: Step): House {
  return { ...h, told, twice: h.twice || again, marks: rule === undefined ? h.marks : rule ? [h.marks[0], ok] : [ok], stock: h.stock - hold, held: h.held + hold - sell, sold: h.sold + sell };
}
/** A person decides what happens to the lamps of a refused order. Giving them up undoes it on every floor. */
export const settle = (h: House, keep: boolean): House => keep
  ? { ...h, told: 'Your lamps are kept. Please try another card.' }
  : { ...h, stock: h.stock + h.held, held: 0, marks: [], twice: false, told: 'Your card was refused. Nothing was charged.' };
