import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blades, mix, palette, original, stylesheet } from './identity.ts';

test('the pattern does not double-print the closing blade', () => {
  const turns = blades({...original,count:4,tilt:-70,opening:0});
  assert.equal(turns.length,4);
  assert.equal(turns[3],'rotate(270) translate(0 0) rotate(-70)');
  assert.deepEqual(blades({...original,count:0}),[]);
});

test('derived inks preserve leading zeros and equal endpoints', () => {
  assert.equal(mix('#000000','#010203',.5),'#010102');
  assert.equal(palette({...original,paper:original.ink}).shade,original.ink);
});

test('the exported animation uses the selected handles and honors reduced motion', () => {
  const css = stylesheet({...original,duration:100,start:0,end:100});
  assert.match(css,/100ms cubic-bezier\(0, 0, 1, 1\)/);
  assert.match(css,/prefers-reduced-motion: no-preference/);
  assert.ok(css.includes('--spot: '+original.spot));
});
