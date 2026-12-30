'use client';
import { Secret } from './editions/Visit';
import { Adjust } from '@/components/Range';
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
    <Adjust label="Line up the pieces" min={-10} max={10} value={offset} onValue={set} decrease="Move left" increase="Move right" />
    <p role="status">{offset ? 'Move ' + (offset > 0 ? 'left.' : 'right.') : 'The pieces line up. The page is still missing.'}</p>
    {!offset && <Secret/>}
    <Link className="btn decide" href="/">Go to the home page</Link>
  </Scene>;
}
