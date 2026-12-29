'use client';
import { Adjust } from '@/components/Range';
import { useEffect, useMemo, useState } from 'react';
import { Signature } from '@/app/studio/table/session';
import { useStay } from '@/components/useStay';
import { COLOURS, RATIOS, SCRIPT_LINES, WORDS_PER_SECOND, checkFit, cutFilm, readingSeconds, sampleHeadline, splitWords, type ColourId, type Decisions, type FilmPlan, type NuanceChoice } from '@/demos/launch-video/logic';
import css from './launch-video.module.css';

const names = { '16:9': 'Wide', '1:1': 'Square', '9:16': 'Phone' };
const words = splitWords(sampleHeadline).length, need = readingSeconds(words);
const times = [1, need, 6];
const seconds = (n: number) => `${n} ${n === 1 ? 'second' : 'seconds'}`;
/** What each time would do to someone reading, worked out from the reading speed. */
const reply = (n: number) => n < need
  ? `${seconds(n)[0].toUpperCase()}${seconds(n).slice(1)} is time to read about ${Math.max(1, Math.floor(n * WORDS_PER_SECOND))} of the ${words} words.`
  : `It is read in ${seconds(need)}. The other ${n - need} are a still picture.`;

function Lens({ x, y, r, p, open = 0.3 }: { x: number; y: number; r: number; p: FilmPlan['layout']['palette']; open?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={p.card} /><circle r={r * 0.84} fill={p.inkOnAccent} /><circle r={r * 0.58} fill={p.surface} /><circle r={r * open} fill={p.accent} />
      <circle cx={-r * 0.34} cy={-r * 0.36} r={r * 0.09} fill={p.card} />
    </g>
  );
}

/** One moment of the film, drawn for one shape of screen. */
function Film({ plan, t }: { plan: FilmPlan; t: number }) {
  const { layout: l, ratio } = plan, p = l.palette, f = plan.frame(t), { width: w, height: h, pad } = l;
  const inside = w - pad * 2, scene = f.sceneIndex;
  let n = 0;
  const type = (lines: readonly string[], y: number, size: number, gap: number, lit: number, on: string, off: string) => {
    const all = lines.join(' ').split(' ').length; n = 0;
    return <text fontSize={size} fontWeight={600} letterSpacing="-0.02em">{lines.map((line, i) => <tspan key={i} x={pad} y={y + i * gap}>{line.split(' ').map((word, k) => <tspan key={k} fill={n++ < lit * all ? on : off}>{k ? ' ' : ''}{word}</tspan>)}</tspan>)}</text>;
  };
  const rig = l.titleBoxY + l.titleBoxHeight + 8 + l.rigOffsetY, room = h - rig;
  const r = Math.min(room * (ratio === '16:9' ? 0.36 : 0.27), inside / 2 - 24);
  const line = checkFit(SCRIPT_LINES[scene === 2 ? f.pace.activeLine : f.speak.activeLine], ratio).lines;
  const side = ratio === '16:9', small = l.headlineSize * (side ? 1.1 : 1.15), script = checkFit(SCRIPT_LINES[0], side ? '1:1' : ratio).lines;
  const big = l.headlineSize * (ratio === '9:16' ? 1.36 : 1.3), step = big * 1.12;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`${names[ratio]} version of the film`}>
      <rect width={w} height={h} fill={[p.bg, p.surface, p.accent, p.card][scene]} />
      {scene === 0 && <>
        {type(l.lines, l.titleBoxY + l.headlineSize * 0.6, l.headlineSize, l.lineHeight, f.hook.readSweep, p.fg, p.muted)}
        <g transform={`translate(0 ${f.hook.rigSlide * 4})`}>
          <rect x={pad} y={rig} width={inside} height={h} rx={26} fill={p.surface} />
          <Lens x={pad + 24 + r} y={rig + 24 + r} r={r} p={p} open={0.2 + f.hook.lensLock * 0.12} />
          <text fontSize={small} fontWeight={600} letterSpacing="-0.02em" fill={p.card}>{script.map((s, i) => <tspan key={s} x={side ? pad + 52 + r * 2 : pad + 24} y={(side ? rig + 24 + r - (script.length - 2) * small * 0.6 - small * 0.25 : rig + 40 + r * 2 + small) + i * small * 1.2}>{s}</tspan>)}</text>
        </g>
      </>}
      {scene === 1 && <>
        <Lens x={ratio === '16:9' ? w - h * 0.24 : w * 0.62} y={ratio === '16:9' ? h * 0.6 : h * 0.76} r={h * (ratio === '9:16' ? 0.29 : 0.42)} p={p} open={0.2 + f.speak.voiceLevel * 0.2} />
        {type(line, pad + big, big, step, f.speak.lineFill, p.fg, p.muted)}
      </>}
      {scene === 2 && <>
        {type(line, pad + big, big, step, 1, p.inkOnAccent, p.inkOnAccent)}
        {f.pace.bars.map((b, i) => { const gap = inside / 7, tall = b * h * 0.42; return <rect key={i} x={pad + i * gap} y={h - pad - tall} width={gap * 0.72} height={tall} rx={Math.min(gap * 0.2, tall / 2)} fill={p.inkOnAccent} />; })}
        {f.pace.phase === 'paused' && <text x={pad} y={h - pad - h * 0.12} fontSize={l.headlineSize * 0.8} fontWeight={500} fill={p.inkOnAccent}>It waits for a breath</text>}
      </>}
      {scene === 3 && <g opacity={f.close.cardOpacity} transform={`translate(${pad} ${h / 2}) scale(${f.close.cardScale})`}>
        <g transform={`translate(${w * 0.28} ${-w * 0.24})`} color={p.inkOnAccent}><Signature width={w * 0.24} /></g>
        <Lens x={w * 0.09} y={-w * 0.17} r={w * 0.09} p={p} />
        <text fontSize={w * 0.135} fontWeight={600} letterSpacing="-0.035em" fill={p.inkOnAccent}><tspan x={-w * 0.006} y={w * 0.07}>Pocket</tspan><tspan x={-w * 0.006} y={w * 0.19}>Prompter</tspan></text>
        <text y={w * 0.19 + l.headlineSize * 1.5} fontSize={l.headlineSize * 0.72} fontWeight={500} opacity={f.close.detailOpacity} fill={p.inkOnAccent}>Your script, beside the lens</text>
      </g>}
    </svg>
  );
}

