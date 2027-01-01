// Payments against orders. One rule clears what it can, and everything else waits for a person.
export type Order = { id: number; due: number; paid: number; note?: string };
export const orders: Order[] = [
  { id: 1041, due: 90, paid: 90 }, { id: 1042, due: 45, paid: 45 }, { id: 1043, due: 120, paid: 119, note: 'The bank rounded it down.' }, { id: 1044, due: 32, paid: 32 },
  { id: 1045, due: 75, paid: 75 }, { id: 1046, due: 210, paid: 210 }, { id: 1047, due: 90, paid: 78, note: 'The customer says a voucher didn’t work.' }, { id: 1048, due: 64, paid: 64 },
  { id: 1049, due: 90, paid: 90 }, { id: 1050, due: 56, paid: 60, note: 'They paid last year’s price.' }, { id: 1051, due: 18, paid: 18 }, { id: 1052, due: 140, paid: 140 },
];
export const gap = (o: Order) => o.paid - o.due;
export const said = (o: Order) => (gap(o) ? `$${Math.abs(gap(o))} ${gap(o) < 0 ? 'short' : 'over'}` : 'Matched');
/** The rule: clear a payment when it is no further out than `allow`. Every order ends up on one side or the other. */
export function sort(all: Order[], allow: number) {
  const ok = (o: Order) => Math.abs(gap(o)) <= allow;
  return { cleared: all.filter(ok), waiting: all.filter((o) => !ok(o)) };
}
/** What a person can decide, and how it is written down after. */
export const choices = (o: Order): [string, string][] => { const n = Math.abs(gap(o)); return gap(o) < 0 ? [[`Accept $${o.paid}`, `Accepted $${o.paid}`], [`Ask for $${n}`, `To ask for $${n}`]] : [[`Return $${n}`, `To return $${n}`], [`Keep $${n} as credit`, `$${n} kept as credit`]]; };
const words = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
export const count = (n: number) => words[n] ?? String(n);
export const headline = (cleared: number, waiting: number) => (!cleared && !waiting ? 'Nothing came in.' : !waiting ? `${cleared === 1 ? 'It' : `All ${count(cleared).toLowerCase()}`} cleared. Nobody was asked.` : `${count(cleared)} cleared. ${count(waiting)} ${waiting === 1 ? 'needs' : 'need'} you.`);
