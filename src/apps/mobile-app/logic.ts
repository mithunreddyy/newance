export type Kind = 'Fern' | 'Monstera' | 'Cactus' | 'Lily' | 'String of pearls';
export type Plant = { id: number; name: string; kind: Kind; place: string; every: number; last: number; log: number[] };
export const usual: Record<Kind, number> = { Fern: 3, Monstera: 7, Cactus: 21, Lily: 5, 'String of pearls': 12 };
/** Days are counted from the first one. Today starts at 30. */
export const start = 30;
export const sill: Plant[] = [
  { id: 1, name: 'Gordon', kind: 'Fern', place: 'Bathroom', every: 3, last: 26, log: [26, 23, 20] },
  { id: 2, name: 'The big one', kind: 'Monstera', place: 'By the sofa', every: 7, last: 25, log: [25, 18, 11] },
  { id: 3, name: 'Spike', kind: 'Cactus', place: 'Kitchen', every: 21, last: 12, log: [12] },
  { id: 4, name: 'Mrs Lily', kind: 'Lily', place: 'Hall', every: 5, last: 26, log: [26, 21, 16] },
];
/** Days until it wants water. Below zero, it has been waiting. */
export const until = (p: Plant, day: number) => p.last + p.every - day;
/** One thirsty thing at a time: the one that has waited longest against how often it drinks. */
export const order = (all: Plant[], day: number) => [...all].sort((a, b) => until(a, day) / a.every - until(b, day) / b.every || a.id - b.id);
export const thirsty = (all: Plant[], day: number) => order(all, day).filter((p) => until(p, day) <= 0);
export const water = (all: Plant[], id: number, day: number) => all.map((p) => (p.id === id && p.last !== day ? { ...p, last: day, log: [day, ...p.log] } : p));
export const say = (p: Plant, day: number) => { const n = until(p, day); return p.last === day ? 'Watered today' : n < -1 ? `Waiting for ${-n} days` : n === -1 ? 'Waiting since yesterday' : n === 0 ? 'Wants water today' : n === 1 ? 'Fine until tomorrow' : `Fine for ${n} days`; };
/** If you keep watering it sooner or later than the plan, it says so. Two gaps are needed before it will. */
export function habit(p: Plant): number | null {
  if (p.log.length < 3) return null;
  const real = Math.round((p.log[0] - p.log[2]) / 2);
  return real !== p.every ? real : null;
}
/** 0 is standing up, 1 is flat on the sill. */
export const droop = (p: Plant, day: number) => Math.max(0, Math.min(1, -until(p, day) / Math.max(3, p.every) + (until(p, day) <= 0 ? .35 : 0)));
/** The next few days, and who drinks on each, if everybody is watered when they ask. A plant that is already late drinks first thing. */
export function ahead(all: Plant[], day: number, days: number): { day: number; who: number[] }[] {
  const out = Array.from({ length: days }, (_, i) => ({ day: day + i, who: [] as number[] }));
  for (const p of all) for (let n = Math.max(0, until(p, day)); n < days; n += Math.max(1, p.every)) out[n].who.push(p.id);
  return out;
}
/** What to leave for whoever waters while you are away. Days with nothing to do are left out. */
export const list = (all: Plant[], from: number, days: number) => ahead(all, from, days).filter((d) => d.who.length).map((d) => ({ day: d.day, who: d.who.map((id) => all.find((p) => p.id === id)!) }));
