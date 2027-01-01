export type Line = { id: number; page: string; text: string };
export type Answer = { kind: 'found'; line: Line; sure: number } | { kind: 'person'; why: string };
export const guide: Line[] = [
  { id: 1, page: 'Arriving', text: 'Arrive from 2 pm and leave by 11 am. The gate locks at 10 pm.' },
  { id: 2, page: 'Arriving', text: 'One car fits on each pitch. Extra cars park by the gate for $5 a night.' },
  { id: 3, page: 'Staying', text: 'Dogs are welcome on a lead, and two at most.' },
  { id: 4, page: 'Staying', text: 'Fires go in the fire pits. Wood is $6 a bag from the hut.' },
  { id: 5, page: 'Staying', text: 'Hot showers are behind the barn and run from 6 am to 10 pm.' },
  { id: 6, page: 'The lake', text: 'Swim between the two white posts. Boats and boards stay off the lake.' },
  { id: 7, page: 'The lake', text: 'Fishing needs a day permit. The hut sells them for $8.' },
  { id: 8, page: 'Leaving', text: 'Cancel a week before and you get everything back. After that, half.' },
];
/** Subjects that always go to a person, whatever the guide says. The camp can add to these. */
export const never = ['allergy', 'medicine', 'hurt', 'refund', 'complaint'];
const same: [RegExp, string][] = [[/^(dog|puppy|pup|pet|cat|hound)s?$/, 'dog'], [/^(fire|campfire|bonfire|bbq|barbecue|grill|burn|wood)s?$/, 'fire'], [/^(shower|wash|bathroom|toilet)(s|es|ing)?$/, 'shower'], [/^(swim|swimming|swam|paddle|dip)$/, 'swim'], [/^(boat|kayak|canoe|board|paddleboard|sup)s?$/, 'boat'], [/^(arrive|arrival|arriving|checkin|come|early|late|gate|lock|locks|leave|checkout|depart)$/, 'arrive'], [/^(car|cars|park|parks|parking|van|vehicle|vehicles)$/, 'car'], [/^(fish|fishing|permit|permits|trout|rod)$/, 'fish'], [/^(cancel|cancels|cancelled|canceled|cancelling|cancellation)$/, 'cancel'], [/^(allergy|allergies|allergic|nut|nuts|gluten|coeliac|celiac|peanut|peanuts)$/, 'allergy'], [/^(medicine|medication|insulin|pills|doctor)$/, 'medicine'], [/^(hurt|injured|injury|bleeding|accident|bitten|ill|sick|emergency)$/, 'hurt'], [/^(refund|refunds|refunded|moneyback)$/, 'refund'], [/^(complaint|complain|noisy|noise|awful|angry)$/, 'complaint']];
const dull = new Set('a an the is are am i we you it my our your to of in on at for from by and or can could do does may will would what when where how much many there have has get if be with that this any s t m re after before until time night day bring take need want please hi hello sell sells buy'.split(' '));
export const words = (t: string) => [...new Set((t.toLowerCase().replace(/[’']/g, ' ').match(/[\p{L}\d]+/gu) ?? []).filter((w) => !dull.has(w)).map((w) => same.find(([r]) => r.test(w))?.[1] ?? (w.length > 3 ? w.replace(/(ing|es|s)$/, '') : w)))];
/** Matches the words of a question to the guide. No AI model runs. Nothing close enough, or a subject on the list, goes to a person. */
export function answer(q: string, lines: Line[], keep: string[] = never): Answer {
  const asked = words(q); if (!asked.length) return { kind: 'person', why: 'There’s no question in that I can read.' };
  const risk = keep.find((k) => asked.includes(words(k)[0])); if (risk) return { kind: 'person', why: `Anything about ${risk === 'hurt' ? 'somebody hurt' : risk} goes straight to a person.` };
  const rare = new Map<string, number>(); for (const l of lines) for (const w of words(l.text)) rare.set(w, (rare.get(w) ?? 0) + 1);
  let best: Line | null = null, top = 0;
  for (const l of lines) { const has = words(l.text); const s = asked.reduce((t, w) => t + (has.includes(w) ? 1 / rare.get(w)! : 0), 0) / asked.length; if (s > top) { top = s; best = l; } }
  return best && top >= 0.2 ? { kind: 'found', line: best, sure: top } : { kind: 'person', why: 'That isn’t in the guide.' };
}
