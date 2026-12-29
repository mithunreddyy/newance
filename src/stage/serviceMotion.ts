// Starting poses in the stage's coordinates. The artwork itself owns the final pose.
// Each row returns x, y, depth, pitch, yaw and delay in seconds.
type Pose = [number, number, number, number, number, number];

export function servicePose(name: string, i: number, x: number, y: number): Pose {
  const side = i % 2 ? 1 : -1;
  switch (name) {
    case 'brand-identity': // Print the type, then fan the swatches out of the mark.
      return [-x * .85, -y * .8, -15, 0, side * .45, i * .052];
    case 'pitch-deck':
      return [-x, -y, -i * 3, .65, -.15, i * .105];
    case 'design-system': // Turn the tiles face up from the top left.
      return [0, 0, -16, 0, 1.48, .004 * (x - y + 90)];
    case 'animation':
      return i < 5 ? [0, -22 * Math.sin(i * Math.PI / 4), -8, 1.5, 0, i * .085]
        : [i === 5 ? 0 : -53, -5, 0, 0, 0, .36];
    case 'website':
      return [i === 2 ? 12 : 0, i ? -15 : 10, -22, i ? -.38 : 0, 0, i * .07];
    case 'framer-webflow':
      return [-x * .85, 0, -12, 0, x * .021, i * .055];
    case 'web-app':
      return [0, i ? -14 : 0, -5, i === 0 ? 0 : 1.32, 0, i * .064];
    case 'mobile-app':
      return [i === 2 ? 0 : side * 17, i === 2 ? -16 : side * 6, -8, 0, side * .85, i * .14];
    case 'design-engineering':
      return [x * .23, y * .23, -20, .32, side * .32, .06 * i];
    case 'full-stack':
      return [0, -y * .95, -18, 1.08, 0, .12 * i];
    case 'ai-agents':
      return [side * 13, -8, -16, 0, side * .5, i === 4 ? 0 : .12 * (i+1)];
    case 'automations':
      return i === 0 ? [0,0,0,0,0,0] : [i === 5 ? 0 : -14, i === 5 ? -16 : 0, -12, 0, 1.26, i * .1];
    default: return [0,0,0,0,0,0];
  }
}
