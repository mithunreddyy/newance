import test from 'node:test';
import assert from 'node:assert/strict';
import { isTaken, nearest, plan, smallest, start, times, type Box } from './logic.ts';

const { choice, taken } = start;
const boxes = (p: ReturnType<typeof plan>) => [p.book, p.head, p.view, ...(p.days ?? []), ...p.times].filter((b): b is Box => !!b);

test('at every size, parts stay inside, never overlap, and can be pressed', () => {
  for (let w = smallest.w; w <= 1400; w += 17) for (let h = smallest.h; h <= 640; h += 13) {
    const p = plan(w, h, choice, taken), all = boxes(p), at = `${w} by ${h}`;
    all.forEach((a, i) => {
      assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.w <= w + 0.01 && a.y + a.h <= h + 0.01, `outside at ${at}`);
      all.slice(i + 1).forEach((b) => assert.ok(a.x + a.w <= b.x + 0.01 || b.x + b.w <= a.x + 0.01 || a.y + a.h <= b.y + 0.01 || b.y + b.h <= a.y + 0.01, `overlap at ${at}`));
    });
    [p.book, ...(p.days ?? []), ...p.times].forEach((b) => b && assert.ok(b.h >= 44 && b.w >= 44, `too small at ${at}`));
    if (p.times.some(Boolean)) assert.ok(p.times[choice.time], `lost the chosen time at ${at}`);
    assert.equal(p.times.filter((b, i) => b && !isTaken(taken, { day: choice.day, time: i })).length + p.hidden, 6);
  }
});
test('a time someone else took is caught, and the closest free one is found', () => {
  const gone = { ...taken, Tue: [...taken.Tue, 5] };
  assert.equal(isTaken(gone, choice), true);
  assert.equal(nearest(gone, choice), 4);
});
test('a full day has nothing to offer, and still has a layout', () => {
  const full = { Tue: times.map((_, i) => i) };
  assert.equal(nearest(full, choice), -1);
  assert.equal(plan(300, 320, choice, full).hidden, 0);
});
