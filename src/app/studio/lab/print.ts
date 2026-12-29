import { pattern, inks, rotation, type Print } from './poster';

// Set the type once, so the exported loop uses the same glyphs without distributing a font.
export function paper(p: Print, sheet = document.createElement('canvas')) {
  if (sheet.width !== 1440) sheet.width = 1440;
  if (sheet.height !== 1800) sheet.height = 1800;
  const g = sheet.getContext('2d')!;
  g.setTransform(2,0,0,2,0,0);
  const [, ground, ink] = inks[p.ink];
  g.fillStyle = ground;
  g.fillRect(0, 0, 720, 900);
  g.fillStyle = ink;
  const face = getComputedStyle(document.body).fontFamily;
  function line(text: string, y: number, height: number, width: number, weight: number) {
    if (!text.trim()) return;
    g.font = weight + ' 100px ' + face;
    const m = g.measureText(text);
    const scale = Math.min(height / Math.max(1, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent), width / Math.max(1, m.width, m.actualBoundingBoxLeft + m.actualBoundingBoxRight));
    g.save();
    g.translate(40, y);
    g.scale(scale, scale);
    g.fillText(text, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
    g.restore();
  }
  line(p.title, 30, 122, 640, p.weight);
  g.fillRect(40, 836, 640, 3);
  line(p.caption, 850, 27, 640, 500);
  return sheet;
}

function colour(p: Print, i: number) {
  return inks[p.ink][p.colours[i]];
}
function centre(i: number) { return [120 + (i % 4) * 160, 260 + Math.floor(i / 4) * 160]; }

export function draw(canvas: HTMLCanvasElement, p: Print, progress: number, shape = new Path2D(pattern(p))) {
  const g = canvas.getContext('2d')!;
  g.setTransform(1,0,0,1,0,0);
  g.scale(2,2);
  // During playback only the square of moving blocks needs repainting.
  g.fillStyle = inks[p.ink][1];
  g.fillRect(40,180,640,640);
  p.turns.forEach((turn,i) => {
    const [x,y] = centre(i);
    g.save();
    g.translate(x,y);
    g.beginPath();
    g.rect(-80,-80,160,160);
    g.clip();
    g.rotate((turn * 90 + rotation(i,p.motion,progress)) * Math.PI / 180);
    g.scale(1-p.inset/80,1-p.inset/80);
    g.translate(-80,-80);
    g.fillStyle = colour(p,i);
    g.fill(shape);
    g.restore();
  });
}

export function loop(base: HTMLCanvasElement, p: Print) {
  const shapes = p.turns.map((turn,i) => {
    const [x,y] = centre(i);
    const angles = Array.from({length: 61}, (_, frame) => (turn * 90 + rotation(i,p.motion,frame / 60)).toFixed(2) + ' 80 80');
    return `<svg x="${x-80}" y="${y-80}" width="160" height="160" overflow="hidden">
      <g transform="translate(${p.inset} ${p.inset}) scale(${1-p.inset/80})"><path d="${pattern(p)}" fill="${colour(p,i)}" transform="rotate(${angles[0]})">
        <animateTransform attributeName="transform" type="rotate" dur="${p.seconds}s" values="${angles.join(';')}" repeatCount="indefinite"/>
      </path></g></svg>`;
  });
  return new Blob([`<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1800" viewBox="0 0 720 900">
    <image width="720" height="900" href="${base.toDataURL()}"/>${shapes.join('')}</svg>`], {type: 'image/svg+xml'});
}
