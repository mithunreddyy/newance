'use client';
import { Ink } from '../studio/lab/Ink';
import { remember } from '@/app/studio/table/session';
import { keepNotes } from '@/app/start/notes';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { useStay } from '@/components/useStay';
import { flatten, formOf, stand } from '@/stage/forms';
import { colours, type Note } from '@/stage/notes';
import { look } from '@/stage/Stage';
import { Big } from '@/stage/Scene';
import css from './page.module.css';

const MOST = 3, WIDE = 1400, TALL = 1.2;
const numbers = ['One', 'Two', 'Three'];
const inside = (v: number) => Math.min(0.98, Math.max(0.02, v));

/** Bring a picture of a page, mark what bothers you, then stand it in the room with your notes round it. Nothing leaves the browser. */
export default function YourPage() {
  const [compare,setCompare]=useState(false);
  const [crop,setCrop]=useState(50);
  const [shot, setShot] = useState<HTMLCanvasElement | null>(null), [notes, setNotes] = useState<Note[]>([]), [form, setForm] = useState('blank-page'), [used, setUsed] = useState<string[]>([]), [say, setSay] = useState('');
  const router = useRouter(), view = useRef<HTMLCanvasElement>(null), list = useRef<HTMLOListElement>(null), file = useRef<HTMLInputElement>(null);
  const up = form.startsWith('page:');
  const picture = formOf(form);
  const ratio = shot && !up ? shot.width / shot.height : picture.w / picture.h;
  const does = useStay<HTMLDivElement>(up ? 'up' : shot ? 'mark' : 'empty');
  useEffect(look, [form, shot]);
  useEffect(() => { if (shot && view.current) { view.current.width = shot.width; view.current.height = shot.height; view.current.getContext('2d')!.drawImage(shot, 0, 0); } }, [shot, up]);

  function bring(picture: CanvasImageSource, w: number, h: number) {
    // The top of a long page is the part people see first, so that is what is kept.
    const k = Math.min(1, WIDE / w), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(Math.min(h * k, w * k * TALL));
    const g = c.getContext('2d', { willReadFrequently: true })!; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(picture, 0, 0, w * k, h * k);
    const s = document.createElement('canvas'); s.width = 120; s.height = 120; const t = s.getContext('2d')!; t.drawImage(c, 0, 0, 120, 120);
    setCompare(false);setCrop(50);
    setUsed(colours(t.getImageData(0, 0, 120, 120).data)); setShot(c); setNotes([]); setForm('wall');
    setSay(h * k > c.height + 1 ? 'Here is the top of it. Press on the first thing that bothers you.' : 'Press on the first thing that bothers you.');
  }
  async function take(f?: File | null) {
    if (!f) return;
    try { const b = await createImageBitmap(f); bring(b, b.width, b.height); b.close(); } catch { setSay('That file isn’t a picture we can open. Try a PNG or a JPG.'); }
  }
  const newest = useRef(take); newest.current = take;
  useEffect(() => {
    const paste = (e: ClipboardEvent) => { const f = [...(e.clipboardData?.files ?? [])].find((x) => x.type.startsWith('image/')); if (f) { e.preventDefault(); newest.current(f); } };
    addEventListener('paste', paste); return () => removeEventListener('paste', paste);
  }, []);

  function mark(x: number, y: number) {
    if (notes.length === MOST) { setSay('That is three. Remove one to mark something else.'); return; }
    setNotes([...notes, { x: inside(x), y: inside(y), text: '' }]); setSay('');
    requestAnimationFrame(() => list.current?.querySelector<HTMLInputElement>('li:last-child input')?.focus());
  }
  const change = (i: number, to: Partial<Note>) => setNotes((all) => all.map((n, k) => (k === i ? { ...n, ...to } : n)));
  const at = (e: PointerEvent) => { const r = view.current!.getBoundingClientRect(); return { x: inside((e.clientX - r.left) / r.width), y: inside((e.clientY - r.top) / r.height) }; };
  const nudge = (e: KeyboardEvent, i: number) => {
    const d = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, -0.02], ArrowDown: [0, 0.02] }[e.key]; if (!d) return;
    e.preventDefault(); change(i, { x: inside(notes[i].x + d[0]), y: inside(notes[i].y + d[1]) });
  };

  const said = notes.filter((n) => n.text.trim());
  function raise() {
    if (!said.length) { setSay(notes.length ? 'Write a few words beside a mark first.' : 'Mark one thing on the page first.'); list.current?.querySelector('input')?.focus(); return; }
    setNotes(said); setForm(stand(shot!, said, used)); setSay('Your page is up.');
    if (matchMedia('(max-width: 900px), (max-width: 1100px) and (orientation: portrait)').matches) scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  function carry() {
    remember({ picture: flatten(form).toDataURL('image/png') });
    keepNotes(['On the page I have today:', ...said.map((n, i) => `${i + 1}. ${n.text.trim()}`)].join('\n'));
    router.push('/start');
  }
  const save = () => flatten(form).toBlob((b) => {
    if (!b) return; const url = URL.createObjectURL(b), a = document.createElement('a'); a.href = url; a.download = 'My page, marked.png'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); setSay('Download started. Nothing was sent.');
  }, 'image/png');

  return (
    <section className={css.page} data-form={form} data-first onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); take(e.dataTransfer.files[0]); }}>
      <div className={css.spot} style={{ '--ratio': ratio } as CSSProperties} data-spot data-solid={shot && !up ? true : undefined}>
        {shot && !up && (
          <div className={css.shot}>
            <canvas ref={view} role="img" aria-label="The page you brought" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); mark((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); }} />
            {compare && <div className={css.contrast} style={{width:crop+'%'}} aria-hidden="true"/>}
            {notes.map((n, i) => (
              <button key={i} type="button" className={css.dot} style={{ left: `${n.x * 100}%`, top: `${n.y * 100}%` }} aria-label={`Mark ${i + 1}. Arrow keys move it.`} onKeyDown={(e) => nudge(e, i)}
                onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) change(i, at(e)); }}>{i + 1}</button>
            ))}
          </div>
        )}
      </div>
      <div className={css.words}>
        <Big as="h1" lines={['Now', 'your page']} />
        {!shot && <p>Bring a picture of a page you have today. Mark up to three things that bother you, and it will stand here with your notes round&nbsp;it.</p>}
        {shot && !up && (
          <>
          <div className="picks">
            <button aria-pressed={compare} onClick={()=>setCompare(!compare)}>{compare?'Show original':'Check without color'}</button>
          </div>
          {compare && <label>Grayscale comparison · {crop}%<input type="range" min="0" max="100" value={crop} onChange={e=>setCrop(+e.target.value)}/></label>}
          <ol ref={list} className={css.notes}>
            {notes.map((n, i) => (
              <li key={i}>
                <label htmlFor={`note-${i}`}><b aria-hidden="true">{i + 1}</b><span className="sr">{numbers[i]}: </span>What bothers you here?</label>
                <div><input id={`note-${i}`} maxLength={80} autoComplete="off" value={n.text} onChange={(e) => { change(i, { text: e.target.value }); setSay(''); }} onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) raise(); }} /><button type="button" onClick={() => { setNotes(notes.filter((_, k) => k !== i)); setSay('Mark removed.'); }} aria-label={`Remove mark ${i + 1}`}>Remove</button></div>
                {i>0 && <button className={css.prioritize} onClick={()=>setNotes([n,...notes.filter((_,j)=>i!==j)])}>Make this the first decision</button>}
              </li>
            ))}
          </ol></>
        )}
        {up && (
          <div className={css.used}>
            <p>The colours your page uses&nbsp;most</p>
            <ul>{used.map((c) => <li key={c}><i style={{ background: c }} /><span className="num">{c}</span></li>)}</ul>
            <details><summary>Check type and contrast</summary><Ink palette={used} /></details>
          </div>
        )}
        <div className={css.do} ref={does}>
          <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { take(e.target.files?.[0]); e.target.value = ''; }} />
          {!shot && <><button type="button" className="btn decide" onClick={() => file.current!.click()}>Choose a picture</button><button type="button" className="btn" onClick={() => { const c = flatten('better-0', true); bring(c, c.width, c.height); }}>Use our ordinary page</button></>}
          {shot && !up && <><button type="button" className="btn decide" onClick={raise}>Stand it in the studio</button>{notes.length < MOST && <button type="button" className="btn" onClick={() => mark(0.5, 0.2 + notes.length * 0.25)}>Add a mark</button>}<button type="button" className="btn" onClick={() => { setShot(null); setNotes([]); setForm('blank-page'); setSay(''); }}>Start again</button></>}
          {up && <><button type="button" className="btn decide" onClick={carry}>Put this in a brief</button><button type="button" className="btn" onClick={save}>Save the picture</button><button type="button" className="btn" onClick={() => { setForm('wall'); setSay(''); }}>Change the notes</button></>}
        </div>
        <p role="status" className={css.say}>{say}</p>
        <p className="small">{!shot && 'You can also paste one, or drop it here. '}It stays in this browser. Nothing is&nbsp;uploaded.</p>
      </div>
    </section>
  );
}
