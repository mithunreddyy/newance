export type Rules = { brand: string; corner: number; room: number; type: number; serif: boolean };
export const rules: Rules = { brand: '#21392f', corner: 2, room: 1, type: 17, serif: true };
export type Over = Record<string, Partial<Pick<Rules, 'corner' | 'brand'>>>;
const hex = /^#[0-9a-f]{6}$/i;
export const sound = (c: string) => hex.test(c);
const lum = (c: string) => [1, 3, 5].reduce((t, i, k) => { const v = parseInt(c.slice(i, i + 2), 16) / 255; return t + (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4) * [0.2126, 0.7152, 0.0722][k]; }, 0);
export const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
/** White or black on the colour, whichever reads better. */
export const on = (c: string) => (contrast(c, '#ffffff') >= contrast(c, '#000000') ? '#ffffff' : '#000000');
/** The same hue, darkened one step at a time until it can be read as text on the page. */
export function asText(c: string, page = '#fbf8f1') {
  let v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), out = c, steps = 0;
  while (contrast(out, page) < 4.5 && steps < 60) { v = v.map((x) => Math.floor(x * 0.95)); out = '#' + v.map((x) => x.toString(16).padStart(2, '0')).join(''); steps++; }
  return { colour: out, steps };
}
export function tokens(r: Rules) {
  const u = Math.round(8 * r.room * 4) / 4;
  return { brand: r.brand, 'on-brand': on(r.brand), 'brand-text': asText(r.brand).colour, corner: r.corner + 'px', 'space-1': u + 'px', 'space-2': u * 2 + 'px', 'space-3': u * 3 + 'px', 'control-height': Math.max(44, Math.round(u * 6)) + 'px', text: r.type + 'px', heading: Math.round(r.type * 1.6) + 'px' };
}
export const css = (r: Rules, over: Over = {}) => `:root {\n${Object.entries(tokens(r)).map(([k, v]) => `  --${k}: ${v};`).join('\n')}\n}\n${Object.entries(over).filter(([, o]) => Object.keys(o).length).map(([k, o]) => `\n/* An exception. Somebody chose this. */\n.${k} {\n${o.corner !== undefined ? `  --corner: ${o.corner}px;\n` : ''}${o.brand ? `  --brand: ${o.brand};\n  --on-brand: ${on(o.brand)};\n  --brand-text: ${asText(o.brand).colour};\n` : ''}}\n`).join('')}`;
export type Book = { id: number; title: string; by: string; shelf: string; free: number; due?: string };
export const books: Book[] = [
  { id: 1, title: 'The Long Shelf', by: 'Ada Moreno', shelf: 'Second floor, M', free: 2 }, { id: 2, title: 'Soup, Slowly', by: 'Tom Achebe', shelf: 'Cooking', free: 1 },
  { id: 3, title: 'How Birds Argue', by: 'Lin Farrow', shelf: 'Nature', free: 0, due: 'Monday' }, { id: 4, title: 'A Short Walk in Rain', by: 'Petra Lund', shelf: 'Travel', free: 3 },
];
export const find = (q: string) => books.filter((b) => (b.title + ' ' + b.by + ' ' + b.shelf).toLowerCase().includes(q.trim().toLowerCase()));
