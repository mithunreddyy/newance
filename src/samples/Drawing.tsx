'use client';
import { memo, useEffect, useMemo, useRef, type SVGProps } from 'react';
import { font, papers, pieces } from './pieces';
import { letters, line, path } from './type';

export type Star = '' | 'website' | 'animation' | 'brand-identity';

/** One service's drawing of a word, at rest. It fits whatever box it is given. */
function Plain({ slug, word, W, H, ...rest }: { slug: string; word: string; W: number; H: number } & SVGProps<SVGSVGElement>) {
  const set = useMemo(() => letters(word.trim(), font), [word]), p = pieces[slug], ink = papers[p.paper], { Draw } = p;
  return <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" {...rest}><rect width={W} height={H} fill={ink[0]} />{set.some((l) => l.loops.length) && <Draw set={set} W={W} H={H} ink={ink} v={p.run?.[1] ?? p.slide.at} k={0} />}</svg>;
}

const Drawing = memo(Plain);
export default Drawing;

/** The whole poster as one picture, 1000 by 1414. All of its words are outlines, so it needs no font. */
export function Sheet({ word, star, ...rest }: { word: string; star: Star } & SVGProps<SVGSVGElement>) {
  const all = Object.keys(pieces), small = all.filter((s) => s !== star), name = word.trim(), set = letters(name, font), y = star ? 1171 : 1200;
  const big = line(set, star ? 900 : 640, star ? 190 : 150, 0, 0), write = (text: string, top: number) => { const l = letters(text, font), m = line(l, 250, 24, 825, top); return l.map((c, i) => path(c.loops, m.s, m.s, 950 - (m.right - m.at[i]), m.y)).join(''); };
  return <svg viewBox="0 0 1000 1414" {...rest}>
    <rect width="1000" height="1414" fill="#fdfcf6" />
    {star && <Drawing slug={star} word={word} W={1200} H={1296} width={1000} height={1080} />}
    {small.map((s, i) => star ? <Drawing key={s} slug={s} word={word} W={600} H={600} x={i * 1000 / 11} y={1080} width={1000 / 11} height={91} /> : <Drawing key={s} slug={s} word={word} W={600} H={540} x={i % 3 * 1000 / 3} y={Math.floor(i / 3) * 300} width={1000 / 3} height={300} />)}
    {!!name && <path fill="#18211d" d={set.map((l, i) => path(l.loops, big.s, big.s, 48 + big.at[i] - big.left, y + (1414 - y) / 2 + big.y)).join('')} />}
    {!star && <path fill="#18211d" d={write('One word, twelve ways.', 1300) + write('Made at Newance.', 1336)} />}
  </svg>;
}

/** A drawing turned into a plain picture, for a place that needs one. */
export function Picture({ slug, word, W, H, onReady }: { slug: string; word: string; W: number; H: number; onReady: (url: string) => void }) {
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    let gone = false, url = '';
    raster(svg.current!, W, H).then((made) => { url = URL.createObjectURL(made); if (gone) URL.revokeObjectURL(url); else onReady(url); }, () => {});
    return () => { gone = true; if (url) URL.revokeObjectURL(url); onReady(''); };
  }, [slug, word, W, H]); // eslint-disable-line react-hooks/exhaustive-deps
  return <Drawing ref={svg} slug={slug} word={word} W={W} H={H} display="none" aria-hidden="true" />;
}

/** The drawing as a file that stands on its own. */
export function file(svg: SVGSVGElement, w: number, h: number) {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  for (const [k, v] of Object.entries({ xmlns: 'http://www.w3.org/2000/svg', width: w, height: h })) copy.setAttribute(k, String(v));
  for (const k of ['class', 'style', 'display', 'aria-hidden', 'aria-label', 'role']) copy.removeAttribute(k);
  for (const el of copy.querySelectorAll('[data-grow]')) { el.removeAttribute('data-grow'); el.removeAttribute('style'); }
  // A drawing program reads the attribute and may not read the style.
  for (const el of copy.querySelectorAll<SVGElement>('[style*=translate]')) { el.setAttribute('transform', el.style.transform.replace(/px/g, '')); el.removeAttribute('style'); }
  return new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml' });
}
export async function raster(svg: SVGSVGElement, w: number, h: number) {
  const url = URL.createObjectURL(file(svg, w, h)), img = new Image();
  try {
    img.src = url; await img.decode();
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d')!.drawImage(img, 0, 0, w, h);
    return await new Promise<Blob>((yes, no) => c.toBlob((b) => (b ? yes(b) : no(Error('No picture'))), 'image/png'));
  } finally { URL.revokeObjectURL(url); }
}
export function keep(made: Blob, name: string) {
  const url = URL.createObjectURL(made), a = document.createElement('a');
  a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export const filename = (word: string) => word.trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'word';