const settled: Record<string, string> = { lengthen: 'The first line stays up longer', shorten: 'The first line is shorter', smaller: 'Smaller type where it didn’t fit', lower: 'The camera moved down to make room', sample: 'The sample line is back', logo: 'The film opens on the app’s name' };

export default function LaunchVideo() {
  const [cut, setCut] = useState(false), [miss, setMiss] = useState('');
  const [headline, setHeadline] = useState(sampleHeadline), [colour, setColour] = useState<ColourId>('forest');
  const [made, setMade] = useState<Decisions>({});
  const [t, setT] = useState(1), [playing, setPlaying] = useState(false), [calm, setCalm] = useState(false);
  const work = useStay<HTMLDivElement>(cut ? made : 'ask');

  const films = useMemo(() => RATIOS.map((ratio) => cutFilm({ headline, colour, ratio, decisions: made, reducedMotion: calm })), [headline, colour, made, calm]);
  const { nuances, totalDuration: total } = films[0];
  // A line you shortened may fit the phone after all, so there is nothing left to ask.
  const fits = made.pace === 'shorten' && checkFit(films[0].activeHeadline, '9:16').fits;
  const asked = nuances.filter((n) => !(n.kind === 'crop' && fits));
  const now = asked.find((n) => !made[n.kind]);
  const held = (f: FilmPlan) => !cut || (now ? now.kind !== 'crop' || !f.fits[f.ratio].fits : false);
  const free = films.filter((f) => !held(f)).map((f) => names[f.ratio].toLowerCase());

  useEffect(() => {
    if (!playing) return;
    let last = 0, id = requestAnimationFrame(function tick(ms) {
      const by = last ? Math.min(0.1, (ms - last) / 1000) : 0; last = ms;
      setT((v) => Math.min(total, v + by)); id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [playing, total]);
  const ended = t >= total;
  useEffect(() => { if (ended) setPlaying(false); }, [ended]);

  function roll() {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setCalm(still); setT(still ? 1 : 0); setPlaying(!still);
  }
  function time(n: number) {
    if (n !== need) return setMiss(reply(n));
    setMiss(''); setMade({ pace: 'lengthen' }); setCut(true); roll();
  }
  function decide(kind: keyof Decisions, choice?: NuanceChoice) {
    setMade({ ...made, [kind]: choice?.id }); roll();
  }
  function change(text: string) { setHeadline(text); setMade({}); setPlaying(false); setT(1); }

  return (
    <div className={css.scene} ref={work}>
      <div className={css.screens} data-cut={cut}>
        {(cut ? films : films.slice(0, 1)).map((f) => (
          <figure key={f.ratio} style={{ '--shape': f.layout.width / f.layout.height } as React.CSSProperties}>
            <Film plan={f} t={held(f) ? 1 : t} />
            {cut && <figcaption>{names[f.ratio]}{held(f) && ', waiting'}</figcaption>}
          </figure>
        ))}
        {!cut && (
          <div className={css.time}>
            <h3>How long should this line stay&nbsp;up?</h3>
            <p className="soft">You time the first line. The film cuts itself from&nbsp;there.</p>
            <div className={css.choices}>{times.map((n) => <button key={n} type="button" className="btn" onClick={() => time(n)}>{seconds(n)}</button>)}</div>
            <p role="status" className={css.miss}>{miss}</p>
          </div>
        )}
      </div>
      {cut && <>
        {free.length > 0 && (
          <div className={css.play}>
            <button type="button" className="btn" onClick={() => { if (ended) setT(0); setPlaying(!playing); }}>{playing ? 'Pause' : ended ? 'Play again' : 'Play'}</button>
            <Adjust label="Place in the film" min={0} max={total} step={0.1} value={t}
              display={`${t.toFixed(1)} of ${total.toFixed(1)} s`} decrease="Back a tenth of a second" increase="Forward a tenth of a second"
              onValue={seconds => { setPlaying(false); setT(seconds); }} />
          </div>
        )}
        <div className={css.below}>
          <div className={css.ask} data-now={now ? '' : undefined}>
            <div role="status">
              <h3>{now ? now.title : 'All three are ready'}</h3>
              <p>{now ? `${now.text}${free.length ? ` The ${free.join(' and ')} ${free.length === 1 ? 'one is' : 'ones are'} done.` : ''}` : 'Same film, same timing, one shape for each screen.'}</p>
            </div>
            <div className={css.choices}>
              {now?.choices.map((c, i) => <button key={c.id} type="button" className={i ? 'btn' : 'btn decide'} onClick={() => decide(now.kind, c)}>{c.label}</button>)}
            </div>
            {asked.some((n) => made[n.kind]) && <ul>{asked.filter((n) => made[n.kind]).map((n) => <li key={n.kind}>{settled[made[n.kind]!]}<button type="button" className="btn compact" onClick={() => decide(n.kind)}>Undo<span className="sr">: {settled[made[n.kind]!]}</span></button></li>)}</ul>}
          </div>
          <div className={css.edit}>
            <label htmlFor="film-line">First line</label>
            <input id="film-line" type="text" value={headline} maxLength={140} onChange={(e) => change(e.target.value)} />
            <fieldset>
              <legend>Colour</legend>
              {COLOURS.map((c) => <label key={c.id}><input type="radio" name="film-colour" checked={c.id === colour} onChange={() => setColour(c.id)} /><i style={{ background: `linear-gradient(90deg, ${c.bg} 50%, ${c.accent} 50%)` }} />{c.label}</label>)}
            </fieldset>
            <button type="button" className="btn" onClick={() => { change(sampleHeadline); setColour('forest'); setCut(false); setMiss(''); }}>Start over</button>
          </div>
        </div>
      </>}
      <p className={`small soft ${css.note}`}>Pocket Prompter is made up. The film is drawn live in your browser, with no video file and no AI model behind&nbsp;it.</p>
    </div>
  );
}
