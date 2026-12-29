import type { CSSProperties } from 'react';

// Each row is part of the order. An empty outline is a lamp the shop still needs.
export function Lamps({ quantity, stock }: { quantity: number; stock: number }) {
  const columns = quantity <= 3 ? quantity : quantity <= 12 ? 4 : quantity <= 36 ? 6 : 9;
  return <div style={{ display: 'grid', gridTemplateColumns: 'repeat(' + columns + ', 1fr)',
    '--rows': Math.ceil(quantity / columns) } as CSSProperties}>
    {Array.from({ length: quantity }, (_, i) =>
      <svg key={i} viewBox="0 0 100 96" fill={i < stock ? 'currentColor' : 'none'} stroke="currentColor"
        strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M50 42V87M31 88H69M72 43V58" strokeWidth="3"/>
        <circle cx="72" cy="60" r="2"/>
        <path d="M29 7H71L88 43H12Z"/>
        {i < stock && <path d="M36 8L24 42M43 8L37 42M50 8V42M57 8L63 42M64 8L76 42" stroke="var(--pleat, var(--sheet))" strokeWidth="1.5"/>}
      </svg>)}
  </div>;
}
