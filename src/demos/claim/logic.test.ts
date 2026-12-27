import test from 'node:test';
import assert from 'node:assert/strict';
import { drop, headline, holds, least, most, rescue, start } from './logic.ts';

test('the first headline is true', () => {
  assert.equal(headline(drop(start)).text, 'Returns fell by a third');
});
test('every headline it writes is true, for every pair of months on the chart', () => {
  for (let a = least; a <= most; a++) for (let z = least; z <= most; z++) { const d = drop([a, z]), c = headline(d); assert.ok(holds(c, d), `${a} to ${z}: ${c.text}`); }
});
test('a headline that stops being true is caught, and the number that saves it is found', () => {
  const claim = headline(drop(start)), moved = [18, 17, 15, 16];
  assert.equal(holds(claim, drop(moved)), false);
  assert.equal(rescue(claim, moved), 12);
});
test('a number is only offered if it makes the headline true', () => {
  for (let was = least; was <= most; was++) for (let a = least; a <= most; a++) {
    const c = headline(drop([18, was])), to = rescue(c, [a, 1]);
    if (to !== undefined) assert.ok(holds(c, drop([a, to])));
  }
  assert.equal(rescue(headline(-2), start), undefined);
});
test('no change and no numbers both say so', () => {
  assert.equal(headline(drop([9, 9])).text, 'Returns stayed the same');
  assert.equal(headline(drop([])).text, 'Returns stayed the same');
});
