'use client';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import ui from './pair.module.css';

const lines = {
  board: 'M4 4h6v16H4zM14 4h6v10h-6z', list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01', box: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10', people: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21c0-4 3-7 7-7s7 3 7 7M17 4a4 4 0 0 1 0 7M18 14c2.5.8 4 3.5 4 7',
  water: 'M2 8c3.3 0 3.3 2.5 6.7 2.500S12 8 15.3 8s3.3 2.5 6.7 2.500M2 15c3.3 0 3.3 2.5 6.7 2.500S12 15 15.3 15s3.3 2.5 6.7 2.5', day: 'M4 6h16v15H4zM4 10.500h16M8 3v5M16 3v5', card: 'M3 5h18v14H3zM3 10h18', flower: 'M12 9.500a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM12 9.500C9 6 10 3 12 3s3 3 0 6.500M14.5 12C18 9 21 10 21 12s-3 3-6.5 0M12 14.500c3 3.5 2 6.5 0 6.500s-3-3 0-6.500M9.5 12C6 15 3 14 3 12s3-3 6.5 0',
  van: 'M2 6h12v11H2zM14 10h4l4 4v3h-8M6.5 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM17.5 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z', bag: 'M5 8h14l1 13H4zM9 8V6a3 3 0 0 1 6 0v2', done: 'M4 12.500l5.5 5.500L20 6.5', back: 'M15 5l-7 7 7 7', find: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.5 15.500L21 21', page: 'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3', pen: 'M4 20l1-5L16 4l4 4L9 19zM13 7l4 4',
  play: 'M7 4l12 8-12 8z', talk: 'M3 4h18v13H10l-5 4v-4H3z', sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.500M17.5 17.500L19 19M5 19l1.5-1.500M17.5 6.500L19 5', sums: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.500a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM9 19.500a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z', drop: 'M12 3C8 9 6 12 6 15a6 6 0 0 0 12 0c0-3-2-6-6-12Z', plant: 'M7 21v-6h10v6zM12 15V8M12 10C8 10 7 7 7 5c4 0 5 2 5 5ZM12 11c4 0 5-2 5-4-4 0-5 2-5 4Z', plus: 'M12 5v14M5 12h14', home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', dial: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 3v5', pot: 'M4 9h16v5a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6zM8 6V3M12 6V3M16 6V3', shelf: 'M3 21V4h5v17zM8 21V7h5v14zM13.5 8l4.5-1.5 4 13.5-4.5 1.500z', bell: 'M6 17V11a6 6 0 0 1 12 0v6l2 1H4zM10 21h4',
};
export type IconName = keyof typeof lines;
export const Icon = ({ n, s = 22 }: { n: IconName; s?: number }) => <svg className={ui.icon} width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><path d={lines[n]} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
export type Tab<T extends string = string> = [id: T, name: string, icon: IconName, count?: number];

/** What just happened, for a few seconds. */
export function useSay() {
  const [said, set] = useState('');
  useEffect(() => { if (!said) return; const id = setTimeout(() => set(''), 3600); return () => clearTimeout(id); }, [said]);
  return [said, set] as const;
}

export type Look = { bg: string; side: string; words: string; on: string; onWords: string; main: string; pocket: string; face?: string; weight?: number; stretch?: string };
/** A client’s web app beside its phone app. They share one state, so what you do in one shows in the other. Where both don’t fit, you switch. */
export function Pair({ look, font, said, web, phone, first = 'phone' }: { look: Look; font: string; said: string; web: ReactNode; phone: ReactNode; first?: 'web' | 'phone' }) {
  const [show, see] = useState(first);
  const vars = { '--bg': look.bg, '--side': look.side, '--words': look.words, '--on': look.on, '--on-words': look.onWords, '--main': look.main, '--pocket': look.pocket, ...(look.face && { '--face': look.face }), '--w': look.weight ?? 650, '--stretch': look.stretch ?? '100%' } as CSSProperties;
  return <div className={`${ui.pair} ${font}`} style={vars} data-show={show}>
    <div className={ui.swap} role="group" aria-label="Which app"><button type="button" aria-pressed={show === 'web'} onClick={() => see('web')}>Web app</button><button type="button" aria-pressed={show === 'phone'} onClick={() => see('phone')}>Phone app</button></div>
    {web}{phone}
    <p role="status" className={ui.toast} data-on={!!said || undefined}>{said}</p>
  </div>;
}

