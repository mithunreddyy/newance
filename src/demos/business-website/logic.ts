// Pure rules for checking a recruitment agency website before changes go live.
export type Job = { id: string; title: string; closes: string };

export type SiteInput = {
  name: string;
  headline: string;
  line: string;
  colour: string;
  jobs: Job[];
};

export type ChoiceEffect =
  | { type: 'set-colour'; colour: string }
  | { type: 'set-headline'; headline: string }
  | { type: 'set-name'; name: string }
  | { type: 'hide-job'; jobId: string }
  | { type: 'extend-job'; jobId: string; closes: string }
  | { type: 'restore-job-title'; jobId: string; title: string }
  | { type: 'keep' };

export type Choice = { label: string; effect: ChoiceEffect };

export type NuanceKind =
  | 'colour-invalid'
  | 'colour-contrast'
  | 'headline-empty'
  | 'headline-long'
  | 'name-empty'
  | 'job-empty'
  | 'job-date-invalid'
  | 'job-expired';

export type Nuance = {
  key: string;
  kind: NuanceKind;
  title: string;
  text: string;
  choices: Choice[];
};

export type AuditedJob = Job & {
  status: 'open' | 'expired' | 'invalid-date' | 'untitled';
};

export const TODAY = '2026-05-14';
export const MAX_HEADLINE = 58;
export const MIN_CONTRAST = 4.5;
export const PREVIEW_TEXT = '#ffffff';
export const DEFAULT_COLOUR = '#1e3a34';

export const colourPresets = [
  { hex: '#1e3a34', name: 'Pine' },
  { hex: '#c98a2b', name: 'Ochre' },
  { hex: '#243757', name: 'Navy' },
  { hex: '#8a6f9e', name: 'Plum' },
] as const;

