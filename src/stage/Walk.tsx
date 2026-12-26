'use client';
import { walk } from './Stage';

export function Walk() {
  return <button type="button" className="btn" data-walk onClick={walk}>See it from the side</button>;
}
