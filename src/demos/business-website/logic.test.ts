import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_HEADLINE,
  MIN_CONTRAST,
  TODAY,
  auditSite,
  contrastRatio,
  nearestPassingColour,
  resolvePreview,
  sampleSite,
} from './logic.ts';

test('normal case passes when colour, headline and job dates meet every rule', () => {
  const clean = {
    ...sampleSite,
    jobs: sampleSite.jobs.filter((j) => j.closes >= TODAY),
  };
  const result = auditSite(clean);
  assert.equal(result.nuances.length, 0);
  assert.equal(result.passed, 6);
  assert.equal(result.jobs.length, 3);
});

test('odd cases catch low contrast, expired jobs and long phone headlines', () => {
  const odd = auditSite({
    ...sampleSite,
    colour: '#c98a2b',
    headline: 'Finance, payroll and operations hires for growing mid-market companies across India',
  });

  assert.deepEqual(
    odd.nuances.map((n) => n.kind),
    ['colour-contrast', 'headline-long', 'job-expired'],
  );
  assert.match(odd.nuances[0].text, /2\.9:1/);
  assert.equal(odd.suggestedColour?.direction, 'darker');
  assert.ok((contrastRatio(odd.suggestedColour!.hex, '#ffffff') ?? 0) >= MIN_CONTRAST);

  const lighter = nearestPassingColour('#3b4d54', '#141414', MIN_CONTRAST);
  assert.equal(lighter?.direction, 'lighter');
  assert.ok((contrastRatio(lighter!.hex, '#141414') ?? 0) >= MIN_CONTRAST);

  const expiredNuance = odd.nuances[2];
  const hiddenPreview = resolvePreview(sampleSite, { [expiredNuance.key]: expiredNuance.choices[0] });
  assert.equal(hiddenPreview.jobs.length, 3);

  const extendedPreview = resolvePreview(sampleSite, { [expiredNuance.key]: expiredNuance.choices[1] });
  assert.equal(extendedPreview.jobs.find((j) => j.id === 'j2')?.closes, '2026-05-28');
  const headlineEffect = odd.nuances[1].choices[0].effect;
  assert.ok(headlineEffect.type === 'set-headline' && headlineEffect.headline.length <= MAX_HEADLINE);
});

test('empty and malformed inputs are surfaced and never dropped', () => {
  const empty = auditSite({
    name: '',
    headline: '   ',
    line: '',
    colour: '',
    jobs: [
      { id: 'a', title: '', closes: '' },
      { id: 'b', title: 'Controller', closes: 'not-a-date' },
    ],
  });

  assert.equal(empty.passed, 0);
  assert.equal(empty.jobs.length, 2);
  assert.deepEqual(
    empty.nuances.map((n) => n.kind),
    ['colour-invalid', 'headline-empty', 'name-empty', 'job-empty', 'job-date-invalid'],
  );
});
