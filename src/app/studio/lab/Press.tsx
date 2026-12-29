'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { useRouter } from 'next/navigation';
import { Adjust } from '@/components/Range';
import { arrange, blocks, inks, initial, pattern, type Print } from './poster';
import { draw, loop, paper } from './print';
import css from './Press.module.css';

const tools = ['Blocks', 'Carve', 'Paint', 'Layout', 'Type', 'Motion'];
const swatches = ['Paper', 'Ink', 'Spot', 'Tint'];

// Keep the scrubber in sync without rendering the editor on each animation frame.
function Frame({progress, playing, frame, onSeek}: {
  progress: RefObject<number>; playing: boolean; frame: number; onSeek: (v: number) => void;
}) {
  const [live, update] = useState(frame);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => update(Math.round(progress.current * 100)), 100);
    return () => clearInterval(timer);
  }, [playing, progress]);
  const value = playing ? live : frame;
  return <Adjust label="Frame" min={0} max={100} value={value} display={value+'%'} onValue={onSeek} />;
}

export function Press() {
  const router = useRouter();
  const [p, set] = useState(initial), [history, remember] = useState<Print[]>([]);
  const [tool, choose] = useState('Blocks'), [playing, play] = useState(false);
  const [frame, seek] = useState(0), [status, report] = useState('');
  const [brush, select] = useState(3);
  const custom = p.block === blocks.length;
  const sheet = useRef<HTMLCanvasElement>(null);
  const progress = useRef(0);
  useEffect(() => {
    if (/^#(order|exceptions|scope|flow|ink)$/.test(location.hash)) router.replace('/studio/table/order' + location.hash);
  }, [router]);

  function change(edit: Partial<Print>) {
    remember(old => [...old.slice(-49), p]);
    set({...p, ...edit});
    report('');
  }
  function pause() {
    play(false);
    seek(Math.round(progress.current * 100));
  }
  function preview() {
    if (sheet.current && sheet.current.getBoundingClientRect().bottom < 140) {
      sheet.current.scrollIntoView({block:'start',behavior:'instant'});
    }
    play(true);
  }
  function editBlock(i: number) {
    if (tool === 'Paint') {
      if (p.colours[i] !== brush) change({colours:p.colours.map((v,k) => k === i ? brush : v)});
      return;
    }
    pause();
    progress.current = 0;
    seek(0);
    change({turns: p.turns.map((v,k) => k === i ? (v+1)%4 : v)});
  }
  useEffect(() => {
    const canvas = sheet.current!;
    let id = 0, alive = true;
    progress.current = frame / 100;
    const shape = new Path2D(pattern(p));
    const paint = () => draw(paper(p,canvas), p, progress.current, shape);
    paint();
    if (document.fonts.status === 'loading') document.fonts.ready.then(() => {
      if (alive) paint();
    });
    const start = performance.now();
    if (!playing) return () => { alive = false; };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) pause();
    });
    function tick(now: number) {
      progress.current = (frame / 100 + (now - start) / (1000 * p.seconds)) % 1;
      draw(canvas, p, progress.current, shape);
      id = requestAnimationFrame(tick);
    }
    observer.observe(canvas);
    id = requestAnimationFrame(tick);
    return () => { alive = false; observer.disconnect(); cancelAnimationFrame(id); };
  }, [p, playing, frame]);

  async function save(animated: boolean) {
    const position = Math.round(progress.current * 100) / 100;
    pause();
    await document.fonts.ready;
    const base = paper(p);
    const download = (blob: Blob | null) => {
      if (!blob) { report('Couldn’t save the poster. Try again.'); return; }
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = animated ? 'Newance-loop.svg' : 'Newance-print.png';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      report(link.download + ' is ready.');
    };
    if (animated) download(loop(base,p));
    else { draw(base,p,position); base.toBlob(download); }
    base.width = 0;
  }

  return <div className={css.room}>
    <div className={css.desk}>
      <div className={css.print}>
        <canvas ref={sheet} width={1440} height={1800} role="img" aria-label={`Poster. ${p.title}. ${p.caption}. ${custom ? 'Custom stamp' : blocks[p.block][0]} in ${inks[p.ink][0]}.`} />
        <div className={css.tiles}>
          {p.turns.map((v,i) => <button key={i} aria-label={tool === 'Paint'
            ? `Paint block ${i+1} with ${swatches[brush-1]}, now ${swatches[p.colours[i]-1]}`
            : `Rotate block ${i+1}, now ${v*90} degrees`} onClick={() => editBlock(i)} />)}
        </div>
      </div>
    </div>
    <div className={css.panel}>
      <p>Make a moving poster. {tool === 'Paint' ? 'Choose a color, then tap a block to paint it.' : 'Tap a block on the print to give it a quarter turn.'}</p>
      <div className={css.keys} role="group" aria-label="Studio tools">
        {tools.map(t => <button key={t} aria-pressed={t === tool} onClick={() => { play(false); seek(0); choose(t); }}>{t}</button>)}
      </div>
      <div className={css.bench}>
        {tool === 'Blocks' && <>
          <fieldset><legend>Printing block</legend>
            <div className={css.samples}>{blocks.map(([name,path],i) =>
              <button key={name} aria-pressed={p.block === i} onClick={() => change({block:i})}>
                <svg viewBox="0 0 160 160" aria-hidden="true"><path d={path} fill="currentColor" /></svg>{name}
              </button>)}</div>
          </fieldset>
          <fieldset><legend>Ink and paper</legend>
            <div className={css.samples}>{inks.map(([name,bg,fg,spot],i) =>
              <button key={name} aria-pressed={p.ink === i} onClick={() => change({ink:i})}>
                <span style={{background: 'linear-gradient(110deg,' + bg + ' 35%,' + fg + ' 35% 70%,' + spot + ' 70%)'}} />{name}
              </button>)}</div>
          </fieldset>
        </>}
        {tool === 'Carve' && <>
          <fieldset><legend>Tap squares to cut your stamp</legend>
            <div className={css.stamp}>{p.stamp.map((filled,i) =>
              <button key={i} aria-label={`Stamp row ${1+Math.floor(i/5)}, column ${1+i%5}`} aria-pressed={filled}
                onClick={() => change({block:blocks.length, stamp:p.stamp.map((v,k) => i === k ? !v : v)})} />
            )}</div>
          </fieldset>
          <div className="picks">
            <button onClick={() => change({block:blocks.length})} disabled={custom}>Use stamp</button>
            <button onClick={() => change({block:blocks.length, stamp:p.stamp.map(() => false)})}>Clear stamp</button>
          </div>
        </>}
        {tool === 'Paint' && <>
          <fieldset><legend>Paint on the print</legend>
            <div className={css.swatches}>{swatches.map((name,i) =>
              <button key={name} aria-pressed={brush === i+1} onClick={() => select(i+1)}>
                <span style={{background:inks[p.ink][i+1]}} />{name}
              </button>)}</div>
          </fieldset>
          <div className="picks">
            <button onClick={() => change({colours:p.colours.map(() => brush)})}>Fill all</button>
            <button onClick={() => change({colours:initial.colours})}>Restore inks</button>
          </div>
        </>}
        {tool === 'Layout' && <>
          <fieldset><legend>Repeat the top left four blocks</legend>
            <div className="picks">
              <button onClick={() => change(arrange(p,'Repeat'))}>Repeat</button>
              <button onClick={() => change(arrange(p,'Pinwheel'))}>Pinwheel</button>
            </div>
          </fieldset>
          <button className="btn" onClick={() => change(arrange(p,'Rotate'))}>Rotate pattern</button>
          <Adjust label="Block gap" min={0} max={32} step={2} value={p.inset} display={p.inset*4+' px'} onValue={inset => change({inset})} />
        </>}
        {tool === 'Type' && <>
          <label>Headline<input maxLength={32} value={p.title} onChange={e => change({title:e.target.value})} /></label>
          <label>Credit line<input maxLength={60} value={p.caption} onChange={e => change({caption:e.target.value})} /></label>
          <Adjust label="Type weight" min={400} max={800} step={50} value={p.weight} onValue={weight => change({weight})} />
        </>}
        {tool === 'Motion' && <>
          <div className="picks">{['Wave','Cascade','Counterturn'].map(motion =>
            <button key={motion} aria-pressed={motion === p.motion} onClick={() => { change({motion}); seek(0); preview(); }}>{motion}</button>)}</div>
          <button className="btn decide" onClick={() => playing ? pause() : preview()}>{playing ? 'Pause loop' : 'Play loop'}</button>
          <Adjust label="Loop length" min={2} max={12} value={p.seconds} display={p.seconds+' s'} onValue={seconds => { pause(); change({seconds}); }} />
          <Frame progress={progress} playing={playing} frame={frame} onSeek={v => { play(false); seek(v); }} />
        </>}
      </div>
      <div className={css.actions}>
        <button disabled={!history.length} onClick={() => { pause(); set(history[history.length-1]); remember(history.slice(0,-1)); report(''); }}>Undo</button>
        <button onClick={() => { play(false); seek(0); select(3); change(initial); }}>Reset poster</button>
        <Link href="/studio/table">Worktable</Link>
      </div>
      <div className={css.save}>
        <button className="btn decide" onClick={() => save(false)}>Save PNG</button>
        <button className="btn" onClick={() => save(true)}>Save loop (SVG)</button>
      </div>
      <p className="small" role="status">{status || ((custom && !p.stamp.some(Boolean)) ? 'Empty stamp. Tap a square to add ink.' : p.colours.every(c => c === 1) ? 'All blocks are blank. Choose an ink to paint.' : '1440 × 1800 px · Made in this browser')}</p>
    </div>
  </div>;
}
