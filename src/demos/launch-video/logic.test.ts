import test from 'node:test';
import assert from 'node:assert/strict';
import { cutFilm, sampleHeadline } from './logic.ts';

test('a concise headline cuts cleanly into four scenes across all ratios', () => {
  const plan = cutFilm({ headline: 'Keep your eyes on the lens', colour: 'cobalt', ratio: '16:9' });
  assert.equal(plan.scenes.length, 4);
  assert.equal(plan.totalDuration, 12);
  assert.equal(plan.reading.words, 6);
  assert.equal(plan.reading.neededSeconds, 2.5);
  assert.equal(plan.reading.fitsTime, true);
  assert.equal(plan.fits['16:9'].fits, true);
  assert.equal(plan.fits['1:1'].fits, true);
  assert.equal(plan.fits['9:16'].fits, true);
  assert.equal(plan.nuances.length, 0);
});

test('the sample surfaces reading-time and 9:16 crop odd cases and resolves both', () => {
  const plan = cutFilm({ headline: sampleHeadline, ratio: '9:16' });
  assert.deepEqual(plan.nuances.map((n) => n.kind), ['pace', 'crop']);
  assert.equal(plan.reading.neededSeconds, 3.5);
  assert.equal(plan.fits['16:9'].fits, true);
  assert.equal(plan.fits['9:16'].fits, false);
  assert.equal(plan.fits['9:16'].croppedText, 'looking down at notes');
  assert.equal(plan.layout.isCropped, true);
  assert.match(plan.nuances[0].choices[0].label, /3\.5s/);
  assert.match(plan.nuances[0].choices[1].label, /3\.0s/);

  const lengthened = cutFilm({
    headline: sampleHeadline,
    ratio: '9:16',
    decisions: { pace: 'lengthen', crop: 'smaller' },
  });
  assert.equal(lengthened.scenes[0].duration, 3.5);
  assert.equal(lengthened.totalDuration, 12.5);
  assert.equal(lengthened.layout.isCropped, false);
  assert.equal(lengthened.layout.lines.join(' '), sampleHeadline);
});

test('frame(t) is pure across scene cuts, breath pause and reduced motion', () => {
  const plan = cutFilm({ headline: 'Keep your eyes on the lens' });
  const early = plan.frame(1.2);
  assert.equal(plan.frame(3.0).sceneIndex, 1);
  assert.equal(plan.frame(6.5).sceneIndex, 2);
  assert.equal(plan.frame(9.5).sceneIndex, 3);
  assert.equal(plan.frame(12.0).sceneIndex, 3);
  assert.deepEqual(plan.frame(1.2), early);
  assert.equal(plan.frame(7.7).pace.phase, 'paused');
  assert.equal(plan.frame(7.7).pace.scrollY, plan.frame(8.3).pace.scrollY);

  const still = cutFilm({ headline: 'Keep your eyes on the lens', reducedMotion: true });
  assert.equal(still.frame(0.1).hook.rigSlide, 0);
  assert.equal(still.frame(4.2).sceneIndex, 1);
});

test('empty input keeps all four scenes and asks what to put on Scene 1', () => {
  const empty = cutFilm({ headline: '   ' });
  assert.equal(empty.scenes.length, 4);
  assert.equal(empty.totalDuration, 12);
  assert.equal(empty.isEmptyHeadline, true);
  assert.deepEqual(empty.nuances.map((n) => n.kind), ['empty']);
});
