export type Point = { at: number; to: number };
/** Half degrees between 10 and 26, quarter hours from midnight. The last point runs on into the next morning. */
export const low = 10, high = 26, quarters = 96, apart = 2;
export const day: Point[] = [{ at: 24, to: 20 }, { at: 34, to: 16.5 }, { at: 68, to: 19 }, { at: 90, to: 15 }];
export const snap = (v: number) => Math.round(Math.max(low, Math.min(high, v)) * 2) / 2;
export function now(points: Point[], q: number) { let t = points[points.length - 1]?.to ?? 16; for (const p of points) if (p.at <= q) t = p.to; return t; }
/** Points never pass each other, and stay half an hour apart. */
export function pull(points: Point[], i: number, at: number, to: number): Point[] {
  const min = i ? points[i - 1].at + apart : 0, max = i < points.length - 1 ? points[i + 1].at - apart : quarters - apart, next = { at: Math.round(Math.max(min, Math.min(max, at))), to: snap(to) };
  return next.at === points[i].at && next.to === points[i].to ? points : points.map((p, k) => (k === i ? next : p));
}
/** A new point goes in the longest stretch. Six is as many as a day needs. */
export function split(points: Point[]): Point[] {
  if (points.length > 5) return points;
  let best = -1, size = apart * 2 - 1;
  points.forEach((p, i) => { const end = points[i + 1]?.at ?? quarters; if (end - p.at > size) { size = end - p.at; best = i; } });
  return best < 0 ? points : [...points.slice(0, best + 1), { at: points[best].at + Math.round(size / 2), to: points[best].to }, ...points.slice(best + 1)];
}
export const drop = (points: Point[], i: number) => (points.length > 1 ? points.filter((_, k) => k !== i) : points);
export const clock = (q: number) => { const h = Math.floor(q / 4) % 24, m = (q % 4) * 15; return `${h % 12 || 12}${m ? '.' + m : ''} ${h < 12 ? 'am' : 'pm'}`; };
/** Warmth above ten degrees, added up over the day, against holding the warmest temperature all day. */
export function saved(points: Point[]) { let sum = 0, top = 0; for (let q = 0; q < quarters; q++) { const t = now(points, q) - low; sum += t; top = Math.max(top, t); } return top ? Math.round((1 - sum / (top * quarters)) * 100) : 0; }
export const turn = (deg: number) => snap(low + (Math.max(-135, Math.min(135, deg)) + 135) / 270 * (high - low));
export const angle = (t: number) => -135 + (t - low) / (high - low) * 270;

/** How the dial behaves: how big each click is, and the warmest anybody can turn it to. */
export type Feel = { click: 0.5 | 1; most: number };
export const feel: Feel = { click: 0.5, most: 26 };
export const allow = (v: number, f: Feel) => Math.max(low, Math.min(f.most, Math.round(v / f.click) * f.click));
export type Room = { name: string; by: number; on: boolean };
export const rooms: Room[] = [{ name: 'Living room', by: 0, on: true }, { name: 'Bedroom', by: -2, on: true }, { name: 'Bathroom', by: 1.5, on: true }, { name: 'Spare room', by: -4, on: false }];
/** A room follows the house, a few degrees either side. Off means it is only kept from freezing. */
export const warmth = (house: number, r: Room) => (r.on ? snap(house + r.by) : low);
