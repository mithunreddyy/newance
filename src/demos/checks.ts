// Checks that run in two places: `npm test`, and in the visitor's browser under "See how it's built".
import * as payout from './workflow-automation/logic.ts';
import * as support from './support-agent/logic.ts';
import * as site from './business-website/logic.ts';
import * as film from './launch-video/logic.ts';

export type Check = [name: string, passes: () => boolean];

const kinds = (text: string) => payout.reconcile(payout.parsePayout(text)).nuances.map((n) => n.kind);
const goesTo = (question: string) => { const r = support.answerQuestion(question); return r.kind === 'handoff' ? r.reason : r.kind; };

export const checks: Record<string, Check[]> = {
  'workflow-automation': [
    ['A correct payment is matched', () => payout.reconcile([{ order: '1041', amount: 2352 }]).matched[0]?.id === '1041'],
    ['A short payment comes to you', () => kinds('1047,980').includes('amount')],
    ['A second payment for one order is caught', () => kinds('1045,5096\n1045,5096').includes('duplicate')],
    ['A line it can’t read is shown, never skipped', () => kinds('1045;five thousand').includes('unreadable')],
    ['An empty file reports every order as unpaid', () => kinds('').length === payout.orders.length],
  ],
  'support-agent': [
    ['Opening hours are answered from your policy', () => goesTo('Is the clinic open on Saturday?') === 'answer'],
    ['A medicine question goes to a person', () => goesTo('Can I give my daughter paracetamol for a fever?') === 'medical'],
    ['An emergency goes to a person', () => goesTo('My father has chest pain') === 'emergency'],
    ['With no policy to quote, it never invents an answer', () => support.answerQuestion('Is the clinic open on Saturday?', []).kind !== 'answer'],
    ['An empty question gets no answer', () => goesTo('   ') === 'empty'],
  ],
  'launch-video': [
    ['A nine-word line needs three and a half seconds', () => film.readingSeconds(9) === 3.5],
    ['A short line needs no decision', () => film.cutFilm({ headline: 'Keep your eyes on the lens' }).nuances.length === 0],
    ['A line too long for a phone comes to you', () => film.cutFilm({ headline: film.sampleHeadline }).nuances.some((n) => n.kind === 'crop')],
    ['Smaller type keeps every word', () => film.cutFilm({ headline: film.sampleHeadline, ratio: '9:16', decisions: { crop: 'smaller' } }).layout.croppedText === ''],
    ['An empty line is asked about, never left blank', () => film.cutFilm({ headline: ' ' }).nuances[0]?.kind === 'empty'],
  ],
  'business-website': [
    ['Black on white measures 21 to 1', () => Math.round(site.contrastRatio('#000000', '#ffffff') ?? 0) === 21],
    ['The standard colour is easy to read', () => (site.contrastRatio(site.DEFAULT_COLOUR, '#ffffff') ?? 0) >= site.MIN_CONTRAST],
    ['A pale yellow behind white text is caught', () => (site.contrastRatio('#ffe680', '#ffffff') ?? 21) < site.MIN_CONTRAST],
    ['A colour that isn’t a colour is refused', () => site.parseHex('blueish') === null],
    ['A long headline is cut to fit a phone', () => site.shortenHeadline('We find patient, careful people for growing teams in every city in the country').length <= site.MAX_HEADLINE],
  ],
};
