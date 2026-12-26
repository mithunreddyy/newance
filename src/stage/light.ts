/** Where the light comes from, its colour, and the window: how it leans, how strong, how far across, and how much of the light is a lamp. */
export type Light = [x: number, y: number, z: number, r: number, g: number, b: number, lean: number, window: number, across: number, lamp: number];

// Hour, then the light. Colours stay pale: page text sits straight on this wall.
const hours: [number, Light][] = [
  [0, [-0.22, 0.6, 0.77, 1, 0.9, 0.74, -0.5, 0, -40, 1]],
  [5, [-0.3, 0.6, 0.74, 1, 0.91, 0.78, -0.9, 0, -60, 1]],
  [7, [-0.52, 0.34, 0.78, 1, 0.92, 0.84, -0.95, 0.9, -58, 0]],
  [12.5, [-0.16, 0.5, 0.85, 1, 0.99, 0.96, -0.12, 0.75, -8, 0]],
  [17, [0.42, 0.36, 0.83, 1, 0.91, 0.76, 0.8, 1, 46, 0]],
  [18.75, [0.54, 0.28, 0.8, 1, 0.82, 0.66, 1.05, 1, 64, 0]],
  [20.5, [0.2, 0.55, 0.8, 1, 0.89, 0.73, 1.1, 0, 60, 1]],
  [24, [-0.22, 0.6, 0.77, 1, 0.9, 0.74, -0.5, 0, -40, 1]],
];

/** The light in the studio at any hour from 0 to 24. */
export function lightAt(h: number): Light {
  const t = Math.min(24, Math.max(0, h)), i = Math.max(1, hours.findIndex(([at]) => at >= t)), [a, from] = hours[i - 1], [b, to] = hours[i], k = (t - a) / (b - a);
  return from.map((v, n) => v + (to[n] - v) * k) as Light;
}
