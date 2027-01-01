export type Form = 'dinner' | 'ball' | 'cactus' | 'single' | 'pompon';
export type Flower = { id: string; name: string; form: Form; tall: number; size: number; price: number; left: number; tones: [string, string, string]; note: string };
/** What is standing in the field this morning. `tall` is the stem in inches. */
export const field: Flower[] = [
  { id: 'cafe', name: 'Café au Lait', form: 'dinner', tall: 42, size: 1.25, price: 7, left: 14, tones: ['#f3d9c6', '#e8bfa8', '#c98d74'], note: 'As wide as a plate. Three fill a vase.' },
  { id: 'bishop', name: 'Bishop of Llandaff', form: 'single', tall: 34, size: .78, price: 3, left: 40, tones: ['#d21f2b', '#b3131f', '#6d0a12'], note: 'Scarlet, with nearly black leaves.' },
  { id: 'jowey', name: 'Jowey Winnie', form: 'ball', tall: 38, size: .86, price: 4, left: 26, tones: ['#ea7f78', '#d9605d', '#a93d40'], note: 'Round from every side. Lasts longest.' },
  { id: 'thomas', name: 'Thomas Edison', form: 'dinner', tall: 40, size: 1.12, price: 6, left: 9, tones: ['#6f2a86', '#571c6d', '#350d45'], note: 'The darkest purple we grow.' },
  { id: 'tangerine', name: 'Totally Tangerine', form: 'single', tall: 30, size: .7, price: 3, left: 32, tones: ['#f59a4c', '#e87a2b', '#b34f12'], note: 'Bees find it first.' },
  { id: 'kafka', name: 'Franz Kafka', form: 'pompon', tall: 32, size: .62, price: 3, left: 48, tones: ['#dd84b5', '#c9619b', '#94386e'], note: 'Small and tight, like a folded note.' },
  { id: 'star', name: 'Nuit d’Été', form: 'cactus', tall: 41, size: 1.02, price: 5, left: 0, tones: ['#7c1029', '#5e081c', '#33030e'], note: 'Cut out for this week. More on Friday.' },
  { id: 'world', name: 'Small World', form: 'pompon', tall: 36, size: .66, price: 3, left: 37, tones: ['#fbf7ea', '#ece5cf', '#b9b08f'], note: 'White, and never in the way.' },
  { id: 'honka', name: 'Honka', form: 'cactus', tall: 35, size: .84, price: 4, left: 21, tones: ['#f6cf45', '#e6b21f', '#a67a0c'], note: 'Eight thin petals and a lot of air.' },
];
export type Bag = Record<string, number>;
export const fewest = 10, carry = 9, free = 60;

/** Never more than is standing, never less than none. */
export function put(bag: Bag, id: string, by: number): Bag {
  const f = field.find((x) => x.id === id);
  if (!f) return bag;
  const n = Math.max(0, Math.min(f.left, (bag[id] ?? 0) + by));
  if (n === (bag[id] ?? 0)) return bag;
  const next = { ...bag, [id]: n };
  if (!n) delete next[id];
  return next;
}
export function total(bag: Bag) {
  const lines = field.filter((f) => bag[f.id]).map((f) => ({ flower: f, n: bag[f.id], cost: bag[f.id] * f.price }));
  const stems = lines.reduce((t, l) => t + l.n, 0), flowers = lines.reduce((t, l) => t + l.cost, 0), van = !stems || flowers >= free ? 0 : carry;
  return { lines, stems, flowers, van, all: flowers + van, short: Math.max(0, fewest - stems) };
}
/** Ten stems that go together: one wide flower for every three small ones, nothing that is cut out. */
export function choose(seed: number): Bag {
  const wide = field.filter((f) => f.left && f.size > 1), rest = field.filter((f) => f.left && f.size <= 1);
  const a = wide[seed % wide.length], b = rest[seed % rest.length], c = rest[(seed + 2) % rest.length];
  return { [a.id]: 3, [b.id]: 4, [c.id]: 3 };
}
export type Form2 = { name: string; street: string; zip: string; day: string; note: string };
export const days = ['Tuesday', 'Thursday', 'Saturday'];
/** What is still missing, field by field. We drive to zip codes that start with 05. */
export function missing(f: Form2): Partial<Record<keyof Form2, string>> {
  const out: Partial<Record<keyof Form2, string>> = {};
  if (!f.name.trim()) out.name = 'Who are they for?';
  if (!f.street.trim()) out.street = 'We need a street and a number.';
  if (!/^\d{5}$/.test(f.zip.trim())) out.zip = 'Five numbers, like 05401.';
  else if (!f.zip.trim().startsWith('05')) out.zip = 'That’s further than the van goes. We drive to zip codes starting 05.';
  if (!days.includes(f.day)) out.day = 'Pick a day.';
  return out;
}
