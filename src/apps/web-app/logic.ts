export type Stage = 'waiting' | 'working' | 'asked' | 'ready' | 'gone';
export type Kind = 'racer' | 'cargo' | 'town' | 'kids';
export type Job = { id: number; owner: string; bike: string; kind: Kind; colour: string; work: string; who: string; stage: Stage; steps: { name: string; done: boolean }[]; parts: [string, number][]; due: string; found?: { what: string; fix: string; cost: number } };
/** Every step is a quarter of an hour. */
export const quarter = 15;
const job = (id: number, owner: string, bike: string, kind: Kind, colour: string, work: string, who: string, stage: Stage, steps: string[], did: number, parts: [string, number][], due: string, found?: Job['found']): Job => ({ id, owner, bike, kind, colour, work, who, stage, steps: steps.map((name, i) => ({ name, done: i < did })), parts, due, found });
export const finds = [{ what: 'The chain is worn out', fix: 'New chain', cost: 38 }, { what: 'The back tyre is split', fix: 'New back tyre', cost: 42 }, { what: 'The fork is cracked', fix: 'New fork', cost: 85 }];
export const day: Job[] = [
  job(312, 'Jonas Lindqvist', 'Cargo bike', 'cargo', '#21392f', 'Full service', 'Theo', 'working', ['Wash and check over', 'New chain and cassette', 'New brake cables', 'Ride it round the block'], 2, [['Chain', 32], ['Cassette', 48], ['Cables', 18]], '12 pm'),
  job(315, 'Dolores Castellanos', 'Steel racer, 1984', 'racer', '#44697a', 'Replace headset', 'Ana', 'asked', ['Take the fork out', 'Press the new headset in', 'Set the bars straight'], 1, [['Headset', 41]], '1 pm', finds[2]),
  job(316, 'Hana Nakamura', 'Town bike', 'town', '#7f978a', 'Gears skip', 'Theo', 'waiting', ['Straighten the hanger', 'Set the gears', 'Ride it round the block'], 0, [], '3 pm'),
  job(317, 'Lewis Price', 'Gravel bike', 'racer', '#59493a', 'Tubeless tyres', 'Mina', 'waiting', ['Tape the rims', 'Fit valves and sealant', 'Leave it an hour'], 0, [['Sealant', 12], ['Valves', 16]], '4 pm'),
  job(314, 'Sade Bello', 'Kids’ 20 inch', 'kids', '#a98a5f', 'Puncture', 'Theo', 'ready', ['Find the hole', 'New inner tube'], 2, [['Inner tube', 7]], '11 am'),
  job(311, 'Remi Okafor', 'Town bike', 'town', '#18211d', 'New brake blocks', 'Ana', 'ready', ['Fit the blocks', 'Set the levers'], 2, [['Brake blocks', 14]], '10 am'),
];
export const stage: Record<Stage, string> = { waiting: 'Waiting', working: 'On the stand', asked: 'Needs an answer', ready: 'Ready', gone: 'Collected' };
export const bill = (j: Job) => { const parts = j.parts.reduce((t, p) => t + p[1], 0), labour = j.steps.length * quarter; return { parts, labour, all: parts + labour }; };
export const did = (j: Job) => j.steps.filter((s) => s.done).length;
const edit = (all: Job[], id: number, f: (j: Job) => Job) => all.map((j) => (j.id === id ? f(j) : j));
/** Work stops while the owner is being asked, so nothing can be ticked. */
export const tick = (all: Job[], id: number, i: number) => edit(all, id, (j) => (j.stage === 'asked' || j.stage === 'gone' || !j.steps[i] ? j : { ...j, stage: 'working', steps: j.steps.map((s, k) => (k === i ? { ...s, done: !s.done } : s)) }));
export const ask = (all: Job[], id: number, found: Job['found']) => edit(all, id, (j) => ({ ...j, stage: 'asked', found }));
/** Yes puts the part on the bill. No leaves the bill as it was. Either way the work goes on. */
export const answer = (all: Job[], id: number, yes: boolean) => edit(all, id, (j) => (j.stage !== 'asked' || !j.found ? j : { ...j, stage: 'working', found: undefined, parts: yes ? [...j.parts, [j.found.fix, j.found.cost] as [string, number]] : j.parts }));
export const finish = (all: Job[], id: number) => edit(all, id, (j) => (did(j) === j.steps.length && j.stage !== 'asked' ? { ...j, stage: 'ready' } : j));
export const collect = (all: Job[], id: number) => edit(all, id, (j) => (j.stage === 'ready' ? { ...j, stage: 'gone' } : j));
export const find = (all: Job[], q: string) => { const w = q.trim().toLowerCase(); return all.filter((j) => `${j.id} ${j.owner} ${j.bike} ${j.work}`.toLowerCase().includes(w)); };
