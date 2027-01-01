/** The mark. Below 40 pixels it loses its whiskers and one wave. */
export function Otter({ c, g, tiny }: { c: string; g: string; tiny?: boolean }) {
  return <g fill={c}>
    <path d="M-60 6C-64-36-40-66 0-66S64-36 60 6Z" /><circle cx="-50" cy="-30" r="12" /><circle cx="50" cy="-30" r="12" />
    <g fill={g}><circle cx="-25" cy="-28" r={tiny ? 8 : 5.5} /><circle cx="25" cy="-28" r={tiny ? 8 : 5.5} /><path d={tiny ? 'M-16-20Q0-29 16-20Q12-4 0-2Q-12-4-16-20Z' : 'M-12-20Q0-27 12-20Q9-9 0-7Q-9-9-12-20Z'} /></g>
    {!tiny && <path d="M0-8V-2M0-2q-8 7-16 1M0-2q8 7 16 1M-32-10l-20-4M-32-3l-21 2M32-10l20-4M32-3l21 2" stroke={g} strokeWidth="3.6" fill="none" strokeLinecap="round" />}
    <path d={tiny ? 'M-92 30q23-24 46 0t46 0 46 0 46 0' : 'M-96 20q24-20 48 0t48 0 48 0 48 0M-72 44q18-15 36 0t36 0 36 0 36 0'} stroke={c} strokeWidth={tiny ? 19 : 11.5} fill="none" strokeLinecap="round" />
  </g>;
}