export function Web<T extends string>({ logo, who, tabs, at, go, title, tools, undo, children }: { logo: ReactNode; who: [string, string]; tabs: Tab<T>[]; at: T; go: (t: T) => void; title: string; tools?: ReactNode; undo?: { can: boolean; undo: () => void }; children: ReactNode }) {
  return <section className={ui.web} aria-label="Web app">
    <aside><div className={ui.logo}>{logo}</div><nav aria-label="Web app">{tabs.map(([id, name, icon, n]) => <button key={id} type="button" aria-label={n ? `${name}, ${n}` : undefined} aria-current={at === id ? 'page' : undefined} onClick={() => go(id)}><Icon n={icon} s={20} /><span>{name}</span>{!!n && <i>{n}</i>}</button>)}</nav><p><b>{who[0]}</b><span>{who[1]}</span></p></aside>
    <div className={ui.main}><header><h3>{title}</h3><div>{tools}{undo && <button type="button" className={ui.undo} disabled={!undo.can} onClick={undo.undo}>Undo</button>}</div></header><div className={ui.body}>{children}</div></div>
  </section>;
}

/** `screen` names what is showing. When it changes the view starts at the top, and keyboard focus stays inside the phone. */
export function Phone<T extends string>({ tabs, at, go, screen, bar, children }: { tabs: Tab<T>[]; at: T; go: (t: T) => void; screen: string; bar?: ReactNode; children: ReactNode }) {
  const view = useRef<HTMLDivElement>(null), was = useRef(screen);
  useEffect(() => { if (was.current === screen) return; was.current = screen; view.current?.scrollTo(0, 0); if (document.activeElement === document.body) view.current?.focus({ preventScroll: true }); }, [screen]);
  return <section className={ui.phone} aria-label="Phone app"><div className={ui.glass}>
    <div className={ui.top} aria-hidden="true"><b>9:41</b><i /><span><svg width="44" height="14" viewBox="0 0 44 14"><path d="M1 13V9M5 13V7M9 13V4M13 13V1" stroke="currentColor" strokeWidth="2.6" /><rect x="21" y="2" width="19" height="10" rx="3" fill="none" stroke="currentColor" /><rect x="23" y="4" width="12" height="6" rx="1.5" fill="currentColor" /><path d="M42 5.500v3" stroke="currentColor" strokeWidth="2" /></svg></span></div>
    <div className={ui.view} ref={view} key={screen} tabIndex={-1}>{children}</div>
    {bar && <div className={ui.bar}>{bar}</div>}
    <nav aria-label="Phone app">{tabs.map(([id, name, icon, n]) => <button key={id} type="button" aria-label={n ? `${name}, ${n}` : undefined} aria-current={at === id ? 'page' : undefined} onClick={() => go(id)}><span><Icon n={icon} s={24} />{!!n && <i>{n}</i>}</span>{name}</button>)}</nav>
  </div></section>;
}

export const Find = ({ q, set, label }: { q: string; set: (s: string) => void; label: string }) => <label className={ui.find}><Icon n="find" s={18} /><input value={q} placeholder={label} aria-label={label} onChange={(e) => set(e.target.value)} /></label>;
export const Back = ({ to, go }: { to: string; go: () => void }) => <button type="button" className={ui.back} onClick={go}><Icon n="back" />{to}</button>;
export const Count = ({ n, name, less, more, full }: { n: number; name: string; less: () => void; more: () => void; full?: boolean }) => <span className={ui.count}><button type="button" aria-label={'One less ' + name} disabled={!n} onClick={less}>−</button><output>{n}</output><button type="button" aria-label={'One more ' + name} disabled={full} onClick={more}>+</button></span>;
/** A few choices where one is on. */
export const Pick = <T extends string>({ of, at, set, label }: { of: readonly T[]; at: T; set: (v: T) => void; label: string }) => <div className={ui.seg} role="group" aria-label={label}>{of.map((x) => <button key={x} type="button" aria-pressed={at === x} onClick={() => set(x)}>{x}</button>)}</div>;
