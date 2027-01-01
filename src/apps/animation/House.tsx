import { at, type Clip } from './logic';
const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * t))})`;
/** One frame of the film. Everything in it comes from the time and the clips. */
export function House({ clips, t, className, near }: { clips: Clip[]; t: number; className?: string; near?: boolean }) {
  const on = (id: string) => at(clips.find((c) => c.id === id)!, t), air = on('air'), fan = on('fan') * 2160, pipe = on('pipe'), rad = on('rad'), room = on('room'), n = (v: number) => +v.toFixed(1);
  return <svg viewBox={near ? "270 60 600 500" : "0 0 1200 560"} preserveAspectRatio="xMidYMax slice" aria-hidden="true" className={className}>
    <path d="M0 0H1200V560H0Z" fill="#26352f" /><path d="M0 330C160 250 300 300 460 262S800 190 1200 268V560H0Z" fill="#2e4038" /><path d="M0 400C240 340 420 392 640 366S1000 350 1200 378V560H0Z" fill="#3b5047" />
    {Array.from({ length: 44 }, (_, i) => <circle key={i} cx={n((i * 197 + t * (1.2 + (i % 3) * .5)) % 1200)} cy={n((i * 89 + t * (3 + (i % 4))) % 440)} r={1.6 + (i % 3) * .9} fill="#f3f1ea" opacity={.35 + (i % 3) * .2} />)}
    <path d="M0 452C300 418 700 440 1200 424V560H0Z" fill="#ccd5cf" /><path d="M0 500C340 470 760 492 1200 478V560H0Z" fill="#b7c3bb" />
    {/* the house, lit from the right */}
    <path d="M620 220L842 92 1064 220V446H620Z" fill="#d9cdbd" /><path d="M620 220L842 92V446H620Z" fill="#c6b9a7" /><path d="M590 232L842 84 1094 232" fill="none" stroke="#18211d" strokeWidth="22" strokeLinejoin="round" /><path d="M948 108h42v66l-42-25Z" fill="#8f8778" />
    <path d="M668 236h150v124H668Z" fill={mix([50, 66, 60], [246, 214, 160], room)} /><g opacity={room}><path d="M668 236h150v124H668Z" fill="#f9e3b6" opacity=".35" /><circle cx="716" cy="312" r="17" fill="#59493a" /><path d="M690 360q26-44 52 0Z" fill="#59493a" /><path d="M780 236v34" stroke="#59493a" strokeWidth="3" /><path d="M762 288l9-20h18l9 20Z" fill="#59493a" /></g><path d="M668 236h150v124H668ZM743 236v124" fill="none" stroke="#f3f1ea" strokeWidth="9" />
    <path d="M930 300h84v146h-84Z" fill="#21392f" /><circle cx="999" cy="376" r="4.500" fill="#d9cdbd" />
    {/* the pipe and the radiator are the only orange */}
    <path d="M436 424H560V398H668" fill="none" stroke="#18211d" strokeWidth="17" strokeLinejoin="round" /><path d="M436 424H560V398H668" pathLength="1" strokeDasharray={`${n(pipe * 100) / 100} 2`} fill="none" stroke="#ee6038" strokeWidth="9" strokeLinejoin="round" opacity={pipe ? 1 : 0} />
    {Array.from({ length: 7 }, (_, i) => { const k = Math.max(0, Math.min(1, rad * 1.6 - i * .1)); return <rect key={i} x={672 + i * 20.5} y="374" width="16" height="50" rx="3" fill={mix([243, 241, 234], [238, 96, 56], k)} />; })}
    {/* air on its way in */}
    {air > 0 && air < 1 && Array.from({ length: 7 }, (_, i) => { const p = (air * 2.4 + i / 7) % 1; return <path key={i} d={`M${n(40 + p * 210)} ${n(340 + i * 15 + Math.sin(p * 6 + i) * 5)}q20-8 40 0t40 0`} stroke="#f3f1ea" strokeWidth="4" fill="none" strokeLinecap="round" opacity={n(Math.sin(p * Math.PI))} />; })}
    <path d="M300 322h146v128H300Z" fill="#f3f1ea" /><path d="M410 322h36v128h-36Z" fill="#cfd4cb" /><path d="M312 450v9h22v-9ZM412 450v9h22v-9Z" fill="#18211d" /><circle cx="356" cy="386" r="47" fill="#21392f" /><g transform={`rotate(${n(fan)} 356 386)`}>{[0, 120, 240].map((a) => <path key={a} transform={`rotate(${a} 356 386)`} d="M356 386C368 358 380 350 360 344C342 342 342 368 356 386Z" fill="#a9bcb0" />)}</g><circle cx="356" cy="386" r="6" fill="#f3f1ea" />{[418, 426, 434].map((x) => <path key={x} d={`M${x} 340v40`} stroke="#8f9a91" strokeWidth="3" />)}
  </svg>;
}
