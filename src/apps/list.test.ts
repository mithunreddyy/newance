import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { apps } from './list.ts';
import { services } from '../data/services.ts';
test('every service has a working app and a picture of it', () => {
  assert.deepEqual(Object.keys(apps).sort(), services.map((s) => s.slug).sort());
  for (const slug of Object.keys(apps)) { assert(existsSync(`src/apps/${slug}/App.tsx`), slug); assert(existsSync(`public/apps/${slug}.webp`), slug); }
});
