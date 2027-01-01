export type Booking = { id: number; who: string; room: number; from: number; nights: number; guests: number; paid: number; note?: string };
export const week = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], rooms = ['Attic', 'Garden', 'Front'], rate = 90, sleeps = [2, 3, 2];
export type Rules = { deposit: number; text: boolean; clean: boolean; invoice: boolean };
export const rules: Rules = { deposit: 20, text: true, clean: true, invoice: true };
/** What came in overnight. */
export const inbox: Booking[] = [
  { id: 1, who: 'Ines Duarte', room: 1, from: 0, nights: 2, guests: 2, paid: 60 }, { id: 2, who: 'Omar Haddad', room: 0, from: 2, nights: 2, guests: 1, paid: 180 },
  { id: 3, who: 'Ken Ito', room: 2, from: 3, nights: 3, guests: 2, paid: 60 }, { id: 4, who: 'Lily Brandt', room: 1, from: 1, nights: 2, guests: 2, paid: 40, note: 'It’s our anniversary.' },
  { id: 5, who: 'Paul Reyes', room: 1, from: 4, nights: 2, guests: 3, paid: 36 }, { id: 6, who: 'Asha Menon', room: 0, from: 5, nights: 2, guests: 2, paid: 10 },
  { id: 7, who: 'The Novaks', room: 2, from: 0, nights: 2, guests: 2, paid: 180 },
];
export type Done = Booking & { jobs: string[]; by: 'rule' | 'you' };
export type State = { booked: Done[]; turned: Booking[]; waiting: { b: Booking; why: string; kind: 'clash' | 'deposit' | 'full' } | null; queue: Booking[] };
export const fresh = (list: Booking[] = inbox): State => ({ booked: [], turned: [], waiting: null, queue: list });
const over = (a: Booking, b: Booking) => a.room === b.room && a.from < b.from + b.nights && b.from < a.from + a.nights;
export const free = (s: State, b: Booking) => rooms.map((_, r) => r).filter((r) => sleeps[r] >= b.guests && !s.booked.some((x) => over({ ...b, room: r }, x)));
export function jobs(b: Booking, r: Rules): string[] {
  const all = b.nights * rate, out: string[] = [];
  if (r.text) out.push(`Texted ${b.who.replace(/^The /, 'the ').split(' ')[0] === 'the' ? b.who.replace('The', 'the') : b.who.split(' ')[0]}: “See you on ${week[b.from]}. The key is in the blue pot.”`);
  if (r.clean) out.push(`Cleaner: ${rooms[b.room]}, ${week[b.from + b.nights] ?? 'next Mon'} at 11`);
  if (r.invoice) out.push(b.paid >= all ? `Receipt for $${all}` : `Bill for $${all - b.paid}, after $${b.paid} paid`);
  return out;
}
const problem = (s: State, b: Booking, r: Rules): State['waiting'] => {
  const hit = s.booked.find((x) => over(b, x)); if (hit) return { b, kind: free(s, b).length ? 'clash' : 'full', why: `${hit.who} already has the ${rooms[b.room]} on ${week[Math.max(b.from, hit.from)]}.` };
  const due = Math.round(b.nights * rate * r.deposit / 100); return b.paid < due ? { b, kind: 'deposit', why: `Paid $${b.paid} of a $${due} deposit.` } : null;
};
/** One booking at a time, until the line is empty or one of them needs a person. */
export function step(s: State, r: Rules): State {
  if (s.waiting || !s.queue.length) return s;
  const [b, ...queue] = s.queue, why = problem(s, b, r);
  return why ? { ...s, queue, waiting: why } : { ...s, queue, booked: [...s.booked, { ...b, jobs: jobs(b, r), by: 'rule' }] };
}
export function run(s: State, r: Rules): State { let now = s, next = step(s, r); while (next !== now) { now = next; next = step(now, r); } return now; }
/** A person's answer: another room, let it in as it is, or say no. An answer that would clash is ignored. */
export function decide(s: State, r: Rules, what: number | 'let in' | 'say no'): State {
  if (!s.waiting) return s; const { b, kind } = s.waiting;
  if (what === 'say no') return { ...s, waiting: null, turned: [...s.turned, b] };
  const room = what === 'let in' ? b.room : what; if ((what === 'let in' && kind !== 'deposit') || !free(s, b).includes(room)) return s;
  const c = { ...b, room }; return { ...s, waiting: null, booked: [...s.booked, { ...c, jobs: jobs(c, r), by: 'you' }] };
}
