'use client';
import { useState } from 'react';
import { day, sun, use } from './logic';
import css from './app.module.css';

const X = (h: number) => 60 + h * 38, Y = (v: number) => 400 - v * 3.1;
const curve = (a: number[]) => a.map((v, h) => `${h ? 'L' : 'M'}${X(h)} ${Y(v)}`).join('');
const hour = (h: number) => (h === 0 ? 'Midnight' : h === 12 ? 'Noon' : h < 12 ? `${h} am` : `${h - 12} pm`);

/** A day on the street: the sun, what the homes use, and who covers the evening. */
export function Chart({ size, live }: { size: number; live?: boolean }) {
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
