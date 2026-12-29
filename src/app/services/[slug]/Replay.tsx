'use client';

import { replayService } from '@/stage/Stage';
import css from './page.module.css';

export function Replay() {
  return <button type="button" className={css.replay} data-walk onClick={replayService}>
    Replay motion
  </button>;
}
