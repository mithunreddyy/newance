import { EYE, FULL, RAISE, letters } from '@/components/letters';
import { services } from '@/data/services';

// Each form is a picture cut into boards. A board has a place in the picture, a depth in the room, and its own drawing.
// One piece in each picture is lit: the detail worth noticing.

const INK = '#1d1c19', PAPER = '#fffdf6', BONE = '#f1ecdf', LINE = '#ddd7c8', SOFT = '#6b665b', COAL = '#34322c', MIST = '#d9d4c6', SAND = '#c9c0ad', LIT = '#d3f52e';
const CHALK = { ground: '#ece7da' }, STONE = { ground: '#e2dccd' }, CLAY = { ground: '#ddd5c4' }, FOG = { ground: '#e6e3d9' }, DEEP = { ground: '#1f1e1b', dark: true };

type G = CanvasRenderingContext2D;
export type Board = { x: number; y: number; w: number; h: number; z: number; fill: string; draw?: (p: Pen) => void; r?: number; lean?: [number, number]; edge?: number };
/** Every board has squircle corners. A thin one is as round as it can be. */
export const corner = (b: Board) => Math.min(b.r ?? 30, b.w / 2, b.h / 2);
export type Form = { ground: string; dark?: boolean; w: number; h: number; view?: [number, number]; deck?: boolean; boards: Board[] };

let family = 'sans-serif';
export const useFont = (f: string) => { family = f; };

type Look = { size?: number; weight?: number; col?: string; align?: CanvasTextAlign; gap?: number };
class Pen {
  constructor(public g: G, public w: number, public h: number, public fill: string) {}
  box(x: number, y: number, w: number, h: number, col: string, r = 0) { this.g.fillStyle = col; this.g.beginPath(); this.g.roundRect(x, y, w, h, r); this.g.fill(); return this; }
  ring(x: number, y: number, w: number, h: number, col: string, r = 0, wide = 2) { this.g.strokeStyle = col; this.g.lineWidth = wide; this.g.beginPath(); this.g.roundRect(x, y, w, h, r); this.g.stroke(); return this; }
  dot(x: number, y: number, r: number, col: string) { this.g.fillStyle = col; this.g.beginPath(); this.g.arc(x, y, r, 0, 7); this.g.fill(); return this; }
  line(pts: number[][], col = LINE, wide = 2, dash: number[] = []) { const { g } = this; g.strokeStyle = col; g.lineWidth = wide; g.lineJoin = g.lineCap = 'round'; g.setLineDash(dash); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.setLineDash([]); return this; }
  path(d: string, x: number, y: number, k: number, col: string, wide = 0) { const { g } = this; g.save(); g.translate(x, y); g.scale(k, k); if (wide) { g.strokeStyle = col; g.lineWidth = wide / k; g.lineCap = 'round'; g.stroke(new Path2D(d)); } else { g.fillStyle = col; g.fill(new Path2D(d)); } g.restore(); return this; }
  /** One line for each part. `y` is the first baseline. */
  say(text: string | string[], x: number, y: number, { size = 22, weight = 500, col = INK, align = 'left', gap = size * 1.3 }: Look = {}) {
    const { g } = this; g.font = `${weight} ${size}px ${family}`; g.letterSpacing = `${size > 40 ? -0.03 * size : size > 26 ? -0.015 * size : 0}px`; g.fillStyle = col; g.textAlign = align;
    [text].flat().forEach((l, i) => g.fillText(l, x, y + i * gap)); return this;
  }
  button(text: string, x: number, y: number, w: number, solid = true, col = INK) { if (solid) this.box(x, y, w, 52, col, 18); else this.ring(x + 1, y + 1, w - 2, 50, col, 17, 2); return this.say(text, x + w / 2, y + 34, { size: 21, weight: 600, align: 'center', col: solid ? PAPER : col }); }
}
/** Paints one board with its corner at the origin. */
export function board(g: G, b: Board, round = false) {
  g.beginPath(); g.roundRect(0, 0, b.w, b.h, round ? corner(b) : 0); g.fillStyle = b.fill; g.fill(); g.clip();
  b.draw?.(new Pen(g, b.w, b.h, b.fill));
}
/** Lays every board of a form out on one sheet and says where each one went, from 0 to 1. */
export function paint(g: G, name: string, W: number, H: number) {
  const { boards } = formOf(name), order = boards.map((_, i) => i).sort((a, b) => boards[b].h - boards[a].h), at: number[][] = [], pad = 8;
  let k = 2.2;
  for (; k > 0.2; k *= 0.96) {
    let x = 0, y = 0, tall = 0, fits = true;
    for (const i of order) {
      const w = boards[i].w * k + pad * 2, h = boards[i].h * k + pad * 2;
      if (x + w > W) { x = 0; y += tall; tall = 0; }
      if (x + w > W || y + h > H) { fits = false; break; }
      at[i] = [x + pad, y + pad]; x += w; tall = Math.max(tall, h);
    }
    if (fits) break;
  }
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  return boards.map((b, i) => {
    const [x, y] = at[i]; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = b.fill; g.fillRect(x - pad, y - pad, b.w * k + pad * 2, b.h * k + pad * 2);
    g.save(); g.setTransform(k, 0, 0, k, x, y); board(g, b); g.restore();
    return [x / W, y / H, (b.w * k) / W, (b.h * k) / H];
  });
}

