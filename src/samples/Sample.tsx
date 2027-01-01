'use client';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useChoice } from '@/app/studio/table/session';
import { services } from '@/data/services';
import { glide } from '@/scenes/glide';
import { font, papers, pieces, type Paper } from './pieces';
import { letters } from './type';
import css from './Sample.module.css';

const ours = 'newance';
const title = (slug: string) => services.find((s) => s.slug === slug)!.title.join(' ').replace('High stakes presentation, p', 'P').replace('Production-ready d', 'D').replace(' development', '').replace('software/app', 'app');

/** One word, twelve ways. The visitor's word goes with them from service to service, and each makes something else of it. */
export function Sample({ slug }: { slug: string }) {
  const piece = pieces[slug], at = services.findIndex((s) => s.slug === slug), next = services[(at + 1) % services.length];
  const [word, write] = useChoice('own'), [v, slide] = useState(piece.slide.at), [k, pick] = useState(0), [paper, stock] = useState<Paper>(piece.paper), [size, measure] = useState({ W: 1200, H: 600 });
  const box = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null), stop = useRef(() => {}), seen = useRef(false), field = useRef<HTMLInputElement>(null);
  const set = useMemo(() => letters(word.trim(), font), [word]), ink = papers[paper], empty = !set.some((l) => l.loops.length), night = ink[1] !== '#18211d';
  const play = () => { if (!piece.run) return; stop.current(); const [a, b] = piece.run; stop.current = glide(1900, (t) => slide(t === 1 ? b : a + (b - a) * t)); };

  useEffect(() => {
    const el = box.current!;
    const fit = new ResizeObserver(() => { const wide = el.clientWidth > 800, W = wide ? 1200 : 600; measure({ W, H: Math.round(W * el.clientHeight / (el.clientWidth || 1)) }); });
    fit.observe(el);
    // It plays once when you reach it, and again when you change the word.
    const watch = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; watch.disconnect(); seen.current = true; el.dataset.seen = ''; play(); }, { threshold: 0.35 });
    watch.observe(el);
    return () => { fit.disconnect(); watch.disconnect(); stop.current(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const type = (to: string) => { write(to); if (seen.current) play(); };

  const save = () => {
    const copy = svg.current!.cloneNode(true) as SVGSVGElement;
    copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); copy.setAttribute('width', String(size.W)); copy.setAttribute('height', String(size.H));
    for (const el of copy.querySelectorAll('[data-grow]')) { el.removeAttribute('data-grow'); el.removeAttribute('style'); }
    // A drawing program reads the attribute and may not read the style.
    for (const el of copy.querySelectorAll<SVGElement>('[style*=translate]')) { el.setAttribute('transform', el.style.transform.replace(/px/g, '')); el.removeAttribute('style'); }
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml' })), a = document.createElement('a');
    a.href = url; a.download = `${word.trim().replace(/[^\p{L}\p{N}]+/gu, '-') || 'word'}-${piece.name.toLowerCase()}.svg`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const changed = word !== ours || v !== (piece.run?.[1] ?? piece.slide.at) || k !== 0 || paper !== piece.paper;
  const say = empty ? 'Type a word to begin.' : piece.say(set, v, k), { Draw } = piece;

  return <section id="word" className={css.sample} data-solid data-tone={night ? 'dark' : 'light'} aria-labelledby="word-title" style={{ '--sheet-ground': ink[0], '--sheet-ink': ink[1] } as CSSProperties}>
    <div className={css.head}><h2 id="word-title">{piece.name}</h2><p>{piece.text}</p></div>
    <div ref={box} className={css.stage} onClick={() => field.current?.focus({ preventScroll: true })}>
      <svg ref={svg} viewBox={`0 0 ${size.W} ${size.H}`} role="img" aria-label={empty ? 'An empty sheet' : `${word.trim()}. ${say}`}><rect width={size.W} height={size.H} fill={ink[0]} />{!empty && <Draw set={set} W={size.W} H={size.H} ink={ink} v={v} k={k} />}</svg>
    </div>
    <div className={css.desk}>
      <label className={css.word}>Your word<input ref={field} value={word} maxLength={10} autoComplete="off" autoCapitalize="off" spellCheck={false} onChange={(e) => type(e.target.value)} /></label>
      <label className={css.slide}><span>{piece.slide.label} <output>{piece.slide.show?.(v) ?? v}</output></span><input type="range" min={piece.slide.min} max={piece.slide.max} value={v} aria-valuetext={piece.slide.show?.(v)} onChange={(e) => { stop.current(); slide(e.target.valueAsNumber); }} /></label>
      <div className={css.set}>
        {piece.picks && <div className="picks" role="group" aria-label="Kind">{piece.picks.map((p, i) => <button key={p} type="button" aria-pressed={i === k} onClick={() => { pick(i); play(); }}>{p}</button>)}</div>}
        <div className={css.papers} role="group" aria-label="Paper">{(Object.keys(papers) as Paper[]).map((p) => <button key={p} type="button" aria-pressed={p === paper} aria-label={p} title={p} style={{ background: papers[p][0] }} onClick={() => stock(p)} />)}</div>
      </div>
    </div>
    <div className={css.foot}>
      <p role="status">{say}</p>
      <div>
        {changed && <button type="button" className="btn" onClick={() => { stop.current(); write(ours); slide(piece.run?.[1] ?? piece.slide.at); pick(0); stock(piece.paper); }}>Start again</button>}
        <button type="button" className="btn" disabled={empty} onClick={save}>Save the drawing</button>
        <Link className="btn decide" href={`/services/${next.slug}#word`}>Take it to {title(next.slug)}</Link>
      </div>
    </div>
  </section>;
}
