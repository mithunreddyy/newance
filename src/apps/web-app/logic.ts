export type Job = { id: number; owner: string; bike: string; work: string; half: number; at: number | null; who: number; parts: [string, number][]; ask?: string; yes?: boolean; done?: boolean };
/** The day runs from nine to five in half hours. Lunch is at one, for everybody. */
export const people = ['Ana', 'Theo', 'Mina'], slots = 16, lunch = 8, rate = 30;
export const day: Job[] = [
  { id: 311, owner: 'R. Okafor', bike: 'Brompton, black', work: 'New brake blocks', half: 2, at: 0, who: 0, parts: [['Brake blocks, pair', 14]], done: true },
  { id: 312, owner: 'J. Lindqvist', bike: 'Cargo bike', work: 'Full service', half: 5, at: 1, who: 1, parts: [['Chain', 32], ['Cassette', 48], ['Cables', 18]] },
  { id: 313, owner: 'P. Marsh', bike: 'Ridgeback tourer', work: 'True back wheel', half: 2, at: 2, who: 2, parts: [['Two spokes', 4]] },
  { id: 314, owner: 'S. Bello', bike: 'Kids’ 20 inch', work: 'Puncture', half: 1, at: 3, who: 0, parts: [['Inner tube', 7]] },
  { id: 315, owner: 'D. Castellanos', bike: 'Steel racer, 1984', work: 'Replace headset', half: 3, at: 5, who: 0, parts: [['Headset', 41]], ask: 'The fork is cracked. A new one is $85.' },
  { id: 316, owner: 'H. Nakamura', bike: 'Hybrid, grey', work: 'Gears skip', half: 2, at: 9, who: 1, parts: [] },
  { id: 317, owner: 'L. Price', bike: 'Gravel bike', work: 'Tubeless setup', half: 3, at: null, who: 0, parts: [['Sealant', 12], ['Valves', 16]] },
  { id: 318, owner: 'A. Petrov', bike: 'Town bike', work: 'Puncture', half: 1, at: null, who: 0, parts: [['Inner tube', 7]] },
  { id: 319, owner: 'M. Oyelaran', bike: 'Tandem', work: 'New chain, both', half: 4, at: null, who: 0, parts: [['Two chains', 64]] },
  { id: 320, owner: 'C. Whitlock', bike: 'Folding bike', work: 'Hinge is loose', half: 1, at: null, who: 0, parts: [] },
];
export const clock = (s: number) => { const h = 9 + Math.floor(s / 2); return `${h > 12 ? h - 12 : h}${s % 2 ? '.30' : ''} ${h < 12 ? 'am' : 'pm'}`; };
/** Why a job can’t go there, or nothing if it can. */
export function blocked(jobs: Job[], id: number, who: number, at: number): string | null {
  const j = jobs.find((x) => x.id === id);
  if (!j) return 'That job isn’t here.';
  if (at < 0 || at + j.half > slots) return 'That runs past five.';
  if (at < lunch + 1 && at + j.half > lunch) return 'That runs through lunch.';
  const hit = jobs.find((x) => x.id !== id && x.at !== null && x.who === who && at < x.at + x.half && x.at < at + j.half);
  return hit ? `${people[who]} has ${hit.owner}’s ${hit.work.toLowerCase()} then.` : null;
}
export const place = (jobs: Job[], id: number, who: number, at: number) => (blocked(jobs, id, who, at) ? jobs : jobs.map((j) => (j.id === id ? { ...j, who, at } : j)));
/** The first gap it fits, earliest first. */
export function gap(jobs: Job[], id: number): { who: number; at: number } | null {
  for (let at = 0; at < slots; at++) for (let who = 0; who < people.length; who++) if (!blocked(jobs, id, who, at)) return { who, at };
  return null;
}
export const bill = (j: Job) => { const parts = j.parts.reduce((t, p) => t + p[1], 0), fork = j.yes ? 85 : 0; return { parts: parts + fork, labour: j.half * rate, all: parts + fork + j.half * rate }; };
/** One thing stands out: an owner who has to say yes before the work can go on. */
export const waiting = (jobs: Job[]) => jobs.find((j) => j.ask && j.yes === undefined && !j.done);
export const find = (jobs: Job[], q: string) => { const w = q.trim().toLowerCase(); return w ? jobs.filter((j) => `${j.id} ${j.owner} ${j.bike} ${j.work}`.toLowerCase().includes(w)) : []; };
