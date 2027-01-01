import test from 'node:test';
import assert from 'node:assert/strict';
import { at, caption, early, end, film, least, shift, timings, leave, notes, settle } from './logic.ts';
test('a clip starts at nothing and ends finished', () => { for (const c of film) { assert.equal(at(c, c.from), 0); assert.equal(at(c, c.from + c.long), 1); assert.equal(at(c, 999), 1); } });
test('a clip can’t leave the film or vanish', () => {
  assert.equal(shift(film[0], 500, 'all').from, end - film[0].long); assert.equal(shift(film[0], -500, 'all').from, 0);
  assert.equal(shift(film[0], 500, 'start').long, least); assert.equal(shift(film[0], -500, 'stop').long, least);
  const s = shift(film[2], -10, 'start'); assert.equal(s.from + s.long, film[2].from + film[2].long);
});
test('it notices when an effect comes before its cause', () => { assert.equal(early(film), null); assert.equal(early(film.map((c) => (c.id === 'rad' ? { ...c, from: 5 } : c)))![0], 'rad'); });
test('captions follow the clips', () => { assert.match(caption(film, 0), /Outside/); assert.match(caption(film, 100), /warm/); });
test('timings are saved for every clip', () => assert.equal(timings(film).match(/animation:/g)!.length, film.length));
test('notes keep their moment and their order, and an empty one is not kept', () => {
  const all = leave(notes, 30.4, ' Hold on this '); assert.deepEqual(all.map((n) => n.t), [22, 30, 46]); assert.equal(all[1].says, 'Hold on this');
  assert.equal(leave(notes, 10, '  '), notes); assert.equal(leave([], 500, 'x')[0].t, 100); assert.equal(settle(settle(notes, 2), 2)[1].done, false);
});
