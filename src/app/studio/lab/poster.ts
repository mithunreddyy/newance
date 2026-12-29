export const blocks = [
  ['Bends', 'M0 0H160A160 160 0 0 1 0 160Z'],
  ['Rings', 'M0 0H160A160 160 0 0 1 0 160V92A92 92 0 0 0 92 0Z'],
  ['Folds', 'M0 0H160L0 160V80L80 0Z'],
] as const;

export const inks = [
  ['Pine', '#f7f3e6', '#163d31', '#ee6038', '#afbfaf'],
  ['Night', '#19221f', '#fff8e8', '#ff7047', '#91ac9b'],
  ['Clay', '#f3b894', '#351f1d', '#a7351e', '#fff3d8'],
] as const;

export const initial = {
  title: 'Off Grid', caption: 'Print & motion', weight: 600, ink: 0, block: 0,
  colours: [3,2,2,4, 2,3,3,2, 2,3,3,2, 4,2,2,3],
  stamp: '0010001110111111100011000'.split('').map(v => v === '1'),
  inset: 0,
  turns: [0, 1, 2, 3, 3, 2, 1, 0, 0, 1, 0, 3, 1, 2, 3, 2],
  motion: 'Wave', seconds: 4,
};
export type Print = typeof initial;

// The pattern returns to its exact starting pose after one revolution.
export function rotation(cell: number, motion: string, progress: number) {
  const x = cell % 4, y = Math.floor(cell / 4);
  const delay = motion === 'Wave' ? (x + y) / 12 : motion === 'Cascade' ? cell / 24 : 0;
  const t = Math.min(1, Math.max(0, (progress - delay) / (1 - delay)));
  const direction = motion === 'Counterturn' && (x + y) % 2 ? -1 : 1;
  return direction * 360 * t * t * (3 - 2 * t);
}

export function pattern(p: Print) {
  if (blocks[p.block]) return blocks[p.block][1];
  return p.stamp.map((filled, i) => filled
    ? `M${i % 5 * 32} ${Math.floor(i / 5) * 32}h32v32h-32Z` : '').join('');
}

// Carry the ink and orientation with each block, including when copying a quadrant.
export function arrange(p: Print, layout: 'Rotate' | 'Repeat' | 'Pinwheel') {
  const turns = [], colours = [];
  for (let i = 0; i < 16; i++) {
    const x = i % 4, y = Math.floor(i / 4);
    let source = (y % 2) * 4 + x % 2, quarter = 0;
    if (layout === 'Rotate') {
      source = (3 - x) * 4 + y;
      quarter = 1;
    } else if (layout === 'Pinwheel') {
      source = i;
      while (source % 4 >= 2 || source >= 8) {
        source = (3 - source % 4) * 4 + Math.floor(source / 4);
        quarter++;
      }
    }
    turns.push((p.turns[source] + quarter) % 4);
    colours.push(p.colours[source]);
  }
  return {turns, colours};
}
