export type Ease = 'Steady' | 'Soft landing' | 'Slow start';
export type Clip = { id: string; name: string; from: number; long: number; ease: Ease };
/** Tenths of a second. The film is a hundred of them. */
export const end = 100, least = 5;
export const film: Clip[] = [
  { id: 'air', name: 'Cold air comes in', from: 6, long: 62, ease: 'Steady' },
  { id: 'fan', name: 'The fan turns', from: 12, long: 76, ease: 'Slow start' },
  { id: 'pipe', name: 'Heat goes down the pipe', from: 30, long: 24, ease: 'Steady' },
  { id: 'rad', name: 'The radiator warms', from: 52, long: 18, ease: 'Soft landing' },
  { id: 'room', name: 'The window lights up', from: 64, long: 24, ease: 'Soft landing' },
];
/** How far through a clip we are, from 0 to 1. Before it starts is 0 and after it ends is 1. */
export function at(c: Clip, t: number) {
  const x = Math.max(0, Math.min(1, (t - c.from) / c.long));
  return c.ease === 'Steady' ? x : c.ease === 'Soft landing' ? 1 - (1 - x) ** 3 : x ** 2;
}
/** Moving keeps the length. Pulling an edge keeps the other edge. Nothing leaves the film. */
export function shift(c: Clip, by: number, edge: 'all' | 'start' | 'stop'): Clip {
  const d = Math.round(by), stop = c.from + c.long;
  if (edge === 'all') return { ...c, from: Math.max(0, Math.min(end - c.long, c.from + d)) };
  if (edge === 'start') { const from = Math.max(0, Math.min(stop - least, c.from + d)); return { ...c, from, long: stop - from }; }
  return { ...c, long: Math.max(least, Math.min(end - c.from, c.long + d)) };
}
/** The story only makes sense in order. This names the first thing that happens before its cause. */
export function early(clips: Clip[]) {
  const by = Object.fromEntries(clips.map((c) => [c.id, c]));
  if (by.pipe.from < by.air.from) return ['pipe', 'The pipe is warm before any air has come in.'];
  if (by.rad.from < by.pipe.from + by.pipe.long / 2) return ['rad', 'The radiator warms before the heat gets there.'];
  if (by.room.from < by.rad.from) return ['room', 'The window lights up before the radiator is on.'];
  return null;
}
export const caption = (clips: Clip[], t: number) => {
  const on = (id: string) => at(clips.find((c) => c.id === id)!, t);
  return on('room') > .6 ? 'The room is warm.' : on('rad') > .15 ? 'Hot water does the rest.' : on('pipe') > 0 ? 'Squeezed, it gets hotter.' : on('air') > 0 ? 'Even cold air has heat in it.' : 'Outside, it’s two below.';
};
const curve: Record<Ease, string> = { Steady: 'linear', 'Soft landing': 'cubic-bezier(.22,1,.36,1)', 'Slow start': 'cubic-bezier(.5,0,.9,.6)' };
export const timings = (clips: Clip[]) => clips.map((c) => `/* ${c.name} */\n.${c.id} { animation: ${c.id} ${c.long / 10}s ${curve[c.ease]} ${c.from / 10}s both; }`).join('\n\n') + '\n';

export type Note = { id: number; t: number; who: string; says: string; done?: boolean };
export const notes: Note[] = [{ id: 1, t: 22, who: 'Ines', says: 'Can the fan start a touch sooner?', done: true }, { id: 2, t: 46, who: 'Ines', says: 'I missed the heat going in. Slower?' }];
export const quick = ['Too fast here', 'Hold on this', 'I don’t follow', 'Love this'];
/** A note stays at the moment it was left. Empty ones are not kept. */
export const leave = (all: Note[], t: number, says: string): Note[] => (says.trim() ? [...all, { id: Math.max(0, ...all.map((n) => n.id)) + 1, t: Math.round(Math.max(0, Math.min(end, t))), who: 'Ines', says: says.trim() }].sort((a, b) => a.t - b.t) : all);
export const settle = (all: Note[], id: number) => all.map((n) => (n.id === id ? { ...n, done: !n.done } : n));
