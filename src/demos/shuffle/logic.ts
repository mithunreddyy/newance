export type Paper = 'sheet' | 'pine' | 'sand' | 'mist';
export type Strip = { id: string; kind: string; text: string; likes: Paper; /** A way to reach the business. */ reach?: boolean };
const papers: Paper[] = ['sheet', 'pine', 'sand', 'mist'];
export const start: Strip[] = [
  { id: 'open', kind: 'Welcome', text: 'Houses that keep their trees', likes: 'sheet' },
  { id: 'work', kind: 'Work', text: 'Six houses, no tree felled', likes: 'pine' },
  { id: 'price', kind: 'Prices', text: 'A first drawing is $200', likes: 'sand' },
  { id: 'people', kind: 'People', text: 'Three of us, and a dog', likes: 'sand' },
  { id: 'visit', kind: 'Visit', text: 'Come and see one on Sunday', likes: 'pine', reach: true },
];

/** Each strip has a paper it likes. If the one above already has it, it takes the next. */
export function dress(list: Pick<Strip, 'likes'>[]): Paper[] {
  let above: Paper | undefined;
  return list.map(({ likes }) => (above = [likes, ...papers].find((p) => p !== above)!));
}
export function move(list: Strip[], id: string, to: number) {
  const me = list.find((s) => s.id === id);
  return me ? list.filter((s) => s !== me).toSpliced(to, 0, me) : list;
}
/** The strips, other than the one that moved, that had to change paper. */
export function repapered(before: Strip[], after: Strip[], moved: string) {
  const was = dress(before), now = dress(after);
  return after.filter((s, i) => s.id !== moved && now[i] !== was[before.findIndex((b) => b.id === s.id)]);
}
/** Whether taking this off leaves no way to reach the business. */
export const lonely = (list: Strip[], id: string) => { const ways = list.filter((s) => s.reach); return ways.length === 1 && ways[0].id === id; };
