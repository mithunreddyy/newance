'use client';
import Link from 'next/link';
import { useEffect, useRef, type CSSProperties, type PointerEvent } from 'react';
import { drag } from '@/components/drag';
import { Book } from '@/components/Book';
import { glide } from '@/scenes/glide';
import { keepNotes } from '../start/notes';
import { useChoice } from '../studio/table/session';
import { boards, excerpt, eye, note, round, scale } from './boards';
import { Enquiry } from './Enquiry';
import css from './LineUp.module.css';

/** The same three questions as the brief, so nobody answers twice. */
const questions = ['What is it?', 'Who will use it?', 'What isn’t working today?'];

/** The visitor's first answer hangs in nine pieces. Each answer walks them round to where it reads. */
export function LineUp({ canSend }: { canSend: boolean }) {
  const [answers, write] = useChoice('contact'), goal = round(answers), words = excerpt(answers[0]) || 'What are you making?';
  const view = useRef<HTMLDivElement>(null), scene = useRef<HTMLDivElement>(null), yaw = useRef(goal), stop = useRef(() => {});
  const pose = (a: number) => { yaw.current = a; scene.current?.style.setProperty('--yaw', `${a}deg`); };
  const settle = (ms: number) => { stop.current(); const from = yaw.current, to = goal; stop.current = glide(ms, (k) => pose(from + (to - from) * k)); };
  useEffect(() => { if (yaw.current !== goal) settle(900); return () => stop.current(); }, [goal]); // eslint-disable-line react-hooks/exhaustive-deps

  // The biggest size at which the whole sentence fits the picture.
  useEffect(() => {
    const el = view.current!;
    const fit = () => {
      const w = el.clientWidth, h = el.clientHeight, pen = document.createElement('div');
      pen.className = css.words; pen.textContent = words;
      Object.assign(pen.style, { position: 'absolute', visibility: 'hidden', width: `${w}px`, height: 'auto', display: 'block' });
      el.append(pen);
      let px = h * 0.42;
      for (; px > 14; px *= 0.96) { pen.style.fontSize = `${px}px`; if (pen.offsetHeight <= h * 0.96 && pen.scrollWidth <= w + 1) break; }
      pen.remove(); el.style.setProperty('--size', `${px}px`);
    };
    const size = new ResizeObserver(fit); size.observe(el);
    document.fonts.ready.then(fit);
    return () => size.disconnect();
  }, [words]);

  const turn = (e: PointerEvent<HTMLDivElement>) => { stop.current(); const from = yaw.current; drag(e, (dx) => pose(Math.max(-45, Math.min(45, from + dx * 0.16))), () => settle(700)); };
  const text = note(questions, answers), left = answers.filter((a) => !a.trim()).length;
  const carry = <Link className="btn decide" href="/start" onNavigate={() => { if (text) keepNotes(text); }}>{text ? 'Take it to the brief' : 'Start a brief'}</Link>;

  return <div className={css.line} data-ready={!left || undefined}>
    <div ref={view} className={css.view} aria-hidden="true" onPointerDown={turn} style={{ perspective: eye }}>
      <div ref={scene} className={css.scene} style={{ '--yaw': round(['', '', '']) + 'deg' } as CSSProperties}>
        {boards.map(([x, y, w, h, z], i) => <div key={i} className={css.board} style={{ left: x + '%', top: y + '%', width: w + '%', height: h + '%', transformOrigin: `${(50 - x) / w * 100}% ${(50 - y) / h * 100}%`, transform: `translateZ(${z}px) scale(${scale(z)})` }}>
          <div className={css.words} style={{ left: -x / w * 100 + '%', top: -y / h * 100 + '%', width: 10000 / w + '%', height: 10000 / h + '%' }}>{words}</div>
        </div>)}
      </div>
    </div>
    <div className={css.ask}>
      {questions.map((q, i) => <label key={q}>{q}<textarea className="ruled" rows={1} maxLength={420} value={answers[i]} onChange={(e) => write(answers.map((a, k) => (k === i ? e.target.value : a)))} /></label>)}
      <p role="status">{left ? `${['', 'One more answer', 'Two more answers', 'Three answers'][left]} and it lines up. You can stop at any one.` : 'It lines up.'}</p>
      <div className={css.actions}>{canSend && <Enquiry brief={text ? () => text : undefined} label="Write an enquiry" />}{carry}<Book button /></div>
      <p className={css.small}>{canSend ? 'You check everything before it’s sent.' : 'Nothing is sent from this page. You can save, print or share the brief yourself.'}</p>
    </div>
  </div>;
}
