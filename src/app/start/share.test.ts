import assert from 'node:assert/strict';
import test from 'node:test';
import { fold, unfold } from './share.ts';

test('a brief comes back as it went in, in any language', () => {
  const brief = { service: 'website', answers: { brief: 'दुकान की वेबसाइट\n“Two” pages?', who: 'Ours ☕' } }, text = fold(brief);
  assert.match(text, /^[\w-]+$/); assert.deepEqual(unfold(text), brief);
});
test('a broken or empty link opens nothing', () => { for (const t of ['', 'nonsense', '%%%', btoa('[1,2]'), btoa('["website",{}]'), btoa('{"a":1}')]) assert.equal(unfold(t), null, t); });
