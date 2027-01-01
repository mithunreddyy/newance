/** One winter-sun day in a made-up street of 40 homes, in kilowatts for each hour from midnight. */
export const sun = [0, 0, 0, 0, 0, 0, 4, 18, 42, 68, 88, 98, 100, 94, 78, 54, 26, 6, 0, 0, 0, 0, 0, 0];
export const use = [14, 12, 11, 11, 12, 18, 34, 46, 38, 28, 25, 26, 28, 26, 25, 30, 44, 68, 82, 78, 62, 46, 30, 19];
/** Fill the battery when there is more sun than use, empty it when there isn’t. */
export function day(size: number) {
  let held = 0; const hours = sun.map((s, h) => { const spare = s - use[h], into = spare > 0 ? Math.min(spare, size - held) : 0, out = spare < 0 ? Math.min(-spare, held) : 0; held += into - out; return { h, s, u: use[h], into, out, held, grid: Math.max(0, -spare - out), lost: Math.max(0, spare - into) }; });
  const evening = hours.filter((x) => x.h >= 17), need = evening.reduce((t, x) => t + Math.max(0, x.u - x.s), 0), got = evening.reduce((t, x) => t + x.out, 0);
  return { hours, covered: need ? got / need : 0, wasted: hours.reduce((t, x) => t + x.lost, 0), grid: hours.reduce((t, x) => t + x.grid, 0) };
}
/** The smallest size past which a bigger battery does nothing for the evening. */
export const enough = () => { const best = day(600).covered; for (let s = 0; s < 600; s += 10) if (best - day(s).covered < 0.001) return s; return 600; };
export type Ask = { raise: number; build: number; test: number };
/** What is left for people after the first line is built and tested. It can go below zero, and the slide says so. */
export const split = ({ raise, build, test }: Ask) => ({ build, test, people: raise - build - test, months: Math.max(0, Math.floor((raise - build - test) / 0.06)) });
export const step = (at: number, by: number, n: number) => Math.max(0, Math.min(n - 1, at + by));

/** What the room asks. Each one opens a slide, and some of them change a number on it. */
export type Question = { who: string; asks: string; slide: number; size?: number; ask?: Partial<Ask> };
export const questions: Question[] = [
  { who: 'Ruth', asks: 'What if you only raise 1.6?', slide: 5, ask: { raise: 1.6 } },
  { who: 'Dev', asks: 'Does a bigger battery fix it?', slide: 2, size: 400 },
  { who: 'Ruth', asks: 'What happens when it freezes?', slide: 4 },
  { who: 'Sam', asks: 'Can you build it for less?', slide: 5, ask: { build: 0.7 } },
];
/** The numbers after a question. What it doesn’t mention stays as it was. */
export const heard = (q: Question, size: number, ask: Ask) => ({ size: q.size ?? size, ask: { ...ask, ...q.ask } });
