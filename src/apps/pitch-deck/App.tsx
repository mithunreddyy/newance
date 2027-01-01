'use client';
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { archivo } from '../fonts';
import { day, enough, split, step, sun, use, type Ask } from './logic';
import css from './app.module.css';

const notes = ['Say nothing for three seconds. Let them read it.', 'Point at the gap, not the sun. Ask who was home at six last night.', 'Hand over the slider. Someone always drags it to the end, and sees it stop helping.', 'Pass the jar of salt round now.', 'They’ll ask about cold. Say it out loud before they do.', 'Change the number if they name one. The rest follows.'];
const names = ['Title', 'Evening', 'Size', 'Salt', 'Cold', 'The ask'];
const X = (h: number) => 60 + h * 38, Y = (v: number) => 400 - v * 3.1;
const curve = (a: number[]) => a.map((v, h) => `${h ? 'L' : 'M'}${X(h)} ${Y(v)}`).join('');
const hour = (h: number) => (h === 0 ? 'Midnight' : h === 12 ? 'Noon' : h < 12 ? `${h} am` : `${h - 12} pm`);

function Chart({ size, live }: { size: number; live?: boolean }) {
  const d = day(size), [at, look] = useState<number | null>(null), h = at === null ? null : d.hours[at];
  return <svg viewBox="0 0 980 470" className={css.chart} role="img" aria-label={live ? `With ${size} kilowatt hours stored, ${Math.round(d.covered * 100)} percent of the evening runs on the day’s sun` : 'Sun peaks at noon. Use peaks at six in the evening.'} onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); look(Math.max(0, Math.min(23, Math.round(((e.clientX - r.left) / r.width * 980 - 60) / 38)))); }} onPointerLeave={() => look(null)}>
    <path d={`${curve(sun)}L${X(23)} 400L60 400Z`} fill="#e3d9bd" />
    {live && d.hours.map((x) => x.out > 0 && <rect key={x.h} x={X(x.h) - 17} y={Y(x.s + x.out)} width="34" height={x.out * 3.1} fill="#7f978a" />)}
    {d.hours.map((x) => x.h >= 17 && x.grid > 0 && <rect key={'g' + x.h} x={X(x.h) - 17} y={Y(x.u)} width="34" height={x.grid * 3.1} fill="#ee6038" />)}
    <path d={curve(use)} fill="none" stroke="#f3f1ea" strokeWidth="8" strokeLinejoin="round" />
    <path d="M40 400H960" stroke="#fff" strokeWidth="2" />{[0, 6, 12, 18].map((t) => <text key={t} x={X(t)} y="432" textAnchor={t ? 'middle' : 'start'} fill="#fff" fontSize="21">{hour(t)}</text>)}
    {!live && <><text x={X(11)} y="300" textAnchor="middle" fontSize="27" fontWeight="700" fill="#18211d">Sun on 40 roofs</text><text x={X(18) + 4} y={Y(82) - 20} textAnchor="middle" fontSize="27" fontWeight="700" fill="#f3f1ea">What 40 homes use</text></>}
    
    {h && <g><path d={`M${X(h.h)} 400V60`} stroke="#fff" strokeDasharray="4 6" /><g transform={`translate(${Math.min(770, Math.max(40, X(h.h) - 90))} 6)`}><rect width="210" height="60" fill="#fff" /><text x="12" y="25" fontSize="19" fontWeight="700" fill="#18211d">{hour(h.h)}</text><text x="12" y="48" fontSize="18" fill="#18211d">{h.s} kW sun, {h.u} kW used</text></g></g>}
  </svg>;
}

