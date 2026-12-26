import test from 'node:test';
import assert from 'node:assert/strict';
import { answerInbox, answerQuestion, sampleInbox, samplePolicies } from './logic.ts';

test('routine questions return the verbatim policy passage, title and matched words with plural handling', () => {
  const { answered, handoffs } = answerInbox(sampleInbox, samplePolicies);
  assert.deepEqual(answered.map((a) => a.id), ['m1', 'm3', 'm5', 'm7']);
  assert.deepEqual(answered.map((a) => a.policyId), ['reports', 'insurance', 'parking', 'children']);
  assert.equal(answered[0]?.answer, samplePolicies.find((p) => p.id === 'reports')?.body);
  assert.ok((answered[0]?.matchedWords.length ?? 0) >= 2);
  assert.deepEqual(handoffs.map((h) => [h.id, h.reason]), [
    ['m2', 'medical'],
    ['m4', 'human'],
    ['m6', 'unmatched'],
  ]);

  const singular = answerQuestion('Are you open on public holiday?', samplePolicies);
  assert.equal(singular.kind, 'answer');
  if (singular.kind === 'answer') {
    assert.equal(singular.policyId, 'hours');
    assert.ok(singular.matchedWords.includes('holiday'));
  }
});

test('changing a policy updates the answer immediately', () => {
  const updated = samplePolicies.map((p) =>
    p.id === 'fees' ? { ...p, body: 'Consultations are $95. Cards are welcome.' } : p,
  );
  const res = answerQuestion('How much is a consultation, and do you take cards?', updated);
  assert.equal(res.kind, 'answer');
  if (res.kind === 'answer') {
    assert.equal(res.answer, 'Consultations are $95. Cards are welcome.');
  }
});

test('emergencies, symptoms, medicines and human requests always go to a person even when a policy matches', () => {
  const emergency = answerQuestion('I have chest pain before my 4 pm appointment', samplePolicies);
  assert.equal(emergency.kind, 'handoff');
  if (emergency.kind === 'handoff') {
    assert.equal(emergency.reason, 'emergency');
    assert.match(emergency.emergencyNotice ?? '', /local emergency services/i);
  }

  const medicine = answerQuestion('Can I take ibuprofen before giving a blood sample for lab reports?', samplePolicies);
  assert.equal(medicine.kind, 'handoff');
  if (medicine.kind === 'handoff') assert.equal(medicine.reason, 'medical');

  const human = answerQuestion('Let me speak to a person about parking bays', samplePolicies);
  assert.equal(human.kind, 'handoff');
  if (human.kind === 'handoff') assert.equal(human.reason, 'human');
});

test('empty questions and empty policies never drop items or invent answers', () => {
  assert.deepEqual(answerQuestion('   ', samplePolicies), { kind: 'empty' });

  const noPolicies = answerInbox(sampleInbox, []);
  assert.equal(noPolicies.answered.length, 0);
  assert.equal(noPolicies.handoffs.length, sampleInbox.length);

  const blankMessage = answerInbox([{ id: 'b1', from: 'Patient', question: '' }], samplePolicies);
  assert.equal(blankMessage.handoffs.length, 1);
});
