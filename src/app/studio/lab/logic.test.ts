import test from 'node:test';
import assert from 'node:assert/strict';
import { contrast, workload, routeOrders } from './logic.ts';
test('contrast has the same value in either direction', () => {
  assert.equal(contrast('#000000','#ffffff'),21);
  assert.equal(contrast('#aaaaaa','#aaaaaa'),1);
  assert.equal(contrast('#123456','#abcdef'),contrast('#abcdef','#123456'));
});
test('review time can exceed manual time', () => {
  assert.equal(workload(10,5,2,1).saved,32);
  assert.equal(workload(0,5,0,1).saved,0);
  assert.equal(workload(4,2,0,3).saved,-4);
});
test('each shop check survives an exception', () => {
  assert.equal(routeOrders(12,12,1080,true,'').filter(r=>r.problem).length,0);
  assert.equal(routeOrders(0,12,0,false,'Too wide').filter(r=>r.problem).length,4);
  assert.match(routeOrders(1,1,91,true,'').find(r => r.task === 'Payment')!.problem,/over/);
});

test('checks follow the order of the proofs and preserve later decisions', () => {
  const problems = routeOrders(11,12,1070,false,'Too wide').filter(row => row.problem);
  assert.deepEqual(problems.map(r => r.stage), ['Phone', 'Order', 'Reply', 'Receipt']);
  assert.equal(problems[1].problem, '1 lamp short');
  assert.equal(problems[3].problem, '$10 short');
  assert.equal(routeOrders(0,0,0,true,'').some(row => row.problem), false);
});