export const sampleSite: SiteInput = {
  name: 'Northline Talent',
  headline: 'Finance and operations hires for growing teams',
  line: 'We place controllers, payroll leads and operations heads in Bengaluru and Mumbai.',
  colour: DEFAULT_COLOUR,
  jobs: [
    { id: 'j1', title: 'Financial Controller, Mumbai', closes: '2026-05-29' },
    { id: 'j2', title: 'Payroll Lead, Bengaluru', closes: '2026-05-08' },
    { id: 'j3', title: 'Head of Supply Operations, Pune', closes: '2026-06-04' },
    { id: 'j4', title: 'Senior FP&A Analyst, Bengaluru', closes: '2026-05-22' },
  ],
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const STOP_WORDS = new Set(['and', 'or', 'for', 'with', 'to', 'in', 'at', 'of', 'by', 'across', 'from', 'the', 'a', 'an', 'on', 'into']);

export function parseHex(input: string): { hex: string; r: number; g: number; b: number } | null {
  const clean = input.trim().replace(/^#/, '').toLowerCase();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-f]{6}$/.test(full)) return null;
  return {
    hex: `#${full}`,
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

export function luminance(hex: string): number | null {
  const parsed = parseHex(hex);
  if (!parsed) return null;
  const channel = (value: number) => {
    const s = value / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(parsed.r) + 0.7152 * channel(parsed.g) + 0.0722 * channel(parsed.b);
}

export function contrastRatio(firstHex: string, secondHex: string): number | null {
  const l1 = luminance(firstHex);
  const l2 = luminance(secondHex);
  if (l1 === null || l2 === null) return null;
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function formatRatio(ratio: number): string {
  return `${(Math.floor(ratio * 10) / 10).toFixed(1)}:1`;
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l };
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
  else if (max === gn) h = ((bn - rn) / d + 2) / 6;
  else h = ((rn - gn) / d + 4) / 6;
  return { h, s, l };
}

function hslToHex(h: number, s: number, l: number): string {
  const hueToRgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  let r = l;
  let g = l;
  let b = l;
  if (s !== 0) {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hueToRgb(p, q, h + 1 / 3);
    g = hueToRgb(p, q, h);
    b = hueToRgb(p, q, h - 1 / 3);
  }
  const toByte = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0');
  return `#${toByte(r)}${toByte(g)}${toByte(b)}`;
}

export function nearestPassingColour(
  colourHex: string,
  againstHex: string = PREVIEW_TEXT,
  minRatio: number = MIN_CONTRAST,
): { hex: string; direction: 'darker' | 'lighter'; ratio: number } | null {
  const parsed = parseHex(colourHex);
  const against = parseHex(againstHex);
  if (!parsed || !against) return null;

  const current = contrastRatio(parsed.hex, against.hex);
  if (current !== null && current >= minRatio) {
    return { hex: parsed.hex, direction: 'darker', ratio: current };
  }

  const { h, s, l } = rgbToHsl(parsed.r, parsed.g, parsed.b);
  let darker: { hex: string; delta: number; ratio: number } | null = null;
  let lighter: { hex: string; delta: number; ratio: number } | null = null;

  for (let step = 1; step <= 1000; step += 1) {
    const nextL = l * (1 - step / 1000);
    const hex = hslToHex(h, s, nextL);
    const ratio = contrastRatio(hex, against.hex);
    if (ratio !== null && ratio >= minRatio) {
      darker = { hex, delta: l - nextL, ratio };
      break;
    }
  }

  for (let step = 1; step <= 1000; step += 1) {
    const nextL = l + (1 - l) * (step / 1000);
    const hex = hslToHex(h, s, nextL);
    const ratio = contrastRatio(hex, against.hex);
    if (ratio !== null && ratio >= minRatio) {
      lighter = { hex, delta: nextL - l, ratio };
      break;
    }
  }

  if (darker && lighter) {
    return darker.delta <= lighter.delta
      ? { hex: darker.hex, direction: 'darker', ratio: darker.ratio }
      : { hex: lighter.hex, direction: 'lighter', ratio: lighter.ratio };
  }
  if (darker) return { hex: darker.hex, direction: 'darker', ratio: darker.ratio };
  if (lighter) return { hex: lighter.hex, direction: 'lighter', ratio: lighter.ratio };
  return null;
}

function daysInMonth(year: number, month: number): number {
  if (month === 2) return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 29 : 28;
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
}

export function parseDate(iso: string): { y: number; m: number; d: number; days: number } | null {
  const match = iso.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  if (m < 1 || m > 12 || d < 1 || d > daysInMonth(y, m)) return null;
  return { y, m, d, days: Math.floor(Date.UTC(y, m - 1, d) / 86_400_000) };
}

export function addDays(iso: string, offset: number): string {
  const parsed = parseDate(iso);
  if (!parsed) return iso;
  const next = new Date((parsed.days + offset) * 86_400_000);
  const y = String(next.getUTCFullYear()).padStart(4, '0');
  const m = String(next.getUTCMonth() + 1).padStart(2, '0');
  const d = String(next.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDate(iso: string): string {
  const parsed = parseDate(iso);
  if (!parsed) return iso.trim() || 'no date';
  return `${parsed.d} ${MONTHS[parsed.m - 1]} ${parsed.y}`;
}

export function shortenHeadline(headline: string, max: number = MAX_HEADLINE): string {
  const clean = headline.trim().replace(/\s+/g, ' ');
  if (clean.length <= max) return clean;
  const slice = clean.slice(0, max + 1);
  const boundary = slice.lastIndexOf(' ');
  let cut = (boundary >= 16 ? slice.slice(0, boundary) : clean.slice(0, max)).replace(/[,:;.\s]+$/, '');
  const words = cut.split(' ');
  while (words.length > 3 && STOP_WORDS.has(words[words.length - 1].toLowerCase().replace(/[,:;.]$/, ''))) {
    words.pop();
  }
  cut = words.join(' ').replace(/[,:;.\s]+$/, '');
  return cut || clean.slice(0, max).trim();
}

export function auditSite(
  site: SiteInput,
  today: string = TODAY,
  textColour: string = PREVIEW_TEXT,
): {
  passed: number;
  contrast: number | null;
  suggestedColour: { hex: string; direction: 'darker' | 'lighter'; ratio: number } | null;
  nuances: Nuance[];
  jobs: AuditedJob[];
} {
  const nuances: Nuance[] = [];
  let passed = 0;

  const parsedColour = parseHex(site.colour);
  const contrast = parsedColour ? contrastRatio(parsedColour.hex, textColour) : null;
  let suggestedColour: { hex: string; direction: 'darker' | 'lighter'; ratio: number } | null = null;

  if (!parsedColour || contrast === null) {
    const raw = site.colour.trim();
    nuances.push({
      key: 'colour',
      kind: 'colour-invalid',
      title: 'Main colour',
      text: raw ? `“${raw}” isn’t a valid hex colour.` : 'The main colour is missing.',
      choices: [{ label: `Use ${DEFAULT_COLOUR}`, effect: { type: 'set-colour', colour: DEFAULT_COLOUR } }],
    });
  } else if (contrast < MIN_CONTRAST) {
    suggestedColour = nearestPassingColour(parsedColour.hex, textColour, MIN_CONTRAST);
    const fix = suggestedColour ?? { hex: DEFAULT_COLOUR, direction: 'darker' as const, ratio: 12.2 };
    nuances.push({
      key: 'colour',
      kind: 'colour-contrast',
      title: `Main colour, ${parsedColour.hex}`,
      text: `Text on ${parsedColour.hex} has a ${formatRatio(contrast)} contrast ratio, which makes the header and buttons hard to read. Aim for at least 4.5:1.`,
      choices: [
        {
          label: `Use ${fix.direction} ${fix.hex} (${formatRatio(fix.ratio)})`,
          effect: { type: 'set-colour', colour: fix.hex },
        },
        {
          label: `Keep ${parsedColour.hex}`,
          effect: { type: 'keep' },
        },
      ],
    });
  } else {
    passed += 1;
  }

  const trimmedHeadline = site.headline.trim().replace(/\s+/g, ' ');
  if (!trimmedHeadline) {
    nuances.push({
      key: 'headline',
      kind: 'headline-empty',
      title: 'Missing headline',
      text: 'The page has no headline, so visitors cannot tell who you hire for.',
      choices: [
        { label: 'Restore sample headline', effect: { type: 'set-headline', headline: sampleSite.headline } },
      ],
    });
  } else if (trimmedHeadline.length > MAX_HEADLINE) {
    const shorter = shortenHeadline(trimmedHeadline, MAX_HEADLINE);
    nuances.push({
      key: 'headline',
      kind: 'headline-long',
      title: `Phone headline, ${trimmedHeadline.length} characters`,
      text: `At ${trimmedHeadline.length} characters, the headline wraps across too many lines on a phone and pushes open roles down. Keep it within ${MAX_HEADLINE} characters.`,
      choices: [
        {
          label: `Trim to ${shorter.length} characters`,
          effect: { type: 'set-headline', headline: shorter },
        },
        {
          label: 'Keep full headline',
          effect: { type: 'keep' },
        },
      ],
    });
  } else {
    passed += 1;
  }

  if (!site.name.trim()) {
    nuances.push({
      key: 'name',
      kind: 'name-empty',
      title: 'Missing agency name',
      text: 'The top of the page has no agency name.',
      choices: [{ label: `Restore ${sampleSite.name}`, effect: { type: 'set-name', name: sampleSite.name } }],
    });
  } else {
    passed += 1;
  }

  const todayParsed = parseDate(today);
  const extendedIso = addDays(today, 14);
  const extendedLabel = formatDate(extendedIso);
  const jobs: AuditedJob[] = [];

  for (let i = 0; i < site.jobs.length; i += 1) {
    const job = site.jobs[i];
    const cleanTitle = job.title.trim();
    const jobDate = parseDate(job.closes);
    const fallbackTitle = sampleSite.jobs[i]?.title ?? 'Open role';

    if (!cleanTitle) {
      jobs.push({ ...job, status: 'untitled' });
      nuances.push({
        key: `job:${job.id}`,
        kind: 'job-empty',
        title: `Role ${i + 1}`,
        text: 'This open role has no title.',
        choices: [
          { label: 'Hide from the site', effect: { type: 'hide-job', jobId: job.id } },
          { label: `Restore “${fallbackTitle}”`, effect: { type: 'restore-job-title', jobId: job.id, title: fallbackTitle } },
        ],
      });
    } else if (!jobDate || !todayParsed) {
      jobs.push({ ...job, status: 'invalid-date' });
      nuances.push({
        key: `job:${job.id}`,
        kind: 'job-date-invalid',
        title: cleanTitle,
        text: job.closes.trim()
          ? `“${job.closes.trim()}” isn’t a valid closing date.`
          : 'This role has no closing date.',
        choices: [
          { label: `Extend to ${extendedLabel}`, effect: { type: 'extend-job', jobId: job.id, closes: extendedIso } },
          { label: 'Hide from the site', effect: { type: 'hide-job', jobId: job.id } },
        ],
      });
    } else if (jobDate.days < todayParsed.days) {
      const daysAgo = todayParsed.days - jobDate.days;
      jobs.push({ ...job, status: 'expired' });
      nuances.push({
        key: `job:${job.id}`,
        kind: 'job-expired',
        title: cleanTitle,
        text: `Closed on ${formatDate(job.closes)}, ${daysAgo === 1 ? '1 day' : `${daysAgo} days`} before ${formatDate(today)}. Candidates can still see it on the page.`,
        choices: [
          { label: 'Hide from the site', effect: { type: 'hide-job', jobId: job.id } },
          { label: `Extend to ${extendedLabel}`, effect: { type: 'extend-job', jobId: job.id, closes: extendedIso } },
        ],
      });
    } else {
      jobs.push({ ...job, status: 'open' });
      passed += 1;
    }
  }

  return { passed, contrast, suggestedColour, nuances, jobs };
}

export function resolvePreview(
  site: SiteInput,
  decisions: Record<string, Choice>,
): { name: string; headline: string; line: string; colour: string; jobs: Job[] } {
  let name = site.name.trim();
  let headline = site.headline.trim().replace(/\s+/g, ' ');
  let colour = parseHex(site.colour)?.hex ?? DEFAULT_COLOUR;
  const hidden = new Set<string>();
  const extended = new Map<string, string>();
  const retitled = new Map<string, string>();

  for (const choice of Object.values(decisions)) {
    const { effect } = choice;
    if (effect.type === 'set-colour') colour = parseHex(effect.colour)?.hex ?? colour;
    else if (effect.type === 'set-headline') headline = effect.headline;
    else if (effect.type === 'set-name') name = effect.name;
    else if (effect.type === 'hide-job') hidden.add(effect.jobId);
    else if (effect.type === 'extend-job') extended.set(effect.jobId, effect.closes);
    else if (effect.type === 'restore-job-title') retitled.set(effect.jobId, effect.title);
  }

  const jobs = site.jobs
    .filter((job) => !hidden.has(job.id))
    .map((job) => ({
      ...job,
      title: retitled.get(job.id) ?? job.title.trim(),
      closes: extended.get(job.id) ?? job.closes,
    }));

  return {
    name,
    headline,
    line: site.line.trim(),
    colour,
    jobs,
  };
}