export default function Halite() {
  const [at, go] = useState(0), [size, set] = useState(200), [ask, change] = useState<Ask>({ raise: 2.4, build: 1.1, test: .4 }), [full, fill] = useState(false), [told, tell] = useState(true), [title, name] = useState('Keep noon for the evening.'), box = useRef<HTMLDivElement>(null);
  const d = day(size), s = split(ask), most = enough();
  useEffect(() => { const f = () => fill(document.fullscreenElement === box.current); document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f); }, []);
  const key = (e: KeyboardEvent) => { if ((e.target as Element).matches('input, textarea')) return; const by = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key]; if (by) { e.preventDefault(); go((a) => step(a, by, names.length)); } };
  const range = (k: keyof Ask, label: string, max: number) => <label>{label} <b>${ask[k].toFixed(1)}m</b><input type="range" min="0" max={max} step=".1" value={ask[k]} onChange={(e) => change({ ...ask, [k]: +e.target.value })} /></label>;
  const all: ReactNode[] = [
    <div className={css.s0} key="0"><svg viewBox="0 0 400 560" aria-hidden="true"><rect x="20" y="30" width="360" height="510" fill="#18211d" /><rect x="40" y="50" width="320" height="470" fill="#fff" /><path d="M40 250q40-34 80 0t80 0 80 0 80 0V520H40Z" fill="#7f978a" /><path d="M40 330q40-34 80 0t80 0 80 0 80 0V520H40Z" fill="#21392f" /><circle cx="200" cy="160" r="62" fill="#ee6038" /></svg><textarea aria-label="Title of the deck. You can change it." value={title} maxLength={48} rows={4} spellCheck={false} onChange={(e) => name(e.target.value.replace(/\n/g, ' '))} /><p>Halite. A battery made from salt.</p></div>,
    <div className={css.s1} key="1"><h3>The sun goes down. The kettle goes on.</h3><Chart size={0} /></div>,
    <div className={css.s1} key="2"><h3>{Math.round(d.covered * 100)}% of the evening, on today’s sun.</h3><Chart size={size} live /><label className={css.size}>Battery for the street <b>{size} kWh</b><input type="range" min="0" max="500" step="10" value={size} onChange={(e) => set(+e.target.value)} /><span role="status">{size > most ? `Anything over ${most} kWh sits empty.` : size ? `${Math.round(d.wasted)} kWh of sun still goes to waste.` : 'No battery. Every evening comes from the grid.'}</span></label></div>,
    <div className={css.s3} key="3"><svg viewBox="0 0 700 420" aria-hidden="true">{Array.from({ length: 120 }, (_, i) => { const r = Math.sqrt(i / 120), a = i * 2.39996, x = 350 + r * 300 * Math.cos(a), y = 400 - (1 - r) * 320 * (.4 + ((i * 7) % 10) / 16), q = 20 + (i * 13) % 26; return <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(i * 37) % 90})`}><rect width={q} height={q} x={-q / 2} y={-q / 2} fill={['#fff', '#f3f1ea', '#dfe3dc'][i % 3]} stroke="#18211d" strokeWidth="1.5" /></g>; })}</svg><h3>It runs on the stuff you put on chips.</h3></div>,
    <div className={css.s4} key="4"><h3>It doesn’t like the cold. So we put it indoors.</h3><table><thead><tr><th>At the door</th><th>Lithium</th><th>Ours</th></tr></thead><tbody><tr><th scope="row">Weight, one home</th><td>110 kg</td><td>190 kg</td></tr><tr><th scope="row">Made from</th><td>Lithium, nickel</td><td>Salt, iron</td></tr><tr><th scope="row">If it’s pierced</th><td>Can burn</td><td>Gets warm</td></tr><tr><th scope="row">Below freezing</th><td>Slows</td><td>Stops</td></tr></tbody></table><p>Sample figures, made up for this deck.</p></div>,
    <div className={css.s5} key="5"><h3>${ask.raise.toFixed(1)} million builds the first line.</h3><div className={css.bar} role="img" aria-label={`Build ${s.build.toFixed(1)}, test ${s.test.toFixed(1)}, people ${s.people.toFixed(1)} million`}><i style={{ flexGrow: s.build, background: '#18211d', color: '#fff' }}>{s.build > .3 && 'Build'}</i><i style={{ flexGrow: s.test, background: '#fff' }}>{s.test > .25 && 'Test'}</i><i style={{ flexGrow: Math.max(0, s.people), background: s.people < .6 ? '#ee6038' : '#d9cdbd' }}>{s.people > .35 && 'People'}</i></div><div className={css.sums}>{range('raise', 'We ask for', 5)}{range('build', 'Building it', 3)}{range('test', 'Testing it', 1.5)}</div><p role="status">{s.people < 0 ? `That’s $${(-s.people).toFixed(1)}m short. There’d be nobody to run it.` : `$${s.people.toFixed(1)}m left for people. That’s ${s.months} months.`}</p></div>,
  ];
  return <div ref={box} className={`${css.app} ${archivo.className}`} data-full={full || undefined} onKeyDown={key}>
    <nav aria-label="Slides">{names.map((x, i) => <button key={x} type="button" aria-current={at === i ? 'step' : undefined} onClick={() => go(i)} style={{ '--c': ['#ccd5cf', '#1d2925', '#1d2925', '#d9cdbd', '#f3f1ea', '#a9bcb0'][i] } as React.CSSProperties}><i aria-hidden="true">{i + 1}</i>{x}</button>)}</nav>
    <div className={css.stage} role="group" aria-roledescription="slide" aria-label={`${at + 1} of ${names.length}: ${names[at]}`} tabIndex={0} key={at}>{all[at]}</div>
    <footer>
      <button type="button" disabled={!at} onClick={() => go(at - 1)}>Back</button><button type="button" disabled={at === names.length - 1} onClick={() => go(at + 1)}>Next</button>
      <p>{told && !full && <><b>Only you see this.</b> {notes[at]}</>}</p>
      <button type="button" aria-pressed={told} onClick={() => tell(!told)}>{told ? 'Hide notes' : 'Show notes'}</button>
      <button type="button" className={css.show} onClick={() => { if (document.fullscreenElement) document.exitFullscreen(); else if (full) fill(false); else if (typeof box.current!.requestFullscreen === 'function') box.current!.requestFullscreen().catch(() => fill(true)); else fill(true); }}>{full ? 'Stop' : 'Present'}</button>
    </footer>
  </div>;
}
