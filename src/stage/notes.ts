export type Note = { x: number; y: number; text: string };

export const CARD = { w: 340, h: 176, gap: 16 };
/** True when the cards belong on the left: more marks sit near the right edge, where the cards would cover them. */
export const onLeft = (notes: Note[]) => notes.filter((n) => n.x > 0.75).length > notes.filter((n) => n.x < 0.25).length;

/** How far down each card hangs: level with its mark, never on another card, never past the ends. `top` and `h` are the page's place in a room `tall` high. */
export function settle(notes: Note[], top: number, h: number, tall: number) {
  const step = CARD.h + CARD.gap, y = notes.map((n) => top + n.y * h - CARD.h / 2), order = y.map((_, i) => i).sort((a, b) => y[a] - y[b] || a - b);
  order.forEach((i, k) => { y[i] = Math.max(y[i], k ? y[order[k - 1]] + step : 0); });
  order.reverse().forEach((i, k) => { y[i] = Math.min(y[i], k ? y[order[k - 1]] - step : tall - CARD.h); });
  return y;
}

/** The colours a picture uses most, largest first. Close ones count as one. `data` is red, green, blue, alpha for every pixel. */
export function colours(data: ArrayLike<number>, most = 5) {
  const bins = new Map<number, number[]>();
  for (let i = 0; i + 3 < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4), b = bins.get(key) ?? [0, 0, 0, 0];
    b[0]++; for (let c = 0; c < 3; c++) b[c + 1] += data[i + c]; bins.set(key, b);
  }
  const kept: number[][] = [];
  for (const [n, r, g, b] of [...bins.values()].sort((a, z) => z[0] - a[0])) {
    const c = [r / n, g / n, b / n], near = kept.find((k) => Math.hypot(k[1] - c[0], k[2] - c[1], k[3] - c[2]) < 48);
    if (near) near[0] += n; else kept.push([n, ...c]);
  }
  return kept.sort((a, z) => z[0] - a[0]).slice(0, most).map((k) => '#' + k.slice(1).map((v) => Math.round(v).toString(16).padStart(2, '0')).join(''));
}
