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
