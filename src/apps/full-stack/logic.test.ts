import test from 'node:test';
import assert from 'node:assert/strict';
import { db, serve, short, type Ask } from './logic.ts';
const order = (items: Record<string, number>, table = 2): Ask => ({ as: 'guest', method: 'POST', path: '/orders', body: { items, table } });
test('an order takes from the cupboard and is priced by the server', () => { const [d, r] = serve(db, { ...order({ double: 1, egg: 1 }), body: { items: { double: 1, egg: 1 }, table: 2, total: 1 } }); assert.equal(r.status, 201); assert.equal(d.orders.at(-1)!.total, 16); assert.equal(d.stock.eggs, 1); });
test('two guests can’t have the same egg', () => { const [d] = serve(db, order({ miso: 3 })); const [same, r] = serve(d, order({ double: 1 })); assert.equal(r.status, 409); assert.equal(same, d); assert.deepEqual(short(d, { double: 1 }), ['eggs']); });
test('a guest can’t run the kitchen', () => { assert.equal(serve(db, { as: 'guest', method: 'PATCH', path: '/orders/71' })[1].status, 403); assert.equal(serve(db, { as: 'guest', method: 'PATCH', path: '/stock' })[1].status, 403); });
test('empty, odd and unknown requests are refused and change nothing', () => { for (const [a, s] of [[order({}), 400], [order({ miso: -2 }), 400], [order({ miso: 1.5 }), 400], [order({ pizza: 1 }), 400], [order({ miso: 1 }, 44), 400], [{ as: 'cook', method: 'PATCH', path: '/orders/9' }, 404], [{ as: 'cook', method: 'GET', path: '/x' }, 404]] as [Ask, number][]) { const [d, r] = serve(db, a); assert.equal(r.status, s); assert.equal(d, db); } });
test('the kitchen moves an order on', () => { let [d] = serve(db, order({ plain: 1 })); for (const s of ['cooking', 'ready']) { [d] = serve(d, { as: 'cook', method: 'PATCH', path: '/orders/72' }); assert.equal(d.orders.at(-1)!.state, s); } });
