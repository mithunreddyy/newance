'use client';
import { useRef, useState } from 'react';
import { archivo } from '../fonts';
import { save, useUndo } from '../kit';
import { Otter } from './Otter';
import { advice, contrast, first, inks, lines, onto, partners, reads, small, type Ink, type Notice } from './logic';
import css from './app.module.css';

const sizes = { Poster: [600, 850], Badge: [700, 700], Board: [1000, 560] } as const, all = Object.keys(inks) as Ink[];
const T = { fontFamily: 'inherit', fontWeight: 850, fontStretch: '70%' } as const;

function Sheet({ n }: { n: Notice }) {
  const [W, H] = sizes[n.kind], g = inks[n.ground], c = inks[n.type], round = n.kind === 'Badge', board = n.kind === 'Board', warm = '#ee6038';
  const rows = lines(n.title, board ? 13 : 10), most = Math.max(...rows.map((r) => r.length), 4), wide = board ? 560 : round ? 430 : W - 72, size = Math.min(wide / most * 1.95, (board ? 330 : round ? 190 : 400) / Math.max(1, rows.length) * 1.1);
  if (round) return <><circle cx="350" cy="350" r="350" fill={g} /><circle cx="350" cy="350" r="330" fill="none" stroke={c} strokeWidth="7" /><g transform="translate(350 236) scale(1.650)"><Otter c={c} g={g} /></g><g textAnchor="middle" fill={c} style={T}>{rows.map((r, i) => <text key={i} x="350" y={350 + size * .84 * (i + 1)} fontSize={size}>{r}</text>)}<text x="350" y="620" fontSize="34" style={{ ...T, fontWeight: 650, fontStretch: '90%' }}>{n.when}</text></g></>;
  const x = 36, top = board ? 50 : 40;
  return <><rect width={W} height={H} fill={g} />
    {Array.from({ length: board ? 4 : 5 }, (_, i) => <path key={i} d={`M-80 ${(board ? 400 : 560) + i * 48 + (20 - n.degrees) * 2}q40-34 80 0${'t80 0'.repeat(Math.ceil(W / 80) + 1)}`} stroke={c} strokeWidth="17" fill="none" opacity={i ? 1 : 1} />)}
    <g transform={board ? 'translate(810 300) scale(1.750)' : `translate(${W / 2 + 90} ${556 + (20 - n.degrees) * 2}) scale(1.900)`}><path d="M-64 8C-68-40-42-71 0-71S68-40 64 8Z" fill={g} /><Otter c={c} g={g} /></g>
    <g fill={c} style={T}>{rows.map((r, i) => <text key={i} x={x - 4} y={top + size * .8 + i * size * .84} fontSize={size}>{r}</text>)}</g>
    <rect y={H - (board ? 76 : 96)} width={W} height="100" fill={c} /><g fill={g} style={{ ...T, fontWeight: 750, fontStretch: '85%' }} fontSize={board ? 30 : 27}><text x={x} y={H - (board ? 29 : 55)}>{n.when}</text><text x={board ? 520 : x} y={H - (board ? 29 : 22)}>{n.where}</text></g>
    <g transform={`translate(${W - (board ? 92 : 84)} ${H - (board ? 92 : 112)})`}><circle r="62" fill={warm} stroke={g} strokeWidth="7" /><text textAnchor="middle" y="16" fontSize="48" fill="#18211d" style={T}>{n.degrees}°</text></g></>;
}