const tick = 'M0 6L5 11L14 0';

/** A house in the hills, in flat planes. */
const house = (p: Pen) => {
  const { w, h } = p, X = (n: number) => n * w, Y = (n: number) => n * h, shape = (col: string, ...n: number[]) => p.path('M' + n.map((v, i) => (i % 2 ? Y(v) : X(v))).join(' ') + 'Z', 0, 0, 1, col);
  p.box(0, 0, w, h, '#e7e2d4'); p.dot(X(0.79), Y(0.2), h * 0.07, '#f4efe2');
  shape('#cfc8b7', 0, 0.52, 0.3, 0.36, 0.62, 0.5, 1, 0.34, 1, 1, 0, 1); shape('#aaa28f', 0, 0.68, 0.42, 0.56, 1, 0.7, 1, 1, 0, 1);
  shape('#f3efe4', 0.24, 0.42, 0.74, 0.42, 0.74, 0.5, 0.24, 0.5); shape('#d5cdbd', 0.24, 0.5, 0.74, 0.5, 0.7, 0.54, 0.3, 0.54);
  shape('#3f3c35', 0.32, 0.54, 0.68, 0.54, 0.68, 0.76, 0.32, 0.76); shape('#e9dcae', 0.35, 0.57, 0.45, 0.57, 0.45, 0.76, 0.35, 0.76); shape('#77705f', 0.47, 0.57, 0.66, 0.57, 0.66, 0.76, 0.47, 0.76);
  shape('#e6dfd0', 0.6, 0.6, 0.86, 0.6, 0.86, 0.8, 0.6, 0.8); shape('#c8bfad', 0.86, 0.6, 0.91, 0.63, 0.91, 0.8, 0.86, 0.8);
  shape('#8f8876', 0, 0.78, 0.5, 0.74, 1, 0.8, 1, 1, 0, 1); shape('#c9c4b2', 0.36, 0.76, 0.46, 0.76, 0.62, 1, 0.3, 1);
  [[0.1, 0.3, 0.5], [0.17, 0.42, 0.42], [0.95, 0.36, 0.5]].forEach(([x, y, l]) => { p.line([[X(x), Y(y)], [X(x), Y(y + l)]], '#3a372f', 5); p.g.fillStyle = '#5d584b'; p.g.beginPath(); p.g.ellipse(X(x), Y(y), w * 0.036, h * 0.17, 0, 0, 7); p.g.fill(); });
};
const heads = (p: Pen, x: number, y: number, title: string, text?: string) => { p.say(title, x, y, { size: 28, weight: 600 }); if (text) p.say(text, x, y + 34, { size: 20, col: SOFT }); };
/** The letter that is different. Its eye takes the second colour. */
const e = (p: Pen, x: number, y: number, k: number, col: string, eye: string) => p.path(letters.e, x, y, k, col).path(EYE, x, y, k, eye);
const wordmark = (p: Pen, x: number, y: number, k: number, col: string, eye: string) => [...'newance.'].forEach((l, i) => {
  const X = x + FULL.at[i] * k;
  if (l === '.') p.dot(X + 11.5 * k, y + 82.6 * k, 11.5 * k, col);
  else if (i === 1) e(p, X, y - RAISE * k, k, col, eye);
  else { p.path(letters[l as keyof typeof letters], X, y, k, col); if (l === 'e') p.path(EYE, X, y, k, p.fill); }
});

/** One drawing painted over many boards. Each board shows its own part, in its own colour, with a narrow gap between them. A tile is x, y, width, height, depth, board colour, paint colour and anything else on it. */
type Tile = [number, number, number, number, number, string, string, ((p: Pen) => void)?];
const across = (paint: (p: Pen, col: string) => void, tiles: Tile[]): Board[] => tiles.map(([x, y, w, h, z, fill, col, extra]) => ({
  x, y, w: w - 10, h: h - 10, z, fill, r: 44, draw: (p) => { p.g.save(); p.g.translate(-x, -y); paint(p, col); p.g.restore(); extra?.(p); },
}));
/** Shifts one board and what is painted on it. */
const moved = (i: number, by: number, boards: Board[]) => boards.map((b, k) => (k === i ? { ...b, y: b.y + by } : b));
const swatches = (p: Pen) => [COAL, SAND, LIT].forEach((c, i) => p.dot(p.w / 2 + (i - 1) * p.w * 0.2, p.h / 2, p.w * 0.14, c));
const arc = (p: Pen) => { const at = (t: number) => [p.w * (0.12 + t * 0.76), p.h * (0.8 - Math.sin(t * Math.PI) * 0.55)]; p.line(Array.from({ length: 25 }, (_, i) => at(i / 24)), '#77705f', 2, [2, 10]); [0.12, 0.36, 0.68].forEach((t, i) => { p.g.globalAlpha = [0.25, 0.5, 1][i]; const [x, y] = at(t); p.dot(x, y, p.h * 0.09, BONE); }); p.g.globalAlpha = 1; };
const chat = (p: Pen) => p.box(34, 34, 330, 66, '#4d4a42', 20).say('Are you open on Saturday?', 58, 75, { size: 22, col: BONE }).box(p.w - 424, 118, 390, 66, PAPER, 20).say('Yes, from nine until one.', p.w - 400, 159, { size: 22 });
/** A price is a dollar sign and three figures, on four boards. Three things change it, one under each figure. No price yet, a line to fill in. */
const prices: Record<string, Form> = Object.fromEntries(services.map((s) => [`price-${s.slug}`, { ...STONE, deck: true, w: 1190, h: 450, boards: across((p, col) => [...s.from].forEach((c, i) => p.say(c, 138 + i * 300, 388, { size: 440, weight: 600, align: 'center', col })), [
  [0, 0, 300, 460, 0, COAL, BONE], [300, 0, 300, 460, 34, LIT, INK], [600, 0, 300, 460, 8, PAPER, INK], [900, 0, 300, 460, 22, SAND, INK],
]) }]));

