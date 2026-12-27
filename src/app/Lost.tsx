'use client';
import { look } from '@/stage/Stage';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Big, Scene } from '@/stage/Scene';

export function Lost() {
  const [offset, set] = useState(6);
  useEffect(look, [offset]);
  return <Scene form={'lost-' + offset} first>
    <Big as="h1" lines={['Nothing', 'built', 'here']} />
    <p>The address may be mistyped, or the page has moved.</p>
    <label>Line up the pieces <input type="range" min="-10" max="10" value={offset} onChange={e => set(+e.target.value)} /></label>
    <p role="status">{offset ? 'Move ' + (offset > 0 ? 'left.' : 'right.') : 'The pieces line up. The page is still missing.'}</p>
    <Link className="btn decide" href="/">Go to the home page</Link>
  </Scene>;
}
