// Desk coordinates stay proportional when the window changes size.
export type Pose = { x: number; y: number; angle: number };
export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const radians = Math.PI / 180;

export function camera(width: number, height: number, turn: number, above: boolean) {
  const columns = width / height < 1.18 ? 3 : 4;
  const tilt = above ? 0 : columns === 3 ? 21 : 34;
  const cos = Math.cos(turn * radians), sin = Math.sin(turn * radians);
  const slope = Math.sin(tilt * radians), rise = Math.cos(tilt * radians);
  const distance = 2.7 * Math.max(width, height);
  const aspect = clamp(width / height * rise, columns === 3 ? .72 : 1.48, columns === 3 ? 1.16 : 2.2);
  const span = Math.abs(cos) * aspect + Math.abs(sin);
  const depth = Math.abs(sin) * aspect + Math.abs(cos);
  const h = (above || columns === 3 ? .95 : .88) * Math.min(width / span, height / (depth * rise));
  const scale = distance / (distance + h * depth * slope / 2);
  const w = h * aspect * scale;
  const size = Math.min(w / columns, h * scale / (12 / columns) * 1.32);
  // Intersect the camera ray with the desk before undoing the table rotation.
  function project(x: number, y: number) {
    const v = y / (rise + y * slope / distance);
    const u = x * (1 - v * slope / distance);
    return { x: (cos * u + sin * v) / w, y: (cos * v - sin * u) / (h * scale) };
  }
  return { width: w, height: h * scale, distance, tilt, columns, size, project };
}

export function layout(i: number, columns: number): Pose {
  return { x: (i % columns + .5) / columns, y: (Math.floor(i / columns) + .5) / (12 / columns),
    angle: [-9, 5, -4, 8, 3, -6, 5, -8, -4, 6, -5, 7][i] };
}

export function confine(p: Pose, w: number, h: number, view: ReturnType<typeof camera>) {
  const c = Math.abs(Math.cos(p.angle * radians)), s = Math.abs(Math.sin(p.angle * radians));
  const x = (w * c + h * s) / (2 * view.width), y = (h * c + w * s) / (2 * view.height);
  return { x: clamp(p.x, x, 1 - x), y: clamp(p.y, y, 1 - y), angle: p.angle };
}

type Piece = { pose: Pose; size: { width: number; height: number; depth: number } };

// Project the two footprints onto each edge normal. A gap on any axis
// means the sheets can lie beside each other, even when both are turned.
function overlaps(a: Piece, b: Piece, view: ReturnType<typeof camera>) {
  const dx = (a.pose.x-b.pose.x)*view.width, dy = (a.pose.y-b.pose.y)*view.height;
  for (const piece of [a,b]) {
    for (const axis of [piece.pose.angle, piece.pose.angle+90]) {
      const radius = ({ pose, size }: Piece) => {
        const t = (pose.angle-axis)*radians;
        return (Math.abs(Math.cos(t))*size.width+Math.abs(Math.sin(t))*size.height)/2;
      };
      if (Math.abs(dx*Math.cos(axis*radians)+dy*Math.sin(axis*radians)) >= radius(a)+radius(b)) return false;
    }
  }
  return true;
}

export function elevations(items: Piece[], order: number[], view: ReturnType<typeof camera>) {
  const levels = items.map(() => 0);
  const placed: number[] = [];
  for (const i of [...items.keys()].filter(i => !order.includes(i)).concat(order)) {
    for (const j of placed) {
      if (overlaps(items[i],items[j],view)) levels[i] = Math.max(levels[i],levels[j]+items[j].size.depth+.5);
    }
    placed.push(i);
  }
  return levels;
}
