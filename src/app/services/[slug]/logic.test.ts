import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reconcile, planRun, deliveries, letters, sortMail } from './logic.ts';

test('each supported letter cites its own guide',()=>{
  assert.deepEqual(sortMail(letters.slice(0,2)).map(item=>item.match?.source),
    ['Paper guide, p. 2','Collection guide, p. 4']);
});
test('keep the rush request for human review without drafting a promise',()=>{
  const result=sortMail(letters);
  assert.equal(result.length,3);
  assert.equal(result[2].match,undefined);
  assert.equal(result[2].question,letters[2].question);
});
test('empty inbox',()=>assert.deepEqual(sortMail([]),[]));

test('dispatch starts at the depot and orders stops by walking distance',()=>{
  const run = planRun(['Museum','Bookshop']);
  assert.deepEqual(run.order.map(stop=>stop.name),['Bookshop','Museum']);
  assert.equal(run.blocks,8);
});
test('tied routes keep every delivery exactly once',()=>{
  const names = deliveries.map(stop=>stop.name);
  const run = planRun([...names,'Museum']);
  assert.equal(run.blocks,16);
  assert.deepEqual(run.order.map(stop=>stop.name),names);
});
test('empty run stays at the depot',()=>assert.deepEqual(planRun([]),{order:[],blocks:0}));

test('a payment covers the invoice',()=>assert.equal(reconcile([90])[0].status,'Matched'));
test('keep short and excess payments for review',()=>{
  const orders = reconcile([90,90,78,96]);
  assert.equal(orders[2].id,1047);
  assert.deepEqual(orders.map(o=>o.status),['Matched','Matched','$12 short','$6 over']);
});
test('no payments',()=>assert.deepEqual(reconcile([]),[]));

test('a missing or disputed source leaves every letter for review',()=>{
  for (const mode of ['missing','conflict'] as const) {
    const result=sortMail(letters,mode);
    assert.equal(result.length,letters.length);
    assert.ok(result.every(letter=>!letter.match));
  }
});
test('the south bridge remains open during a closure',()=>{
  assert.equal(planRun(['Flower market'],true).blocks,10);
  assert.equal(planRun(['Bookshop'],true).blocks,4);
  assert.deepEqual(planRun([],true),{order:[],blocks:0});
});
