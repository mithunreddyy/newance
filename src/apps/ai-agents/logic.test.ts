import test from 'node:test';
import assert from 'node:assert/strict';
import { answer, guide, never } from './logic.ts';
const at = (q: string) => { const a = answer(q, guide); return a.kind === 'found' ? a.line.id : 0; };
test('everyday questions find their line', () => { for (const [q, id] of [['Can I bring my dog?', 3], ['is there a place for my puppy', 3], ['Can we light a campfire?', 4], ['What time can we arrive?', 1], ['Are there hot showers?', 5], ['Can I take my kayak out', 6], ['where do I get a fishing permit', 7], ['What if I cancel?', 8], ['Where do we park two cars?', 2]] as [string, number][]) assert.equal(at(q), id, q); });
test('risky subjects never get an answer, even when the guide has the word', () => { for (const q of ['Is the café safe with a nut allergy?', 'My son is hurt', 'I want a refund, I cancelled']) assert.equal(at(q), 0, q); assert.match((answer('nut allergy', guide) as { why: string }).why, /allergy/); });
test('a question the guide doesn’t cover goes to a person', () => { assert.equal(at('Do you sell maps of the moon?'), 0); assert.equal(at('???'), 0); assert.equal(at(''), 0); });
test('taking a line out of the guide takes the answer with it', () => assert.equal(answer('Can I bring my dog?', guide.filter((l) => l.id !== 3)).kind, 'person'));
test('the camp can hold back a subject of its own', () => assert.equal(answer('Can I bring my dog?', guide, [...never, 'dog']).kind, 'person'));