const passed: Form = { ...DEEP, w: 1180, h: 820, boards: [
    { x: -30, y: 290, w: 1240, h: 8, z: -6, fill: '#8a8474' },
    ...([['Order arrives', '9:02', 'M4 10h40l-5 26H10z', PAPER], ['Payment found', '9:02', 'M4 24l12 12L44 8', MIST], ['Invoice sent', '9:03', 'M6 6h36v36H6zM14 18h20M14 28h12', SAND], ['Sheet filled in', '9:03', 'M4 8h40v32H4zM4 24h40M24 8v32', BONE]] as const).map(([t, at, d, fill], i): Board => ({
      x: [0, 296, 592, 888][i], y: [150, 90, 170, 110][i], w: 290, h: 300, z: [4, 16, -2, 10][i], fill, edge: 1, lean: [[0.05, 0], [0, 0.04], [-0.04, 0], [-0.07, 0]][i] as [number, number],
      draw: (p) => p.path(d, 34, 40, 1.5, INK, 5).say(t, 34, 214, { size: 32, weight: 600 }).say(at, 34, 254, { size: 23, col: i % 2 ? '#57534a' : SOFT }),
    })),
    { x: 210, y: 470, w: 560, h: 300, z: 36, fill: LIT, lean: [-0.05, 0.03], draw: (p) => p.say(['Paid $490 short.', 'Did you agree?'], 38, 86, { size: 52, weight: 600, gap: 58 }).say('Everything else is done.', 38, 188, { size: 24 }).button('Yes, I did', 38, 218, 160).button('No, ask them', 214, 218, 190, false) },
  ] };

