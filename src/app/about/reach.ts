/** Where the lamp’s shade is on the old page, as a share of its width and height. */
export const lamp = { x: 0.5, y: 0.2 };
export const keep = (v: number, lo: number, hi: number) => Math.min(Math.max(lo, hi), Math.max(Math.min(lo, hi), v));
/** True once the glass is over the lamp. `ratio` is the page’s height for a width of one, so near means the same in every direction. */
export const sees = (x: number, y: number, ratio: number) => Math.hypot(x - lamp.x, (y - lamp.y) * ratio) < 0.09;
/** How far to scroll so a thing from `left` to `right` sits in the middle of the window. Nothing if it can already be seen. */
export const reach = (left: number, right: number, wide: number) => (left >= 0 && right <= wide ? 0 : (left + right - wide) / 2);
