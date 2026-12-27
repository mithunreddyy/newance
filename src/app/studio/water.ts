/** Letters across and down. Heights and speeds are kept letter by letter. */
export type Water = { across: number; down: number; height: number[]; speed: number[]; /** Letters under the stone. */ stone: boolean[] };

export const still = (across: number, down: number): Water => {
  const n = across * down;
  return { across, down, height: Array(n).fill(0), speed: Array(n).fill(0), stone: Array(n).fill(false) };
};

/** One sixtieth of a second. The edges and the stone send a wave back, and it loses a little each time. */
export function step({ across, down, height, speed, stone }: Water) {
  const next = (i: number, inside: boolean, j: number) => (inside && !stone[j] ? height[j] : height[i]);
  height.forEach((h, i) => {
    if (stone[i]) return;
    const x = i % across, y = Math.floor(i / across);
    const pull = next(i, x > 0, i - 1) + next(i, x < across - 1, i + 1) + next(i, y > 0, i - across) + next(i, y < down - 1, i + across) - 4 * h;
    speed[i] = (speed[i] + 0.2 * pull - 0.004 * h) * 0.98;
  });
  speed.forEach((v, i) => { if (!stone[i]) height[i] += v; });
}

/** Push the water at a point, measured in letters. Up is heavier, down is thinner. */
export function splash(water: Water, x: number, y: number, force: number, wide = 1.5) {
  water.height.forEach((h, i) => {
    if (water.stone[i]) return;
    const far = Math.hypot((i % water.across) + 0.5 - x, Math.floor(i / water.across) + 0.5 - y);
    water.height[i] = Math.max(-1.6, Math.min(1.6, h + force * Math.exp(-((far / wide) ** 2))));
  });
}

/** Cover the letters near a point, and leave the rest. */
export function cover(water: Water, under: (x: number, y: number) => boolean) {
  water.stone = water.height.map((_, i) => under((i % water.across) + 0.5, Math.floor(i / water.across) + 0.5));
  water.stone.forEach((s, i) => { if (s) water.height[i] = water.speed[i] = 0; });
}

export const settled = ({ height, speed }: Water) => height.every((h, i) => Math.abs(h) < 0.03 && Math.abs(speed[i]) < 0.012);
