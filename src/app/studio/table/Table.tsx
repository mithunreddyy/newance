'use client';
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
  const [scale, resize] = useState(100);
  const [selected, select] = useState(-1), [dx, setDx] = useState(4);
  const table = useRef<HTMLDivElement>(null), detail = useRef<HTMLHeadingElement>(null);
  const current = services[selected];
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
    const light = () => { const d = new Date(); setDx(-lightAt(d.getHours() + d.getMinutes() / 60)[0] * 26); };
    light(); const id = setInterval(light, 60000);
    return () => clearInterval(id);
  }, []);
  const zoom = (i: number) => {
    const change = () => {
      history.pushState(null, '', i < 0 ? location.pathname : '#' + services[i].slug);
      flushSync(() => select(i));
      const target = i < 0 ? table.current?.querySelectorAll('button')[selected] : detail.current;
      target?.focus({ preventScroll: true });
      const visible = i < 0 ? target : detail.current?.parentElement?.parentElement;
      visible?.scrollIntoView({ block: i < 0 ? 'center' : 'start', behavior: 'instant' });
    };
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(change);
    else change();
  };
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
  return <section style={{ '--dx': dx + 'px', '--duration': job.speed + 'ms' } as CSSProperties}>
    <div className={css.bar}><h1>The worktable</h1><a href="#process">Process</a><a href="#studies">Studies</a><a href="#press">Editions</a>
      <button className="btn" aria-pressed={sound} onClick={() => { if (!sound) rustle(); remember({ sound: !sound }); }}>Sound {sound ? 'on' : 'off'}</button></div>
    <div className={css.bar}><p>One made-up lamp shop. Pick a piece to change it. Your choices stay here until you reload.</p><Customer /></div>
    {!current ? <>
      <div className={css.map}>
        <label>Table size <input type="range" min="65" max="180" step="5" value={scale} onChange={e => resize(+e.target.value)} /></label>
        <output>{scale}%</output>
      </div>
      <div className={css.pan}>
      <div ref={table} className={css.desk} style={{ width: scale + '%' }}>
      {services.map((s, i) => <button key={s.slug} className={css.object}
        onPointerMove={e => {
          if (e.pointerType !== 'mouse') return;
          const r = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty('--tilt', (e.clientX - r.left - r.width / 2) / r.width * 14 + 'deg');
          e.currentTarget.style.setProperty('--lean', (r.top + r.height / 2 - e.clientY) / r.height * 14 + 'deg');
        }}
        onClick={() => zoom(i)} aria-label={titles[i] + ', ' + s.name}>
        <div style={{ viewTransitionName: 'proof-' + s.slug }}><Proof slug={s.slug} /></div>{titles[i]}
      </button>)}
      </div></div>
    </> : <div className={css.split}>
      <div className={css.proof}>
        <div key={current.slug} style={{ viewTransitionName: 'proof-' + current.slug }}><Proof slug={current.slug} /></div>
        {['design-system', 'design-engineering'].includes(current.slug) && <div className={css.family}>
          {['website', 'mobile-app', 'ai-agents', 'pitch-deck'].map(slug => <Proof key={slug} slug={slug} />)}
        </div>}
      </div>
      <div className={css.controls}>
        <h2 ref={detail} tabIndex={-1}>{titles[selected]}</h2>
        <p>{steps.find(step => step[1] === current.slug)?.[2] ?? current.line}</p>
        <Controls slug={current.slug} />
        <div className={css.bar}><button className="btn" onClick={() => zoom(-1)}>Zoom out</button><button className="btn" onClick={() => zoom((selected + services.length - 1) % services.length)}>Previous piece</button><button className="btn" onClick={() => zoom((selected + 1) % services.length)}>Next piece</button></div>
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
    <div className={css.bar} style={{ marginTop: '2rem' }}>
      <button className="btn decide" onClick={() => download(presentation(job, line), 'Studio sheet')}>Save the whole sheet</button>
      <button className="btn" onClick={() => { keepNotes('Studio study\n' + summary(job, q)); router.push('/start' + (current ? '?service=' + current.slug : '')); }}>Put this in a brief</button>
      <Link href="/#line">Draw your own line</Link>
      <button className="btn" onClick={() => remember({ job: initial, line: null, previous: null })}>Reset the shop and line</button>
    </div>
    <div className={css.panel} id="process">
      <h2>From a note to a shop</h2>
      <p role="status">{q.name} · {q.audience}. Change the customer above and follow the job across the table.</p>
      <div className={css.rail}>{steps.map(([name, slug, text]) =>
        <button key={name} className={css.object} onClick={() => zoom(services.findIndex(s => s.slug === slug))}>
          <Proof slug={slug} /><b>{name}</b><span>{text}</span>
        </button>)}</div>
    </div>
  </section>;
}
