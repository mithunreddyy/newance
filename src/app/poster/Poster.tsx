'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useChoice } from '@/app/studio/table/session';
import { Sheet, file, filename, keep, raster, type Star } from '@/samples/Drawing';
import { useSettled } from '@/samples/useDrawings';
import { fold, given, long, ours, unfold } from '@/samples/word';
import css from './Poster.module.css';

const kinds: [Star, string][] = [['', 'All twelve'], ['website', 'Street'], ['animation', 'Trail'], ['brand-identity', 'Seal']];

/** Twelve drawings of one word on one sheet. The link carries the word after the #, so no server sees it. */
export function Poster() {
  const [word, write] = useChoice('own'), [star, pick] = useState<Star>(''), [say, tell] = useState(''), svg = useRef<SVGSVGElement>(null), drawn = useSettled(word), empty = !word.trim(), busy = empty || drawn !== word;
  useEffect(() => {
    const open = () => {
      if (!location.hash.startsWith('#word=')) return;
      const got = unfold(location.hash); history.replaceState(history.state, '', location.pathname);
      if (got) { write(got.word); pick(got.star); tell(''); } else tell('That link has no word in it. Type your own.');
    };
    open(); addEventListener('hashchange', open);
    return () => removeEventListener('hashchange', open);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const name = `${filename(word)}-poster`;
  const save = async () => { try { keep(await raster(svg.current!, 2400, 3394), name + '.png'); tell('Picture saved, 2400 by 3394 pixels.'); } catch { tell('Your browser couldn’t make the picture. Save the drawing instead.'); } };
  const share = async () => { try { await navigator.clipboard.writeText(`${location.origin}/poster#${fold(word, star)}`); tell('Link copied. Your word is inside the link itself.'); } catch { tell('Your browser didn’t let us copy it. Save the picture instead.'); } };
  return <section className={css.page} data-solid data-first data-tone="dark">
    <div className={css.say}>
      <h1>Your word, twelve ways.</h1>
      <label>Your word<input value={word} maxLength={long} autoComplete="off" autoCapitalize="off" spellCheck={false} onChange={(e) => { write(e.target.value); tell(''); }} /></label>
      <div className="picks" role="group" aria-label="Poster">{kinds.map(([k, t]) => <button key={t} type="button" aria-pressed={k === star} onClick={() => { pick(k); tell(''); }}>{t}</button>)}</div>
      <div className={css.row}>
        <button type="button" className="btn decide" disabled={busy} onClick={save}>Save the picture</button>
        <button type="button" className="btn" disabled={busy} onClick={() => { keep(file(svg.current!, 1000, 1414), name + '.svg'); tell('Drawing saved as an SVG. It prints sharp at any size.'); }}>Save the drawing</button>
        <button type="button" className="btn" disabled={busy} onClick={() => print()}>Print it</button>
        <button type="button" className="btn" disabled={empty} onClick={share}>Copy a link</button>
        {word !== ours && <button type="button" className="btn" onClick={() => { write(ours); pick(''); tell(''); }}>Put newance back</button>}
      </div>
      <p role="status">{empty ? 'Type a word to begin.' : say || (star ? 'One drawing large, the other eleven in a strip.' : 'One drawing from each service.')}</p>
      <p><Link href="/start">{given(word) ? `Start a brief for ${given(word)}` : 'Start a brief'}</Link></p>
    </div>
    <div className={css.sheet}><Sheet ref={svg} word={drawn} star={star} role="img" aria-label={!drawn.trim() ? 'An empty poster' : `A poster of ${drawn.trim()}, ${star ? 'with one drawing large and eleven small' : 'drawn twelve ways'}`} /></div>
  </section>;
}