export default function OtterDesk() {
  const n = useUndo<Notice>(first), [px, size] = useState(96), [tab, go] = useState<'Notices' | 'The mark' | 'Colours'>('Notices'), [pair, match] = useState<[Ink, Ink]>(['Night', 'Foam']), [said, say] = useState(''), art = useRef<SVGSVGElement>(null);
  const v = n.now, [W, H] = sizes[v.kind], edit = (c: Partial<Notice>) => { n.set((w) => ({ ...w, ...c })); say(''); }, ratio = contrast(inks[pair[0]], inks[pair[1]]);
  const keep = (svg: SVGSVGElement, name: string) => { const copy = svg.cloneNode(true) as SVGSVGElement; copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); copy.setAttribute('font-family', 'Archivo, Arial Narrow, sans-serif'); save(copy.outerHTML, name + '.svg', 'image/svg+xml'); say(name + '.svg saved to your downloads.'); };
  const copy = (hex: string) => navigator.clipboard?.writeText(hex).then(() => say(hex + ' copied.'), () => say('Your browser wouldn’t copy it. It’s ' + hex + '.'));
  return <div className={`${css.app} ${archivo.className}`}>
    <nav aria-label="Otter">
      <svg viewBox="-104 -72 208 136" aria-hidden="true"><Otter c={inks.Foam} g={inks.Night} /></svg><h3>Otter <br />River <br />Swimming <br />Club</h3>
      <ul>{(['Notices', 'The mark', 'Colours'] as const).map((t) => <li key={t}><button type="button" aria-current={tab === t || undefined} onClick={() => { go(t); say(''); }}>{t}</button></li>)}</ul>
      <p role="status">{said}</p>
    </nav>
    {tab === 'Notices' && <div className={css.desk}>
      <div className={css.wall} data-kind={v.kind}><svg ref={art} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${v.kind}: ${v.title}, ${v.when}, ${v.where}, water ${v.degrees} degrees`}><Sheet n={v} /></svg></div>
      <form onSubmit={(e) => e.preventDefault()}>
        <fieldset className={css.kinds}><legend>What are you making?</legend>{(['Poster', 'Badge', 'Board'] as const).map((k) => <label key={k}><input type="radio" name="ot-kind" checked={v.kind === k} onChange={() => edit({ kind: k })} />{k}</label>)}</fieldset>
        <label>What’s on<input value={v.title} maxLength={32} onChange={(e) => edit({ title: e.target.value })} /></label>
        <label>When<input value={v.when} maxLength={26} onChange={(e) => edit({ when: e.target.value })} /></label>
        {v.kind !== 'Badge' && <label>Where<input value={v.where} maxLength={24} onChange={(e) => edit({ where: e.target.value })} /></label>}
        {v.kind !== 'Badge' && <label>Water this morning, {v.degrees}°C<input type="range" min="2" max="22" value={v.degrees} onChange={(e) => edit({ degrees: +e.target.value })} /><small>{advice(v.degrees)}</small></label>}
        <fieldset className={css.inks}><legend>Background</legend>{all.map((k) => <button key={k} type="button" aria-pressed={v.ground === k} aria-label={k} title={k} style={{ background: inks[k] }} onClick={() => n.set((w) => onto(w, k))} />)}</fieldset>
        <fieldset className={css.inks}><legend>Lettering</legend>{all.map((k) => { const ok = partners(v.ground).includes(k); return <button key={k} type="button" disabled={!ok} aria-pressed={v.type === k} aria-label={ok ? k : `${k} can’t be read on ${v.ground}`} title={k} style={{ background: inks[k] }} onClick={() => edit({ type: k })} />; })}<small>Crossed out means it can’t be read on {v.ground.toLowerCase()}.</small></fieldset>
        <div className={css.end}><button type="button" className={css.main} disabled={!v.title.trim()} onClick={() => keep(art.current!, 'otter-' + v.kind.toLowerCase())}>Save the {v.kind.toLowerCase()}</button><button type="button" disabled={!n.can} onClick={n.undo}>Undo</button></div>
      </form>
    </div>}
    {tab === 'The mark' && <div className={css.mark}>
      <div>{([['River', 'Foam'], ['Foam', 'Night'], ['Silt', 'Night']] as [Ink, Ink][]).map(([g, c]) => <div key={g} style={{ background: inks[g] }}><svg viewBox="-104 -72 208 136" style={{ width: px }} role="img" aria-label={`The mark in ${c} on ${g}`}><Otter c={inks[c]} g={inks[g]} tiny={small(px)} /></svg></div>)}</div>
      <section><label>{px} pixels wide<input type="range" min="16" max="240" value={px} onChange={(e) => size(+e.target.value)} /></label><p role="status">{small(px) ? 'Under 40 pixels it’s a second drawing: no whiskers, one wave, bigger eyes.' : 'From 40 pixels up, the full drawing.'}</p><button type="button" className={css.main} onClick={(e) => keep(e.currentTarget.closest('section')!.previousElementSibling!.querySelector('svg')!, small(px) ? 'otter-small' : 'otter-mark')}>Save {small(px) ? 'the small mark' : 'the mark'}</button></section>
    </div>}
    {tab === 'Colours' && <div className={css.colours}>
      <ul>{all.map((k) => <li key={k} style={{ background: inks[k], color: contrast(inks[k], '#ffffff') > 4.5 ? '#fff' : '#18211d' }}><b>{k}</b><button type="button" onClick={() => copy(inks[k])}>Copy {inks[k]}</button></li>)}</ul>
      <section style={{ background: inks[pair[0]], color: inks[pair[1]] }}><p className={css.try}>Cold hands, warm tea</p></section>
      <div className={css.check}><label>Background<select value={pair[0]} onChange={(e) => match([e.target.value as Ink, pair[1]])}>{all.map((k) => <option key={k}>{k}</option>)}</select></label><label>Lettering<select value={pair[1]} onChange={(e) => match([pair[0], e.target.value as Ink])}>{all.map((k) => <option key={k}>{k}</option>)}</select></label><p role="status"><b>{ratio.toFixed(1)} to 1.</b> {ratio >= 4.5 ? 'Fine at any size.' : reads(...pair) ? 'Big letters only.' : 'Don’t use these two together.'}</p></div>
    </div>}
  </div>;
}