export const forms = {
  // The name on the wall. The e hangs nearer and higher than the rest.
  mark: { ...CHALK, w: 1210, h: 400, boards: moved(1, -26, across((p, col) => wordmark(p, 44, 104, 1.8, col, p.fill === LIT ? BONE : p.fill), ([[0, 1, COAL, BONE, 4], [1, 2, LIT, INK, 38], [2, 3, PAPER, INK, 10], [3, 5, MIST, INK, 0], [5, 8, BONE, INK, 16]] as const).map(([from, to, fill, col, z]): Tile => {
    const cut = (i: number) => (i ? i > 7 ? 1220 : 44 + (FULL.left[i] - 3.5) * 1.8 + 5 : 0);
    return [cut(from), 26, cut(to) - cut(from), 384, z, fill, col];
  }))) },
  // Twenty-four the same, and one that isn't.
  notice: { ...CHALK, w: 1000, h: 1000, boards: Array.from({ length: 25 }, (_, i): Board => {
    const odd = i === 8, x = (i % 5) * 202, y = Math.floor(i / 5) * 202;
    return { x: x + (odd ? 14 : 0), y: y - (odd ? 26 : 0), w: 190, h: 190, z: odd ? 40 : 0, r: 44, fill: odd ? LIT : i % 2 ? BONE : PAPER, lean: odd ? [-0.06, 0.05] : undefined, draw: (p) => e(p, 25, 17, 1.4, odd ? INK : i % 2 ? '#e0d9c9' : '#ebe5d6', odd ? PAPER : p.fill) };
  }) },

  // The headline is painted across the boards, so it only reads from one place. One letter of "different" is out of line.
  home: { ...CHALK, w: 1830, h: 830, boards: moved(2, -24, across((p, col) => p.say(p.fill === LIT ? 'e' : ['A little different', 'changes', 'everything.'], p.fill === LIT ? 972 : 34, 214, { size: 236, weight: 600, gap: 268, col }), [
    [0, 0, 628, 290, -4, COAL, BONE], [628, 0, 336, 290, 12, PAPER, INK], [964, 0, 132, 290, 40, LIT, INK], [1096, 0, 406, 290, 8, MIST, INK], [1502, 0, 338, 290, 0, BONE, INK, swatches],
    [0, 290, 500, 270, 16, SAND, INK], [500, 290, 372, 270, 4, PAPER, INK], [872, 290, 560, 270, -2, MIST, INK, house], [1432, 290, 408, 270, 20, INK, BONE, arc],
    [0, 560, 648, 280, 8, BONE, INK], [648, 560, 464, 280, 22, INK, BONE], [1112, 560, 728, 280, 12, COAL, BONE, chat],
  ])) },
  'home-tall': { ...CHALK, w: 770, h: 1030, boards: moved(3, -18, across((p, col) => p.say(p.fill === LIT ? 'e' : ['A little', 'different', 'changes', 'everything.'], p.fill === LIT ? 239 : 26, p.fill === LIT ? 372 : 166, { size: 158, weight: 600, gap: 206, col }), [
    [0, 0, 428, 222, -4, COAL, BONE], [428, 0, 352, 222, 14, MIST, INK, house],
    [0, 222, 234, 206, 10, PAPER, INK], [234, 222, 92, 206, 38, LIT, INK], [326, 222, 454, 206, 4, MIST, INK],
    [0, 428, 344, 206, 16, SAND, INK], [344, 428, 244, 206, 2, PAPER, INK], [588, 428, 192, 206, 20, INK, BONE, arc],
    [0, 634, 440, 206, 6, BONE, INK], [440, 634, 340, 206, 18, INK, BONE], [0, 840, 560, 200, 10, COAL, BONE, chat], [560, 840, 220, 200, 0, BONE, INK, swatches],
  ])) },
  'ai-agents': { ...FOG, w: 1080, h: 960, boards: [
    { x: 80, y: 60, w: 600, h: 130, z: 4, fill: PAPER, r: 28, draw: (p) => p.say(['Is the clinic open', 'on Saturday?'], 36, 58, { size: 32, gap: 42 }) },
    { x: 330, y: 226, w: 660, h: 176, z: 16, fill: COAL, r: 28, draw: (p) => p.say(['Yes, from nine until one.', 'Shall I hold a time for you?'], 36, 62, { size: 32, gap: 42, col: PAPER }).say('From “Opening hours”, page 1', 36, 146, { size: 21, col: MIST }) },
    { x: 80, y: 438, w: 660, h: 130, z: -2, fill: PAPER, r: 28, draw: (p) => p.say(['Can I give my daughter', 'paracetamol for a fever?'], 36, 58, { size: 32, gap: 42 }) },
    { x: 250, y: 604, w: 740, h: 280, z: 34, fill: LIT, r: 28, lean: [-0.05, 0.02], draw: (p) => p.say(['This one is for', 'the doctor'], 40, 82, { size: 54, weight: 600, gap: 56 }).say('The question and the notes have been passed on.', 40, 188, { size: 25 }).button('Answer it', 40, 212, 170) },
    { x: 0, y: 330, w: 250, h: 330, z: -7, fill: SAND, lean: [0.08, 0], draw: (p) => { p.say('Opening hours', 24, 46, { weight: 600 }); for (let i = 0; i < 8; i++) p.line([[24, 84 + i * 26], [i % 3 === 2 ? 150 : 222, 84 + i * 26]], '#b7a994', 4); } },
  ] },
  'brand-identity': { ...DEEP, w: 1140, h: 940, boards: [
    { x: 0, y: 90, w: 600, h: 640, z: 0, fill: PAPER, edge: 1, draw: (p) => { [122, 536].forEach((y) => p.line([[0, y], [600, y]], LINE)); [108, 500].forEach((x) => p.line([[x, 0], [x, 640]], LINE)); e(p, 36, 30, 5.2, INK, LIT); } },
    { x: 540, y: 0, w: 600, h: 240, z: 15, fill: COAL, lean: [0, 0.05], draw: (p) => wordmark(p, 48, 58, 0.8, PAPER, LIT) },
    { x: 640, y: 300, w: 420, h: 250, z: 28, fill: BONE, edge: 1, lean: [-0.07, 0.03], draw: (p) => { e(p, 26, 24, 0.7, INK, LIT); p.say(['Independent design', 'and technology studio'], 34, 178, { size: 25 }); } },
    { x: 660, y: 600, w: 130, h: 290, z: 4, fill: MIST }, { x: 790, y: 600, w: 130, h: 290, z: 12, fill: SAND }, { x: 920, y: 600, w: 130, h: 290, z: -2, fill: '#77705f' },
    { x: 430, y: 610, w: 270, h: 270, z: 36, fill: LIT, r: 60, draw: (p) => e(p, 22, 14, 2.24, INK, PAPER) },
  ] },
  website: { ...CLAY, w: 1200, h: 940, boards: [
    { x: 0, y: 0, w: 1200, h: 96, z: 13, fill: PAPER, draw: (p) => p.say('Forma', 40, 62, { size: 34, weight: 700 }).say('Houses', 760, 58).say('Practice', 890, 58).say('Visit', 1030, 58) },
    { x: 0, y: 96, w: 740, h: 590, z: -3, fill: MIST, draw: house },
    { x: 740, y: 96, w: 460, h: 590, z: 5, fill: PAPER, lean: [-0.05, 0], draw: (p) => p.say(['Houses', 'that keep', 'their trees'], 44, 116, { size: 74, weight: 600, gap: 74 }).say(['We draw around what is', 'already growing there.'], 44, 336, { size: 25, col: SOFT }).button('See the houses', 44, 430, 210) },
    { x: 60, y: 610, w: 330, h: 290, z: 20, fill: BONE, edge: 1, lean: [0.05, 0], draw: (p) => { p.ring(44, 40, 242, 160, INK, 0, 5).line([[160, 40], [160, 120]], INK, 5).line([[160, 160], [160, 200]], INK, 5).line([[160, 120], [286, 120]], INK, 5).dot(222, 162, 15, '#aaa28f'); p.say('Ground floor', 44, 250, { size: 22 }); } },
    { x: 640, y: 640, w: 450, h: 270, z: 34, fill: LIT, lean: [-0.05, 0.03], draw: (p) => p.say(['Come and', 'stand in one'], 36, 76, { size: 50, weight: 600, gap: 52 }).button('Ask for a visit', 36, 176, 210) },
  ] },
  'framer-webflow': { ...STONE, w: 1200, h: 900, boards: [
    { x: 0, y: 60, w: 230, h: 700, z: 10, fill: INK, lean: [0.06, 0], draw: (p) => ['Page', 'Menu', 'Picture', 'Headline', 'Visit form', 'Footer'].forEach((t, i) => { if (i === 3) p.box(14, 30 + i * 56, 202, 48, '#3c3a33', 10); p.say(t, i ? 48 : 30, 62 + i * 56, { col: i === 3 ? PAPER : '#b5afa1' }); }) },
    { x: 230, y: 0, w: 700, h: 460, z: -4, fill: MIST, draw: house },
    { x: 230, y: 460, w: 700, h: 380, z: 3, fill: PAPER, draw: (p) => p.say(['We draw around what is', 'already growing there.'], 50, 270, { size: 25, col: SOFT }) },
    { x: 200, y: 410, w: 640, h: 210, z: 26, fill: PAPER, edge: 1, draw: (p) => { p.say(['Houses that', 'keep their trees'], 78, 94, { size: 72, weight: 600, gap: 72 }); p.ring(16, 16, 608, 178, INK, 0, 4); [[16, 16], [624, 16], [16, 194], [624, 194]].forEach(([x, y]) => p.box(x - 9, y - 9, 18, 18, PAPER).ring(x - 9, y - 9, 18, 18, INK, 0, 4)); } },
    { x: 890, y: 150, w: 310, h: 470, z: 16, fill: BONE, lean: [-0.06, 0], draw: (p) => { heads(p, 32, 58, 'Headline'); [['Size', '72'], ['Weight', '600'], ['Line', '1.0'], ['Phone', '44']].forEach(([a, b], i) => p.box(32, 92 + i * 72, 246, 56, PAPER, 10).say(a, 50, 128 + i * 72, { col: SOFT }).say(b, 260, 128 + i * 72, { align: 'right', weight: 600 })); } },
    { x: 760, y: 660, w: 360, h: 180, z: 36, fill: LIT, lean: [-0.04, 0.03], draw: (p) => p.say(['Your team can', 'change this line'], 32, 72, { size: 36, weight: 600, gap: 42 }).say('Without calling us', 32, 150, { size: 22 }) },
  ] },
  'web-app': { ...FOG, w: 1200, h: 920, boards: [
    { x: 0, y: 40, w: 1140, h: 130, z: 12, fill: PAPER, draw: (p) => p.say('This week', 40, 82, { size: 48, weight: 600 }).button('New job', 940, 40, 160) },
    ...['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d, i): Board => ({ x: i * 228, y: 170, w: 228, h: 620, z: [0, 5, -3, 6, 1][i], fill: i % 2 ? PAPER : BONE, draw: (p) => {
      p.say(d, 28, 52, { weight: 600 }).say(String(12 + i), 200, 52, { align: 'right', col: SOFT });
      [[[90, 120, 'Survey'], [330, 170, 'Fit kitchen']], [[160, 200, 'Tile floor']], [[90, 160, 'Deliver oak']], [[230, 150, 'Paint hall']], [[90, 210, 'Hang doors']]][i].forEach(([y, h, t], k) => p.box(16, +y, 196, +h, (i + k) % 3 === 1 ? COAL : (i + k) % 3 ? SAND : MIST, 12).say(String(t), 34, +y + 40, { weight: 600, col: (i + k) % 3 === 1 ? PAPER : INK }));
    } })),
    { x: 560, y: 520, w: 520, h: 280, z: 34, fill: LIT, lean: [-0.06, 0.03], draw: (p) => p.say(['Two jobs,', 'one van'], 36, 82, { size: 60, weight: 600, gap: 60 }).say('Thursday, from two until four', 36, 184, { size: 23 }).button('Choose one', 36, 206, 180) },
  ] },
  'mobile-app': { ...CLAY, w: 900, h: 980, boards: [
    { x: 60, y: 90, w: 380, h: 780, z: -2, fill: INK, r: 58, lean: [0.08, 0], draw: (p) => { p.say(['Good', 'morning'], 36, 128, { size: 58, weight: 600, col: PAPER, gap: 58 }); [['Bread', '6 am'], ['Milk', '7 am'], ['Flowers', '9 am'], ['Post', '11 am']].forEach(([a, b], i) => p.box(22, 250 + i * 116, 336, 100, '#34322c', 24).say(a, 48, 311 + i * 116, { size: 27, weight: 600, col: PAPER }).say(b, 332, 311 + i * 116, { size: 23, align: 'right', col: '#b5afa1' })); } },
    { x: 400, y: 0, w: 420, h: 860, z: 17, fill: PAPER, r: 62, draw: (p) => { p.box(0, 0, 420, 470, MIST); p.line([[-20, 330], [130, 290], [210, 130], [450, 90]], PAPER, 26).line([[90, -10], [140, 290], [300, 500]], PAPER, 18).line([[70, 306], [130, 290], [210, 130], [300, 114]], COAL, 8).dot(70, 306, 14, COAL).dot(300, 114, 20, PAPER).dot(300, 114, 12, COAL); p.say(['Flowers for', 'number nine'], 38, 548, { size: 44, weight: 600, gap: 48 }).say('Three streets away', 38, 640, { size: 24, col: SOFT }); p.box(28, 684, 364, 72, INK, 24).say('Delivered', 210, 729, { size: 26, weight: 600, col: PAPER, align: 'center' }); } },
    { x: 200, y: 790, w: 520, h: 176, z: 40, fill: LIT, r: 34, lean: [-0.05, 0.03], draw: (p) => p.say(['Nobody is home', 'at number nine'], 34, 66, { size: 40, weight: 600, gap: 44 }).say('Leave it, or ring them?', 34, 146, { size: 23 }) },
  ] },
  automations: passed,
  animation: { ...FOG, w: 1200, h: 880, boards: [
    ...[0, 1, 2, 3, 4].map((i): Board => ({ x: i * 236, y: 60, w: 256, h: 560, z: -4 + i * 8, fill: [BONE, '#e4dece', MIST, '#9d9583', COAL][i], edge: 1, draw: (p) => {
      const at = (t: number) => [118 + (t - i) * 236, 430 - Math.sin((t / 4.6 + 0.02) * Math.PI) * 330];
      p.line(Array.from({ length: 41 }, (_, k) => at(k / 8 - 0.4)), i > 2 ? '#cfc9ba' : '#b3ac9b', 2, [2, 10]);
      [-0.36, -0.24, -0.12].forEach((t, k) => { p.g.globalAlpha = 0.1 + k * 0.1; const [x, y] = at(i + t); p.dot(x, y, 56, i > 2 ? PAPER : INK); }); p.g.globalAlpha = 1;
      const [x, y] = at(i); p.dot(x, y, 56, i > 2 ? PAPER : INK).say(`${i * 6}`, 26, 48, { col: i > 2 ? PAPER : SOFT });
    } })),
    { x: 60, y: 660, w: 1000, h: 170, z: 14, fill: INK, lean: [0, -0.05], draw: (p) => { ['Rise', 'Turn', 'Land'].forEach((t, i) => p.box(130 + [0, 250, 480][i], 30 + i * 40, [330, 300, 360][i], 30, ['#77705f', '#aaa28f', SAND][i], 6).say(t, 34, 53 + i * 40, { size: 20, col: '#cfc9ba' })); } },
    { x: 690, y: 610, w: 10, h: 250, z: 30, fill: LIT }, { x: 640, y: 560, w: 110, h: 56, z: 31, fill: LIT, r: 14, draw: (p) => p.say('Hold', 55, 37, { size: 25, weight: 600, align: 'center' }) },
  ] },
  growth: { ...FOG, w: 1160, h: 900, boards: [
    { x: 0, y: 0, w: 1000, h: 124, z: 10, fill: PAPER, r: 44, draw: (p) => p.ring(44, 42, 32, 32, INK, 16, 4).line([[72, 72], [84, 84]], INK, 4).say('folding oak table for a small flat', 112, 76, { size: 34 }) },
    ...['Tables, all of them', 'Ten tables for flats', 'Oak, pine and ash', 'Furniture near you'].map((t, i): Board => ({ x: 40, y: 160 + i * 178, w: 860, h: 166, z: [0, -5, 3, -3][i], fill: i % 2 ? PAPER : BONE, draw: (p) => p.say(t, 36, 60, { size: 30, weight: 600, col: '#77705f' }).box(36, 88, 620, 12, LINE, 6).box(36, 116, 460, 12, LINE, 6) })),
    { x: 230, y: 330, w: 800, h: 268, z: 38, fill: LIT, lean: [-0.05, 0.03], draw: (p) => p.say(['The page that', 'answers it'], 40, 88, { size: 66, weight: 600, gap: 66 }).say('Its size folded, its size open, and will it fit the lift.', 40, 218, { size: 25 }) },
    { x: 800, y: 640, w: 360, h: 240, z: 20, fill: COAL, lean: [-0.05, 0], draw: (p) => p.say('What people ask', 30, 54, { size: 24, weight: 600, col: PAPER }).say(['How heavy is it?', 'Does it seat four?', 'Who carries it up?'], 30, 108, { size: 23, col: MIST, gap: 42 }) },
  ] },
  evolution: { ...STONE, w: 1200, h: 900, boards: [
    { x: 300, y: 0, w: 760, h: 440, z: -8, fill: SAND, draw: (p) => p.say('Spring', 36, 50, { size: 24, weight: 600 }) }, { x: 180, y: 80, w: 780, h: 460, z: 4, fill: MIST, edge: 1, draw: (p) => p.say('Summer', 36, 50, { size: 24, weight: 600 }) },
    { x: 60, y: 160, w: 800, h: 520, z: 16, fill: PAPER, edge: 1, draw: (p) => { p.g.save(); p.g.translate(0, 76); house(new Pen(p.g, p.w, p.h - 76, p.fill)); p.g.restore(); p.say('Now', 36, 50, { size: 24, weight: 600 }); } },
    { x: 0, y: 600, w: 420, h: 270, z: 28, fill: COAL, lean: [0.05, 0], draw: (p) => ['Backed up last night', 'Everything updated', 'Every page opens'].forEach((t, i) => p.path(tick, 36, 52 + i * 70, 1.5, LIT, 4).say(t, 80, 70 + i * 70, { size: 26, col: PAPER })) },
    { x: 640, y: 560, w: 520, h: 290, z: 40, fill: LIT, lean: [-0.05, 0.03], draw: (p) => p.say(['Certificate ends', 'in 12 days'], 38, 84, { size: 56, weight: 600, gap: 58 }).button('Renew it', 38, 198, 160) },
  ] },
  'design-system': { ...STONE, w: 1200, h: 940, boards: [
    { x: 0, y: 0, w: 470, h: 480, z: 0, fill: PAPER, edge: 1, draw: (p) => p.say('Aa', 36, 232, { size: 240, weight: 600 }).line([[36, 290], [434, 290]]).say('Heading', 36, 344, { size: 40, weight: 600 }).say('Body text, for reading', 36, 392, { size: 25 }).say('Small print', 36, 434, { size: 20, col: SOFT }) },
    { x: 470, y: 50, w: 400, h: 300, z: 14, fill: BONE, lean: [-0.03, 0], draw: (p) => p.button('Save', 40, 44, 150).button('Cancel', 206, 44, 150, false).box(40, 132, 84, 46, COAL, 23).dot(101, 155, 18, PAPER).box(146, 132, 84, 46, '#c6c0b0', 23).dot(169, 155, 18, PAPER).ring(41, 215, 318, 50, '#aaa493', 12).say('Search', 60, 248, { col: SOFT }) },
    ...[COAL, '#77705f', '#aaa28f', MIST].map((fill, i): Board => ({ x: 870 + (i % 2) * 150, y: 50 + (i >> 1) * 150, w: 150, h: 150, z: [2, 9, 20, 5][i], fill })),
    { x: 60, y: 520, w: 450, h: 360, z: 10, fill: PAPER, lean: [0.05, 0], draw: (p) => { heads(p, 34, 56, 'May'); for (let i = 0; i < 28; i++) { const x = 58 + (i % 7) * 56, y = 116 + Math.floor(i / 7) * 62; if (i === 16) p.dot(x, y - 8, 25, COAL); p.say(String(i + 1), x, y, { align: 'center', col: i === 16 ? PAPER : INK }); } } },
    { x: 560, y: 400, w: 580, h: 340, z: 34, fill: LIT, lean: [-0.06, 0.02], draw: (p) => p.say('When it goes wrong', 40, 74, { size: 44, weight: 600 }).box(40, 108, 500, 64, PAPER, 12).ring(41, 109, 498, 62, INK, 12, 3).say('31 / 02 / 2027', 62, 149, { size: 26 }).say('February has no 31st. Check the date.', 40, 210, { size: 24, weight: 600 }).button('Try again', 40, 248, 160) },
    { x: 640, y: 780, w: 420, h: 110, z: 4, fill: SAND, draw: (p) => [8, 16, 24, 40, 64].reduce((x, s) => { p.box(x, 55 - s / 2, s, s, INK); return x + s + 34; }, 40) && undefined },
  ] },
  'pitch-deck': { ...DEEP, w: 1200, h: 880, boards: [
    { x: 330, y: 0, w: 760, h: 430, z: -8, fill: '#77705f' }, { x: 220, y: 60, w: 790, h: 445, z: 1, fill: '#aaa28f' }, { x: 110, y: 120, w: 820, h: 460, z: 10, fill: MIST, edge: 1 },
    { x: 0, y: 190, w: 860, h: 484, z: 20, fill: PAPER, edge: 1, draw: (p) => { p.say(['We are asking', 'for one thing'], 56, 134, { size: 88, weight: 600, gap: 90 }); p.line([[56, 400], [804, 400]], LINE, 3); [90, 120, 104, 160, 190].forEach((h, i) => p.box(480 + i * 66, 400 - h, 46, h, i === 4 ? COAL : MIST)); p.say('What happens if you say yes', 56, 442, { size: 24, col: SOFT }); } },
    { x: 700, y: 560, w: 460, h: 280, z: 38, fill: LIT, lean: [-0.06, 0.03], draw: (p) => p.say(['The question', 'they will ask'], 36, 78, { size: 50, weight: 600, gap: 54 }).say(['“What if it takes', 'twice as long?”'], 36, 186, { size: 28, gap: 36 }) },
  ] },
  'design-engineering': { ...STONE, w: 1200, h: 880, boards: [
    { x: 0, y: 40, w: 640, h: 560, z: -3, fill: COAL, draw: (p) => { const c = '#9d9583'; for (let i = 1; i < 8; i++) p.line([[i * 80, 0], [i * 80, 560]], '#47443c', 1.5).line([[0, i * 80], [640, i * 80]], '#47443c', 1.5); p.ring(120, 180, 400, 160, PAPER, 32, 3).line([[120, 400], [520, 400]], c).line([[120, 386], [120, 414]], c).line([[520, 386], [520, 414]], c).say('400', 320, 442, { align: 'center', col: MIST }).line([[72, 180], [72, 340]], c).line([[58, 180], [86, 180]], c).line([[58, 340], [86, 340]], c).say('160', 22, 267, { size: 20, col: MIST }).line([[120, 212], [152, 212], [152, 180]], c, 2, [4, 6]).say('32', 164, 218, { size: 20, col: MIST }); } },
    { x: 560, y: 130, w: 580, h: 420, z: 14, fill: PAPER, edge: 1, lean: [-0.05, 0], draw: (p) => p.box(90, 130, 400, 160, INK, 32).say('Hold to pay', 290, 224, { size: 42, weight: 600, col: PAPER, align: 'center' }).box(90, 330, 400, 8, LINE, 4).box(90, 330, 250, 8, COAL, 4) },
    { x: 80, y: 560, w: 520, h: 250, z: 24, fill: INK, lean: [0.04, 0], draw: (p) => [['press', 'scale to 0.96'], ['hold', 'fill in 900 ms'], ['let go', 'run back in 200 ms']].forEach(([a, b], i) => p.say(a, 36, 72 + i * 62, { size: 26, col: '#b5afa1' }).say(b, 170, 72 + i * 62, { size: 26, col: PAPER })) },
    { x: 680, y: 500, w: 440, h: 270, z: 38, fill: LIT, lean: [-0.05, 0.03], draw: (p) => p.say(['And if your', 'thumb slips?'], 36, 82, { size: 52, weight: 600, gap: 56 }).say(['Nothing is paid until', 'the bar is full.'], 36, 190, { size: 25, gap: 34 }) },
  ] },
  'full-stack': { ...CLAY, w: 1160, h: 922, boards: [
    { x: 160, y: 0, w: 940, h: 300, z: -8, fill: COAL, draw: (p) => { heads(p, 40, 60, ''); p.say('Data', 40, 72, { size: 40, weight: 600, col: PAPER }); for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) p.box(300 + c * 122, 36 + r * 58, 112, 48, (r * 3 + c) % 5 ? '#47443c' : '#77705f', 6); } },
    { x: 80, y: 190, w: 940, h: 260, z: 8, fill: MIST, edge: 1, draw: (p) => { p.say('Rules', 40, 72, { size: 40, weight: 600 }); ['Who may see it', 'When to charge', 'What to keep'].forEach((t, i) => p.box(300, 36 + i * 64, 560, 52, PAPER, 10).say(t, 322, 70 + i * 64).path(tick, 820, 57 + i * 64, 1.1, COAL, 3)); } },
    { x: 0, y: 430, w: 940, h: 420, z: 24, fill: PAPER, edge: 1, draw: (p) => { p.say('Screen', 40, 72, { size: 40, weight: 600 }); p.box(300, 40, 600, 340, BONE, 18).say('Your membership', 334, 98, { size: 34, weight: 600 }).say('Renews on 1 June', 334, 136, { col: SOFT }).button('Pause it', 334, 172, 150).button('Change plan', 500, 172, 170, false); } },
    { x: 610, y: 672, w: 480, h: 250, z: 42, fill: LIT, lean: [-0.05, 0.03], draw: (p) => p.say(['The card was', 'refused twice'], 34, 76, { size: 46, weight: 600, gap: 50 }).say('Wait, or write to them?', 34, 164, { size: 24 }).button('Write', 34, 182, 120) },
  ] },
  ...prices,
  turn: { ...FOG, w: 1000, h: 860, boards: [
    { x: 260, y: 0, w: 640, h: 700, z: -6, fill: COAL }, { x: 130, y: 60, w: 680, h: 700, z: 8, fill: LIT },
    { x: 0, y: 130, w: 740, h: 680, z: 24, fill: PAPER, edge: 1, lean: [0.03, 0], draw: (p) => { p.say(['I’m picturing'], 56, 130, { size: 68, weight: 600 }); p.box(58, 176, 5, 68, INK); for (let i = 0; i < 5; i++) p.line([[56, 330 + i * 70], [684, 330 + i * 70]]); } },
  ] },
  lost: { ...DEEP, w: 1240, h: 620, view: [0.4, 0.1], boards: ([['4', PAPER, INK], ['0', LIT, INK], ['4', MIST, INK]] as const).flatMap(([t, fill, col], i): Board[] => [0, 1].map((k) => ({
    x: 40 + i * 366, y: k * 310, w: 366, h: 310, z: [[-6, 26], [38, 6], [2, 32]][i][k], fill, draw: (p) => p.say(t, 183, 520 - k * 310, { size: 580, weight: 700, col, align: 'center' }),
  }))) },
} satisfies Record<string, Form>;
export type FormName = keyof typeof forms;
export const formOf = (name: string): Form => (forms as Record<string, Form>)[name] ?? forms.home;
