import css from './call.module.css';

const handle = 'M65 120 Q68 66 118 48 C208 15 388 15 478 48 Q528 66 531 120 L534 156 Q536 179 512 182 L416 182 Q396 181 396 162 L395 130 Q395 110 374 107 Q298 98 222 107 Q201 110 201 130 L200 162 Q200 181 180 182 L84 182 Q60 179 62 156 Z';
const coil = 'c-2 24 -19 22 -15 0 s36 -20 36 0 ';

export function Receiver({ lifted }: { lifted: boolean }) {
  return <svg className={css.receiver} viewBox="0 0 660 325" aria-hidden="true" data-lifted={lifted || undefined}>
    <g fill="none" stroke="var(--pine)" strokeWidth="8" strokeLinecap="round">
      <path className={css.cord} pathLength="1" d={'M-500 303 H-12 ' + coil.repeat(7) + 'C158 303 128 262 167 251'} />
    </g>
    <g className={css.lift}>
      <g transform="translate(20 39) rotate(-13 298 120)">
        <g fill="var(--pine)">
          {[68,402].map(x => <g key={x} transform={'translate(' + x + ' 167)'}>
            <rect width="126" height="37" rx="14" />
            <path d="M8 27H118" stroke="#41574d" strokeWidth="3" />
          </g>)}
        </g>
        <path d={handle} fill="#b84221" transform="translate(0 10)" />
        <path d={handle} fill="var(--flame)" />
        <path d="M80 115 Q84 76 126 60 C211 30 384 30 470 60" stroke="#ff885f" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M66 136H200 M396 136H530" stroke="#c74723" strokeWidth="3" />
        {[100,115,130,145,160].map(x => <path key={x} d={'M'+x+' 151v13'} stroke="#973b21" strokeWidth="5" strokeLinecap="round" />)}
      </g>
    </g>
  </svg>;
}
