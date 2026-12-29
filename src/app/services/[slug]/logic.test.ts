import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allocate, impose, sortFruit } from './logic.ts';

test('routing preserves the last delivery on uneven rounds', () => {
  assert.deepEqual(allocate(12,3),[4,4,4]);
  assert.deepEqual(allocate(11,3),[4,4,3]);
  assert.deepEqual(allocate(0,2),[0,0]);
});

test('the packing line holds missing weights for review', () => {
  assert.deepEqual(sortFruit([149,150,180],150),['Juice','Box','Box']);
  assert.deepEqual(sortFruit([null,0],140),['Check','Juice']);
  assert.deepEqual(sortFruit([],140),[]);
});

test('the press rotates pieces when more will fit and counts unused positions',()=>{
  assert.deepEqual(impose(20,14,10),{columns:3,rows:3,w:14,h:20,capacity:9,sheets:2,spare:8});
  assert.equal(impose(14,20,9)?.spare,0);
  assert.equal(impose(99,99,4),null);
  assert.equal(impose(0,1,2),null);
  assert.equal(impose(10,10,0),null);
});

import { batch, lookup, seating, pitch } from './logic.ts';

test('a mixed question keeps sourced facts and missing evidence separate',()=>{
  assert.deepEqual(lookup('What paper and how many copies?').map(f=>f.source),['Studio ledger','Edition register']);
  assert.deepEqual(lookup('Who made it and what ink?').map(f=>f.source),['Studio ledger','']);
  assert.equal(lookup('How much is it worth?')[0].source,'');
  assert.deepEqual(lookup('  '),[]);
});

test('blank and invalid readings keep their position until corrected',()=>{
  assert.deepEqual(batch('160, ,no,0,145,150',150).map(f=>f.bin),['Box','Check','Check','Check','Juice','Box']);
  assert.equal(batch('160,155',150)[1].weight,155);
  assert.deepEqual(batch('',150),[]);
});

test('the smallest available table fits the whole party',()=>{
  assert.equal(seating(3,0),4);
  assert.equal(seating(5,1),null);
  assert.equal(seating(0,0),null);
});

test('the closing slide follows the proposed installation',()=>{
  assert.equal(pitch(3,40)[2],'120 kW in total.');
  assert.equal(pitch(1,10)[1],'1 turbine at 10 kW.');
  assert.equal(pitch(0,10)[2],'0 kW in total.');
});
