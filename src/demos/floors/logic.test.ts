import test from 'node:test';
import assert from 'node:assert/strict';
import { apply, order, settle, start, type House } from './logic.ts';

const run = (h: House) => { const { steps, end } = order(h); return { h: steps.reduce(apply, { ...h, marks: [], twice: false }), end }; };
const lamps = ({ stock, held, sold }: House) => [stock, held, sold];

test('a card that works sells the lamps on every floor', () => {
  const { h, end } = run({ ...start, card: true });
  assert.equal(end, 'paid');
  assert.deepEqual(lamps(h), [4, 0, 2]);
  assert.equal(h.told, 'Paid. 2 lamps are yours.');
});
test('a card refused twice stops for a person, with the lamps kept aside', () => {
  const { h, end } = run(start);
  assert.equal(end, 'ask');
  assert.deepEqual([lamps(h), h.twice], [[4, 2, 0], true]);
  assert.deepEqual(lamps(settle(h, false)), lamps(start));
});
test('kept lamps are the ones that get sold when another card works', () => {
  const kept = settle(run(start).h, true);
  assert.deepEqual(lamps(run({ ...kept, card: true }).h), [4, 0, 2]);
  assert.deepEqual(lamps(run(kept).h), [4, 2, 0]);
});
test('too few lamps, or none, stops before anything is kept or charged', () => {
  for (const stock of [0, 1]) { const { h, end } = run({ ...start, stock }); assert.equal(end, 'short'); assert.deepEqual(lamps(h), [stock, 0, 0]); assert.match(h.told, stock ? /Only 1 left/ : /Sold out/); }
  assert.equal(run({ ...start, n: 0 }).end, 'short');
});
test('no lamp is made or lost at any step, whatever you start from', () => {
  for (let stock = 0; stock < 10; stock++) for (let held = 0; held < 7; held++) for (let n = 1; n < 7; n++) for (const card of [true, false]) {
    let h: House = { ...start, stock, held, n, card };
    for (const s of order(h).steps) { h = apply(h, s); assert.ok(lamps(h).every((v) => v >= 0)); assert.equal(h.stock + h.held + h.sold, stock + held); }
  }
});
