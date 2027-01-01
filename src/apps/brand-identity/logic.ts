export const inks = { Night: '#1b2f3a', River: '#44697a', Foam: '#f1ede1', Silt: '#c9bda6', Reed: '#4d5d45' } as const;
export type Ink = keyof typeof inks;
export type Notice = { kind: 'Poster' | 'Badge' | 'Board'; title: string; when: string; where: string; degrees: number; ground: Ink; type: Ink };
export const first: Notice = { kind: 'Poster', title: 'First light swim', when: 'Saturday, 6.40 am', where: 'Meet at the weir', degrees: 12, ground: 'River', type: 'Foam' };

const channel = (n: number) => { const c = n / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const light = (hex: string) => [1, 3, 5].reduce((t, i, k) => t + channel(parseInt(hex.slice(i, i + 2), 16)) * [0.2126, 0.7152, 0.0722][k], 0);
export function contrast(a: string, b: string) { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); }
/** Type has to be readable from across a river bank. Three to one is the least for big letters. */
export const reads = (ground: Ink, type: Ink) => contrast(inks[ground], inks[type]) >= 3;
export const partners = (ground: Ink) => (Object.keys(inks) as Ink[]).filter((k) => k !== ground && reads(ground, k));
/** A new ground keeps the type colour if it still reads, and swaps it if it doesn’t. */
export const onto = (n: Notice, ground: Ink): Notice => ({ ...n, ground, type: n.type !== ground && reads(ground, n.type) ? n.type : partners(ground)[0] });
/** Lines for a big title: whole words only, and a word that is too long is cut, not lost. */
export function lines(title: string, most: number): string[] {
  const out: string[] = [];
  for (const word of title.trim().split(/\s+/).filter(Boolean)) {
    const bits = word.match(new RegExp(`.{1,${most}}`, 'gu')) ?? [];
    for (const bit of bits) { const last = out[out.length - 1]; if (last && last.length + bit.length + 1 <= most && bits.length === 1) out[out.length - 1] = last + ' ' + bit; else out.push(bit); }
  }
  return out;
}
/** What the club’s own safety sheet says about a water temperature. */
export const advice = (c: number) => (c < 6 ? 'Two minutes. Bring a coat.' : c < 11 ? 'Short swim. Warm hat after.' : c < 16 ? 'Ten minutes is plenty.' : 'Stay in as long as you like.');
/** The whiskers and the second wave fill in when the mark is tiny, so they go. */
export const small = (px: number) => px < 40;

export type Swim = { id: number; day: string; date: number; at: string; name: string; where: string; far: string; room: number; who: string[] };
export const members = ['Ida Moreau', 'Kit Osei', 'Lorna Webb', 'Mateus Reis', 'Nell Hart', 'Priya Nair', 'Rafe Dunn', 'Sol Ekberg', 'Tamsin Cole', 'Uri Blum', 'Wen Zhao', 'Yara Haddad'];
const but = (n: string) => members.filter((x) => x !== n);
export const swims: Swim[] = [
  { id: 1, day: 'Saturday', date: 14, at: '6.40 am', name: 'First light', where: 'the weir', far: '800 m', room: 12, who: but('Nell Hart').slice(0, 9) }, { id: 2, day: 'Saturday', date: 14, at: '10 am', name: 'Learners', where: 'Mill pool', far: '200 m', room: 8, who: members.slice(5, 9) },
  { id: 3, day: 'Sunday', date: 15, at: '7 am', name: 'Bridge to bridge', where: 'Stone bridge', far: '2.1 km', room: 10, who: [...members.slice(0, 5), ...members.slice(6, 9)] }, { id: 4, day: 'Wednesday', date: 18, at: '6.15 pm', name: 'After work', where: 'the weir', far: '1 km', room: 12, who: members.slice(7) },
];
/** The last fourteen mornings, in degrees. */
export const river = [15, 15, 14, 14, 13.5, 14, 13, 12.5, 13, 12, 12.5, 12, 11.5, 12];
/** Under eight degrees every swim is off. */
export const off = (c: number) => c < 8;
/** Books a place, or gives it back. A full swim takes nobody else. */
export const book = (all: Swim[], id: number, name: string) => all.map((s) => (s.id !== id ? s : s.who.includes(name) ? { ...s, who: s.who.filter((n) => n !== name) } : s.who.length < s.room ? { ...s, who: [...s.who, name] } : s));
