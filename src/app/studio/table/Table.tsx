'use client';
import { Inspect, StudioDesk } from './StudioDesk';
import { Adjust } from '@/components/Range';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import { services } from '@/data/services';
import { lightAt } from '@/stage/light';
import { keepNotes } from '@/app/start/notes';
import { usePlan, useStudio, remember } from './session';
import { initial, summary } from './project';
import { Proof, presentation, download, titles } from './Proof';
import { Controls, Customer } from './Controls';
import css from './table.module.css';

const sizes = ['Small', 'Medium', 'Large'];
let audio: AudioContext | undefined;
function rustle() {
  if (!window.AudioContext) return;
  audio ??= new AudioContext();
  const sound = audio.createBuffer(1, Math.floor(audio.sampleRate * 0.12), audio.sampleRate);
  const samples = sound.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() - 0.5) * 0.07 * (1 - i / samples.length) ** 3;
  const source = audio.createBufferSource(); source.buffer = sound;
  const filter = audio.createBiquadFilter(); filter.frequency.value = 2200;
  source.connect(filter).connect(audio.destination); source.start();
}

export function Table() {
  const { job, line, sound } = useStudio(), router = useRouter(), q = usePlan(job);
  const [scale, resize] = useState(2);
  const [selected, select] = useState(-1);
  const [sun, setSun] = useState(() => lightAt(12));
  const bench = useRef<HTMLDivElement>(null);
  const [full, setFull] = useState(false);
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    setAvailable(document.fullscreenEnabled);
    const sync = () => setFull(document.fullscreenElement === bench.current);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);
  const table = useRef<HTMLDivElement>(null), detail = useRef<HTMLHeadingElement>(null);
  const fromDesk = useRef<string | null>(null);
  const current = services[selected];
  const editor = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const read = () => select(services.findIndex(s => s.slug === location.hash.slice(1)));
    read(); addEventListener('popstate', read);
    return () => removeEventListener('popstate', read);
  }, []);
  useEffect(() => {
    if (!sound) return;
    const listen = (e: MouseEvent) => {
      if ((e.target as Element).closest('main button, main a, main input')) rustle();
    };
    document.addEventListener('click', listen, true);
    return () => document.removeEventListener('click', listen, true);
  }, [sound]);
  useEffect(() => {
    const light = () => { const d = new Date(); setSun(lightAt(d.getHours() + d.getMinutes() / 60)); };
    light(); const id = setInterval(light, 60000);
    return () => clearInterval(id);
  }, []);
  const zoom = (i: number, piece: string | null = null) => {
    if (!current) fromDesk.current = piece;
    history.pushState(null, '', i < 0 ? location.pathname : '#' + services[i].slug);
    flushSync(() => select(i));
    const object = fromDesk.current && document.querySelector<HTMLButtonElement>(`button[data-piece="${fromDesk.current}"]`);
    const target = i < 0 ? object || table.current?.querySelectorAll('button')[selected] : detail.current;
    target?.focus({ preventScroll: true });
    if (i < 0 && object) bench.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    else if (i < 0) target?.scrollIntoView({ block: 'center', behavior: 'instant' });
  };
  useEffect(() => {
    if (current && location.hash === '#' + current.slug) {
      if (document.fullscreenElement === bench.current) bench.current?.scrollTo(0,0);
      else editor.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }, [current]);
  const service = current && '/services/' + current.slug + '#workshop';
  const steps = [
    ['Idea', 'brand-identity', job.hotels ? 'A lamp to repeat across a hotel.' : 'A lamp to read by at home.'],
    ['Questions', 'web-app', 'Can we supply ' + q.quantity + ' from a shelf of ' + job.stock + '?'],
    ['Sketches', 'animation', 'Try three scales before choosing the last frame.'],
    ['Identity', 'design-system', 'Set the type, ink and space around the name.'],
    ['Prototype', 'mobile-app', 'Try “' + q.action + '” under either thumb.'],
    ['Build', 'full-stack', q.result + '.'],
    ['Test', 'design-engineering', q.issue || 'The action fits the phone.'],
    ['Shop', 'website', q.action + ' for ' + q.audience.toLowerCase() + '.'],
  ];
  return <section className={css.table} style={{ '--dx': -sun[0] * 26 + 'px', '--warmth': (1-sun[5])*.32, '--light-x': -sun[0]/sun[2], '--light-y': sun[1]/sun[2], '--duration': job.speed + 'ms' } as CSSProperties}>
    <div ref={bench} className={css.bench} data-editing={!!current}>
      <header className={css.head}>
        <div className={css.title}>
          <h1>The worktable</h1>
          {!current && <p id="desk-help">Drag to move. Tap to inspect. <span>Arrow keys move a piece. R rotates it.</span></p>}
          <div className={css.bar}>
            <Customer />
            <button className={css.sound} aria-pressed={sound} onClick={() => { if (!sound) rustle(); remember({ sound: !sound }); }}><i className="rocker" aria-hidden="true" />Sound {sound ? 'on' : 'off'}</button>
            {available && <button className={css.sound} onClick={async () => {
              try {
                if (full) await document.exitFullscreen();
                else await bench.current?.requestFullscreen();
              } catch { setAvailable(false); }
            }}>{full ? 'Exit full screen' : 'Full screen'}</button>}
          </div>
        </div>
        <StudioDesk editing={!!current} open={slug => zoom(services.findIndex(s => s.slug === slug), slug)} />
        {current && <button className="btn compact" onClick={() => { fromDesk.current = null; zoom(-1); }}>See all twelve pieces</button>}
      </header>
      {!current ? <div>
        <div className={css.ticket}>
            <div role="status">
              <span>{q.name}</span>
              <span>{q.quantity} {q.quantity === 1 ? 'lamp' : 'lamps'} · ${q.total.toLocaleString('en-US')}</span>
              <strong data-review={q.review}>{q.review ? q.quantity - job.stock + ' short' : q.result}</strong>
            </div>
            <button className={'btn compact ' + css.stock} onClick={() => zoom(services.findIndex(s => s.slug === 'full-stack'))}>
              Change stock · {job.stock} available
            </button>
        </div>


        <div className={css.map}>
          <h2><a href="#pieces">See all twelve pieces</a></h2>
          <Adjust label="Piece size" min={1} max={3} value={scale} display={sizes[scale - 1]} onValue={resize} />
        </div>
        <div id="pieces" ref={table} className={css.desk} data-size={scale}>
          {services.map((s, i) => <button key={s.slug} className={css.object}
            onPointerMove={e => {
              if (e.pointerType !== 'mouse') return;
              const r = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty('--tilt', (e.clientX - r.left - r.width / 2) / r.width * 14 + 'deg');
              e.currentTarget.style.setProperty('--lean', (r.top + r.height / 2 - e.clientY) / r.height * 14 + 'deg');
            }}
            onClick={() => zoom(i)} aria-label={titles[i] + ', ' + s.name}>
            <div><Proof slug={s.slug} /></div>
            <span className={css.tag}><small aria-hidden="true">{String(i + 1).padStart(2, '0')}</small><span>{titles[i]}</span></span>
          </button>)}
        </div>
      </div> : <div ref={editor} className={css.split}>
        <div className={css.proof}>
          <div key={current.slug} style={{ viewTransitionName: 'proof-' + current.slug }}><Inspect slug={current.slug} /></div>
          {['design-system', 'design-engineering'].includes(current.slug) && <div className={css.family}>
            {['website', 'mobile-app', 'ai-agents', 'pitch-deck'].map(slug => <Proof key={slug} slug={slug} />)}
          </div>}
        </div>
        <div className={css.controls + ' ' + css.sheet}>
          <span>Piece {selected + 1} of {services.length}</span>
          <h2 ref={detail} tabIndex={-1}>{titles[selected]}</h2>
          <p>{steps.find(step => step[1] === current.slug)?.[2] ?? current.line}</p>
          <Controls slug={current.slug} />
          <nav className={css.paging} aria-label="Worktable pieces">
            <button className="btn compact" onClick={() => zoom((selected + services.length - 1) % services.length)}>Previous piece</button>
            <button className="btn compact" onClick={() => zoom(-1)}>Zoom out</button>
            <button className="btn compact" onClick={() => zoom((selected + 1) % services.length)}>Next piece</button>
          </nav>
          <Link href={service} onNavigate={event => {
            if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
            event.preventDefault();
            document.startViewTransition(() => new Promise<void>(resolve => {
              // A slow route should never keep the old page frozen.
              const done = () => {
                clearTimeout(timer);
                document.removeEventListener('workshop-ready', done);
                resolve();
              };
              const timer = setTimeout(done, 650);
              document.addEventListener('workshop-ready', done);
              router.push(service);
            }));
          }}>Explore {current.name}</Link>
        </div>
      </div>}
    </div>
    <nav className={css.jump} aria-label="On this page">
      <Link href="/studio/table/order#order">Run an order</Link><a href="#process">Process</a><a href="#studies">Studies</a><a href="#press">Editions</a>
    </nav>
    <div className={css.bar + ' ' + css.actions}>
      <button className="btn decide" onClick={() => download(presentation(job, line), 'Studio sheet')}>Save the whole sheet</button>
      <button className="btn" onClick={() => { keepNotes('Studio study\n' + summary(job, q)); router.push('/start' + (current ? '?service=' + current.slug : '')); }}>Put this in a brief</button>
      <Link className="btn" href="/#line">Draw your own line</Link>
      <button className="btn" onClick={() => remember({ job: initial, line: null, previous: null })}>Reset the shop and line</button>
    </div>
    <p className={css.warning}>Reloading clears unsaved changes.</p>
    <div className={css.panel} id="process">
      <div className={css.lead}>
        <h2>From a note to a shop</h2>
        <p role="status">{q.name} · {q.audience}. Open a step to see how your choices shape the shop.</p>
      </div>
      <ol className={css.rail}>{steps.map(([name, slug, text], i) =>
        <li key={name}><button className={css.hang} onClick={() => zoom(services.findIndex(s => s.slug === slug))}>
          <Proof slug={slug} /><b><small>{i + 1}</small> {name}</b><span>{text}</span>
        </button></li>)}</ol>
    </div>
  </section>;
}
