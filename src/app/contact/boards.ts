// Nine boards hang at different depths and share one sentence. From the front their edges meet.
/** Left, top, width and height in hundredths of the picture. `z` is how near the board hangs. */
export const boards = [
  [0, 0, 38, 30, -63], [39, 0, 61, 24, 84], [0, 31, 24, 38, 112], [25, 31, 13, 38, -105], [39, 25, 35, 44, 28], [75, 25, 25, 30, 154], [75, 56, 25, 44, -42], [0, 70, 45, 30, 63], [46, 70, 28, 30, -91],
] as const;
/** How far away the eye is, in the same units as `z`. */
export const eye = 1100;
/** A nearer board is drawn smaller by just enough, so from the front it fills its own place. */
export const scale = (z: number) => (eye - z) / eye;

/** How far round you are standing, in degrees. Each answer brings you nearer the front. */
export const round = (answers: readonly string[]) => [-32, -24, -12, 0][answers.filter((a) => a.trim()).length];

/** As much of a long answer as fits on the boards, cut between words. All of it still goes in the brief. */
export function excerpt(text: string, most = 72) {
  const t = text.trim().replace(/\s+/g, ' '), letters = [...t];
  if (letters.length <= most) return t;
  const head = letters.slice(0, most).join(''), gap = head.lastIndexOf(' ');
  return (gap > most / 2 ? head.slice(0, gap) : head) + '…';
}

/** Each answer under its question. Questions left empty are left out. */
export const note = (questions: readonly string[], answers: readonly string[]) =>
  questions.flatMap((q, i) => (answers[i]?.trim() ? [`${q}\n${answers[i].trim()}`] : [])).join('\n\n');
