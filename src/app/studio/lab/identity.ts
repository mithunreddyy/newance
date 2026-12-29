export const shapes = {
  Leaf: 'M0 0Q-35 -25 0 -64Q35 -25 0 0Z',
  Fold: 'M-7 0V-64H13L4 -39H14L0 0Z',
  Arc: 'M0 0Q-31 -32 0 -64L9 -57Q-11 -32 9 -7Z',
};

export const original = {
  shape: 'Arc' as keyof typeof shapes, count: 12, tilt: 18, opening: 21,
  ink: '#183d32', paper: '#f3e7cd', spot: '#ed6038',
  start: 28, end: 18, duration: 650,
};
export type Identity = typeof original;

// Every part pivots around its inner tip. Keep the outer tip inside the viewBox.
export function blades({ count, tilt, opening }: Identity) {
  return Array.from({length: count}, (_, i) =>
    `rotate(${i*360/count}) translate(0 ${-opening}) rotate(${tilt})`);
}

export function mix(from: string, to: string, amount: number) {
  return '#' + [1,3,5].map(i => {
    const a = parseInt(from.slice(i,i+2),16), b = parseInt(to.slice(i,i+2),16);
    return Math.round(a+(b-a)*amount).toString(16).padStart(2,'0');
  }).join('');
}

export function palette({ink, paper, spot}: Identity) {
  return {ink, shade: mix(ink,paper,.32), tint: mix(ink,paper,.76), paper, spot};
}

export function easing(p: Identity) {
  return `cubic-bezier(${p.start/100}, 0, ${p.end/100}, 1)`;
}

export function stylesheet(p: Identity) {
  const colours = Object.entries(palette(p)).map(([key,value]) => `  --${key}: ${value};`);
  return [':root {', ...colours, `  --arrival: ${p.duration}ms ${easing(p)};`, '}',
    '@keyframes arrive {', '  from { transform: rotate(-90deg) scale(.35); opacity: 0; }', '}',
    '@media (prefers-reduced-motion: no-preference) {', '  .mark { animation: arrive var(--arrival) both; }', '}', ''].join('\n');
}
