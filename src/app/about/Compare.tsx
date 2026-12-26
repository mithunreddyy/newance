'use client';
import { useEffect, useState } from 'react';
import { look } from '@/stage/Stage';
import { Big, Scene } from '@/stage/Scene';

/** The last of the four changes. Go back to the first page and forward again. */
export function Compare() {
  const [before, setBefore] = useState(false), form = before ? 'better-0' : 'better-4';
  useEffect(look, [form]);
  return (
    <Scene form={form} long>
      <Big lines={['Create', 'meaningful', 'differences.']} />
      <p>The room goes dark and the lamp comes on. The strongest colour is saved for the one thing you&nbsp;press.</p>
      <button type="button" className="btn decide" onClick={() => setBefore(!before)}>{before ? 'See where it ended' : 'See where it started'}</button>
      <p role="status" className="sr">{before ? 'Showing the first page.' : 'Showing the finished page.'}</p>
    </Scene>
  );
}
