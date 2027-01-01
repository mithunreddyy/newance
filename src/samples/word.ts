// The visitor's word as it goes round the site. Nothing here touches the page.
export const ours = 'newance', long = 10;
/** The word, if the visitor gave one of their own. */
export const given = (word: string) => { const w = word.trim(); return w === ours ? '' : w; };

/** About how wide a word is in our headline letters, in ems. Never less than it is for the letters we have. */
export const span = (word: string) => Math.max(1.6, [...word].reduce((t, c) => t + (/[MWmw@%&£ÆæŒœ]/.test(c) ? 0.94 : /[ijlI1 .,'’:;|!]/.test(c) ? 0.34 : /\p{Lu}/u.test(c) ? 0.68 : /[\x21-\u024f]/.test(c) ? 0.61 : 1.05), 0));

export const stars = ['', 'website', 'animation', 'brand-identity'] as const;
/** What goes after the # in a poster's link. Browsers never send that part to a server. */
export const fold = (word: string, star: string) => new URLSearchParams({ word: word.trim(), ...(star && { star }) }).toString();
/** Opens a poster's link. Anything that isn't one gives null. A long word is cut to what the field takes. */
export function unfold(hash: string) {
  const q = new URLSearchParams(hash.replace(/^#/, '')), word = [...(q.get('word') ?? '').replace(/[\p{Cc}\p{Cf}]/gu, '').trim()].slice(0, long).join('').trim(), star = q.get('star') ?? '';
  return word ? { word, star: stars.find((s) => s === star) ?? '' } : null;
}
/** The first line of the brief. */
export const opening = (word: string) => (given(word) ? `It’s called ${given(word)}.` : '');
