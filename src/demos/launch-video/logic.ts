// Pure timing, layout, fit checks and frame(t) state for Pocket Prompter's launch film.

export type Ratio = '16:9' | '1:1' | '9:16';
export type ColourId = 'cobalt' | 'forest' | 'claret';

export type Palette = {
  id: ColourId;
  label: string;
  bg: string;
  surface: string;
  card: string;
  fg: string;
  muted: string;
  accent: string;
  inkOnAccent: string;
};

export type Decisions = {
  pace?: 'lengthen' | 'shorten';
  crop?: 'smaller' | 'lower';
  empty?: 'sample' | 'logo';
};

export type SceneId = 'hook' | 'speak' | 'pace' | 'close';

export type SceneTiming = {
  index: 0 | 1 | 2 | 3;
  id: SceneId;
  name: string;
  summary: string;
  start: number;
  duration: number;
  end: number;
};

export type FitCheck = {
  ratio: Ratio;
  fits: boolean;
  lines: string[];
  visibleLines: string[];
  croppedText: string;
  maxLines: number;
  charsPerLine: number;
};

export type StageLayout = {
  ratio: Ratio;
  width: number;
  height: number;
  pad: number;
  headlineSize: number;
  lineHeight: number;
  maxLines: number;
  charsPerLine: number;
  titleBoxY: number;
  titleBoxHeight: number;
  rigOffsetY: number;
  lines: string[];
  visibleLines: string[];
  croppedText: string;
  isCropped: boolean;
  palette: Palette;
};

export type NuanceChoice = {
  id: string;
  label: string;
};

export type Nuance = {
  kind: 'empty' | 'pace' | 'crop';
  title: string;
  text: string;
  choices: NuanceChoice[];
};

export type FrameState = {
  t: number;
  totalProgress: number;
  sceneIndex: 0 | 1 | 2 | 3;
  sceneId: SceneId;
  sceneName: string;
  sceneTime: number;
  sceneProgress: number;
  hook: {
    rigSlide: number;
    lensLock: number;
    readSweep: number;
  };
  speak: {
    scriptLines: readonly string[];
    scrollY: number;
    activeLine: number;
    lineFill: number;
    voiceLevel: number;
    postureShift: number;
  };
  pace: {
    phase: 'speaking' | 'paused' | 'resumed';
    statusText: string;
    scrollY: number;
    activeLine: number;
    bars: number[];
  };
  close: {
    cardScale: number;
    cardOpacity: number;
    detailOpacity: number;
  };
};

export type FilmPlan = {
  headline: string;
  activeHeadline: string;
  isEmptyHeadline: boolean;
  colour: ColourId;
  ratio: Ratio;
  reducedMotion: boolean;
  totalDuration: number;
  scenes: SceneTiming[];
  reading: {
    words: number;
    neededSeconds: number;
    baseSeconds: number;
    onScreenSeconds: number;
    fitsTime: boolean;
  };
  fits: Record<Ratio, FitCheck>;
  layout: StageLayout;
  nuances: Nuance[];
  frame: (t: number) => FrameState;
};

export const RATIOS: readonly Ratio[] = ['16:9', '1:1', '9:16'];

export const PALETTES: Record<ColourId, Palette> = {
  cobalt: {
    id: 'cobalt',
    label: 'Cobalt',
    bg: '#0f1d35',
    surface: '#192e52',
    card: '#f3f6fb',
    fg: '#f5f7fb',
    muted: '#a4b8d9',
    accent: '#5eead4',
    inkOnAccent: '#0f1d35',
  },
  forest: {
    id: 'forest',
    label: 'Forest',
    bg: '#13261e',
    surface: '#1e3a2e',
    card: '#f4f5ef',
    fg: '#f4f5ef',
    muted: '#a8c1b0',
    accent: '#ebd36d',
    inkOnAccent: '#13261e',
  },
  claret: {
    id: 'claret',
    label: 'Claret',
    bg: '#2b1422',
    surface: '#421f34',
    card: '#faf3f5',
    fg: '#faf3f5',
    muted: '#d2aec0',
    accent: '#9ad5ff',
    inkOnAccent: '#2b1422',
  },
};

export const COLOURS: readonly Palette[] = [PALETTES.cobalt, PALETTES.forest, PALETTES.claret];

export const BASE_DURATIONS = [3.0, 3.5, 3.0, 2.5] as const;
export const WORDS_PER_SECOND = 3;
export const READING_BUFFER_SECONDS = 0.5;
export const MAX_WORDS_IN_BASE_SCENE = 7;

export const sampleHeadline = 'Read your script clearly without looking down at notes';

export const SCRIPT_LINES = [
  'Welcome back to the channel.',
  'Today we test two small mics',
  'outside in crosswind traffic,',
  'so you hear the raw audio',
  'before spending a single dollar.',
] as const;

type RatioSpec = {
  width: number;
  height: number;
  pad: number;
  headlineSize: number;
  lineHeight: number;
  maxLines: number;
  charsPerLine: number;
  titleBoxY: number;
  titleBoxHeight: number;
};

const RATIO_SPECS: Record<Ratio, RatioSpec> = {
  '16:9': {
    width: 640,
    height: 360,
    pad: 40,
    headlineSize: 28,
    lineHeight: 35,
    maxLines: 3,
    charsPerLine: 32,
    titleBoxY: 62,
    titleBoxHeight: 112,
  },
  '1:1': {
    width: 440,
    height: 440,
    pad: 32,
    headlineSize: 24,
    lineHeight: 30,
    maxLines: 3,
    charsPerLine: 24,
    titleBoxY: 62,
    titleBoxHeight: 96,
  },
  '9:16': {
    width: 315,
    height: 560,
    pad: 24,
    headlineSize: 21,
    lineHeight: 27,
    maxLines: 2,
    charsPerLine: 18,
    titleBoxY: 64,
    titleBoxHeight: 58,
  },
};

export function roundTenths(n: number): number {
  return Math.round(n * 10) / 10;
}

export function formatSeconds(n: number): string {
  return `${roundTenths(n).toFixed(1)}s`;
}

export function splitWords(text: string): string[] {
  const clean = text.trim();
  return clean ? clean.split(/\s+/) : [];
}

export function readingSeconds(wordCount: number): number {
  if (wordCount <= 0) return 0;
  return roundTenths(wordCount / WORDS_PER_SECOND + READING_BUFFER_SECONDS);
}

export function shortenHeadline(text: string, maxWords: number = MAX_WORDS_IN_BASE_SCENE): string {
  const words = splitWords(text);
  if (words.length <= maxWords) return words.join(' ');
  return words
    .slice(0, maxWords)
    .join(' ')
    .replace(/[,:;]+$/, '');
}

export function wrapWords(text: string, charsPerLine: number): { lines: string[]; hadForcedBreak: boolean } {
  const words = splitWords(text);
  if (words.length === 0) return { lines: [], hadForcedBreak: false };

  const lines: string[] = [];
  let current = '';
  let hadForcedBreak = false;

  for (const word of words) {
    if (word.length > charsPerLine) {
      hadForcedBreak = true;
      if (current) {
        lines.push(current);
        current = '';
      }
      for (let i = 0; i < word.length; i += charsPerLine) {
        const piece = word.slice(i, i + charsPerLine);
        if (piece.length === charsPerLine || i + charsPerLine < word.length) {
          lines.push(piece);
        } else {
          current = piece;
        }
      }
      continue;
    }

    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= charsPerLine) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }

  if (current) lines.push(current);
  return { lines, hadForcedBreak };
}

export function checkFit(text: string, ratio: Ratio): FitCheck {
  const spec = RATIO_SPECS[ratio];
  const { lines, hadForcedBreak } = wrapWords(text, spec.charsPerLine);
  if (lines.length === 0) {
    return {
      ratio,
      fits: true,
      lines: [],
      visibleLines: [],
      croppedText: '',
      maxLines: spec.maxLines,
      charsPerLine: spec.charsPerLine,
    };
  }

  const fitsLineCount = lines.length <= spec.maxLines;
  const fits = fitsLineCount && !hadForcedBreak;
  const visibleLines = lines.slice(0, spec.maxLines);
  const overflowLines = lines.slice(spec.maxLines);
  const croppedText = overflowLines.length > 0
    ? overflowLines.join(' ')
    : hadForcedBreak
      ? lines.slice(1).join('')
      : '';

  return {
    ratio,
    fits,
    lines,
    visibleLines,
    croppedText,
    maxLines: spec.maxLines,
    charsPerLine: spec.charsPerLine,
  };
}

export function checkAllRatios(text: string): Record<Ratio, FitCheck> {
  return {
    '16:9': checkFit(text, '16:9'),
    '1:1': checkFit(text, '1:1'),
    '9:16': checkFit(text, '9:16'),
  };
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

function easeOutCubic(x: number): number {
  const p = clamp(x, 0, 1);
  return 1 - Math.pow(1 - p, 3);
}

function speechEnvelope(t: number): number {
  const wave =
    0.52 +
    0.26 * Math.sin(t * 7.4) +
    0.16 * Math.sin(t * 13.1 + 0.8) +
    0.1 * Math.cos(t * 4.3);
  return clamp(Number(wave.toFixed(3)), 0.14, 1);
}

function buildStageLayout(
  activeHeadline: string,
  ratio: Ratio,
  palette: Palette,
  cropDecision?: Decisions['crop'],
): StageLayout {
  const base = RATIO_SPECS[ratio];
  const rawFit = checkFit(activeHeadline, ratio);

  if (!rawFit.fits && cropDecision === 'smaller') {
    const maxAllowedHeight = base.height - base.titleBoxY - 134;
    const veryLong = activeHeadline.trim().length > 84;
    const scale = veryLong ? 0.58 : 0.72;
    const headlineSize = Math.max(12, Math.round(base.headlineSize * scale));
    const lineHeight = Math.round(headlineSize * 1.25);
    const charsPerLine = Math.round(base.charsPerLine / scale);
    const { lines } = wrapWords(activeHeadline, charsPerLine);
    const fitLines = Math.max(1, Math.floor((maxAllowedHeight - 6) / lineHeight));
    const maxLines = Math.min(fitLines, Math.max(base.maxLines + 2, lines.length));
    const visibleLines = lines.slice(0, maxLines);
    const croppedText = lines.slice(maxLines).join(' ');
    const titleBoxHeight = Math.min(maxAllowedHeight, Math.max(base.titleBoxHeight, visibleLines.length * lineHeight + 6));
    const extraHeight = Math.max(0, titleBoxHeight - base.titleBoxHeight);
    return {
      ratio,
      width: base.width,
      height: base.height,
      pad: base.pad,
      headlineSize,
      lineHeight,
      maxLines,
      charsPerLine,
      titleBoxY: base.titleBoxY,
      titleBoxHeight,
      rigOffsetY: extraHeight,
      lines,
      visibleLines,
      croppedText,
      isCropped: lines.length > maxLines,
      palette,
    };
  }

  if (!rawFit.fits && cropDecision === 'lower') {
    const maxAllowedHeight = base.height - base.titleBoxY - 134;
    const needsSlightStep = rawFit.lines.length > 4 || base.height <= 360;
    const headlineSize = needsSlightStep ? Math.max(14, Math.round(base.headlineSize * 0.76)) : base.headlineSize;
    const lineHeight = Math.round(headlineSize * 1.26);
    const charsPerLine = needsSlightStep ? Math.round(base.charsPerLine * 1.26) : base.charsPerLine;
    const { lines } = wrapWords(activeHeadline, charsPerLine);
    const fitLines = Math.max(1, Math.floor((maxAllowedHeight - 6) / lineHeight));
    const maxLines = Math.min(fitLines, Math.max(4, lines.length));
    const visibleLines = lines.slice(0, maxLines);
    const croppedText = lines.slice(maxLines).join(' ');
    const titleBoxHeight = Math.min(maxAllowedHeight, Math.max(base.titleBoxHeight, visibleLines.length * lineHeight + 6));
    const rigOffsetY = Math.max(0, titleBoxHeight - base.titleBoxHeight);
    return {
      ratio,
      width: base.width,
      height: base.height,
      pad: base.pad,
      headlineSize,
      lineHeight,
      maxLines,
      charsPerLine,
      titleBoxY: base.titleBoxY,
      titleBoxHeight,
      rigOffsetY,
      lines,
      visibleLines,
      croppedText,
      isCropped: lines.length > maxLines,
      palette,
    };
  }

  return {
    ratio,
    width: base.width,
    height: base.height,
    pad: base.pad,
    headlineSize: base.headlineSize,
    lineHeight: base.lineHeight,
    maxLines: base.maxLines,
    charsPerLine: base.charsPerLine,
    titleBoxY: base.titleBoxY,
    titleBoxHeight: base.titleBoxHeight,
    rigOffsetY: 0,
    lines: rawFit.lines,
    visibleLines: rawFit.visibleLines,
    croppedText: rawFit.croppedText,
    isCropped: !rawFit.fits,
    palette,
  };
}

export function cutFilm(input: {
  headline: string;
  colour?: ColourId;
  ratio?: Ratio;
  decisions?: Decisions;
  reducedMotion?: boolean;
}): FilmPlan {
  const colour: ColourId = input.colour ?? 'cobalt';
  const ratio: Ratio = input.ratio ?? '16:9';
  const decisions: Decisions = input.decisions ?? {};
  const reducedMotion = Boolean(input.reducedMotion);
  const palette = PALETTES[colour];

  const rawTrimmed = input.headline.trim();
  const isEmpty = rawTrimmed.length === 0;
  const rawWords = splitWords(rawTrimmed);
  const baseScene1 = BASE_DURATIONS[0];
  const rawNeeded = readingSeconds(rawWords.length);
  const rawFits = checkAllRatios(rawTrimmed);

  const nuances: Nuance[] = [];

  if (isEmpty) {
    nuances.push({
      kind: 'empty',
      title: 'Scene 1 has no headline',
      text: `The opening card is blank for ${formatSeconds(baseScene1)} before Scene 2 starts.`,
      choices: [
        { id: 'sample', label: 'Restore the sample headline' },
        { id: 'logo', label: 'Use Pocket Prompter title' },
      ],
    });
  } else {
    if (rawNeeded > baseScene1) {
      nuances.push({
        kind: 'pace',
        title: 'Headline needs more reading time',
        text: `At ${rawWords.length} words, viewers need ${formatSeconds(rawNeeded)} to read Scene 1. It is on screen for ${formatSeconds(baseScene1)}.`,
        choices: [
          { id: 'lengthen', label: `Lengthen Scene 1 to ${formatSeconds(rawNeeded)}` },
          { id: 'shorten', label: `Shorten to ${MAX_WORDS_IN_BASE_SCENE} words for ${formatSeconds(baseScene1)}` },
        ],
      });
    }

    if (!rawFits['9:16'].fits) {
      const otherCropped = !rawFits['1:1'].fits ? ' and 1:1' : '';
      const snippet = rawFits['9:16'].croppedText.length > 34
        ? `${rawFits['9:16'].croppedText.slice(0, 31)}…`
        : rawFits['9:16'].croppedText;
      nuances.push({
        kind: 'crop',
        title: 'Headline would be cropped at 9:16',
        text: `At 9:16${otherCropped}, “${snippet}” falls outside the phone title frame.`,
        choices: [
          { id: 'smaller', label: 'Use smaller type on 9:16' },
          { id: 'lower', label: 'Move the phone lower on 9:16' },
        ],
      });
    }
  }

  let activeHeadline = rawTrimmed;
  if (isEmpty) {
    if (decisions.empty === 'sample') activeHeadline = sampleHeadline;
    else if (decisions.empty === 'logo') activeHeadline = 'Pocket Prompter';
  } else if (decisions.pace === 'shorten' && rawWords.length > MAX_WORDS_IN_BASE_SCENE) {
    activeHeadline = shortenHeadline(rawTrimmed, MAX_WORDS_IN_BASE_SCENE);
  }

  const scene1Duration =
    !isEmpty && decisions.pace === 'lengthen' && rawNeeded > baseScene1
      ? rawNeeded
      : isEmpty && decisions.empty === 'sample'
        ? readingSeconds(splitWords(sampleHeadline).length)
        : baseScene1;

  const durations: [number, number, number, number] = [
    scene1Duration,
    BASE_DURATIONS[1],
    BASE_DURATIONS[2],
    BASE_DURATIONS[3],
  ];

  const meta: { id: SceneId; name: string; summary: string }[] = [
    { id: 'hook', name: 'Opening', summary: 'Headline and lens lock' },
    { id: 'speak', name: 'Prompter', summary: 'Script scrolls beside lens' },
    { id: 'pace', name: 'Voice pace', summary: 'Waits when speaker pauses' },
    { id: 'close', name: 'End card', summary: 'Pocket Prompter lockup' },
  ];

  let cursor = 0;
  const scenes: SceneTiming[] = durations.map((d, idx) => {
    const start = roundTenths(cursor);
    const end = roundTenths(cursor + d);
    cursor = end;
    return {
      index: idx as 0 | 1 | 2 | 3,
      id: meta[idx].id,
      name: meta[idx].name,
      summary: meta[idx].summary,
      start,
      duration: d,
      end,
    };
  });

  const totalDuration = scenes[3].end;
  const activeWords = splitWords(activeHeadline);
  const activeNeeded = readingSeconds(activeWords.length);
  const fits = isEmpty && activeHeadline ? checkAllRatios(activeHeadline) : rawFits;
  const layout = buildStageLayout(activeHeadline, ratio, palette, decisions.crop);

  const frame = (rawTime: number): FrameState => {
    const t = clamp(Number.isFinite(rawTime) ? rawTime : 0, 0, totalDuration);
    const totalProgress = totalDuration > 0 ? t / totalDuration : 0;

    let activeScene = scenes[3];
    for (let i = 0; i < 3; i += 1) {
      if (t < scenes[i].end) {
        activeScene = scenes[i];
        break;
      }
    }

    const sceneTime = clamp(t - activeScene.start, 0, activeScene.duration);
    const sceneProgress = activeScene.duration > 0 ? clamp(sceneTime / activeScene.duration, 0, 1) : 1;

    // Scene 1: rig glides into lens alignment while reading-speed sweep measures the headline.
    const hookSettle = reducedMotion ? 1 : easeOutCubic(sceneTime / 0.75);
    const readTarget = activeNeeded > 0 ? activeNeeded : activeScene.duration;
    const readSweep = reducedMotion
      ? activeNeeded <= scene1Duration ? 1 : clamp(scene1Duration / readTarget, 0, 1)
      : clamp((sceneTime + 0.15) / readTarget, 0, 1);

    // Scene 2: creator speaks while 5 script lines scroll steadily past the camera lens.
    const lineStep = 24;
    const s2Progress = activeScene.index === 1 ? sceneProgress : activeScene.index > 1 ? 1 : 0;
    const continuousLine = s2Progress * (SCRIPT_LINES.length - 1.15);
    const activeLine2 = clamp(Math.floor(continuousLine + 0.25), 0, SCRIPT_LINES.length - 1);
    const speakScrollY = reducedMotion ? activeLine2 * lineStep : Number((continuousLine * lineStep).toFixed(2));
    const lineFill = reducedMotion ? 1 : clamp((continuousLine - Math.floor(continuousLine)) * 1.25, 0.15, 1);
    const voice2 = activeScene.index === 1
      ? reducedMotion ? 0.68 : speechEnvelope(sceneTime)
      : 0.2;
    const postureShift = reducedMotion || activeScene.index !== 1
      ? 0
      : Number((Math.sin(sceneTime * 3.2) * 1.8).toFixed(2));

    // Scene 3: voice-paced scroll pauses cleanly during a breath between 1.05s and 1.95s.
    const s3Time = activeScene.index === 2 ? sceneTime : 0;
    const pauseStart = 1.05;
    const pauseEnd = 1.95;
    const phase: 'speaking' | 'paused' | 'resumed' =
      s3Time < pauseStart ? 'speaking' : s3Time < pauseEnd ? 'paused' : 'resumed';
    const speakingElapsed =
      phase === 'speaking'
        ? s3Time
        : phase === 'paused'
          ? pauseStart
          : pauseStart + (s3Time - pauseEnd);
    const maxSpeaking = pauseStart + (BASE_DURATIONS[2] - pauseEnd);
    const paceNorm = maxSpeaking > 0 ? clamp(speakingElapsed / maxSpeaking, 0, 1) : 0;
    const paceActiveLine = phase === 'speaking' ? 1 : phase === 'paused' ? 2 : 3;
    const paceScrollY = reducedMotion
      ? (paceActiveLine - 1) * lineStep
      : Number((paceNorm * 2 * lineStep).toFixed(2));
    const bars = [0, 1, 2, 3, 4, 5, 6].map((idx) => {
      if (phase === 'paused') return 0.16;
      if (reducedMotion) return [0.42, 0.74, 0.58, 0.86, 0.64, 0.78, 0.46][idx];
      const v = 0.34 + 0.42 * Math.abs(Math.sin(s3Time * 8.5 + idx * 0.85)) + 0.18 * Math.cos(s3Time * 5.1 - idx);
      return Number(clamp(v, 0.2, 0.98).toFixed(3));
    });

    // Scene 4: closing product card settles cleanly and holds on the final frame.
    const s4Time = activeScene.index === 3 ? sceneTime : 0;
    const cardSettle = reducedMotion ? 1 : easeOutCubic(s4Time / 0.5);
    const detailSettle = reducedMotion ? 1 : easeOutCubic(Math.max(0, s4Time - 0.18) / 0.45);

    return {
      t: Number(t.toFixed(3)),
      totalProgress: Number(totalProgress.toFixed(4)),
      sceneIndex: activeScene.index,
      sceneId: activeScene.id,
      sceneName: activeScene.name,
      sceneTime: Number(sceneTime.toFixed(3)),
      sceneProgress: Number(sceneProgress.toFixed(4)),
      hook: {
        rigSlide: Number(((1 - hookSettle) * 18).toFixed(2)),
        lensLock: Number(hookSettle.toFixed(3)),
        readSweep: Number(readSweep.toFixed(3)),
      },
      speak: {
        scriptLines: SCRIPT_LINES,
        scrollY: speakScrollY,
        activeLine: activeLine2,
        lineFill: Number(lineFill.toFixed(3)),
        voiceLevel: voice2,
        postureShift,
      },
      pace: {
        phase,
        statusText: phase === 'paused' ? 'Paused for breath' : 'Scrolling with voice · 175 wpm',
        scrollY: paceScrollY,
        activeLine: paceActiveLine,
        bars,
      },
      close: {
        cardScale: Number((0.95 + 0.05 * cardSettle).toFixed(4)),
        cardOpacity: Number((0.25 + 0.75 * cardSettle).toFixed(3)),
        detailOpacity: Number(detailSettle.toFixed(3)),
      },
    };
  };

  return {
    headline: input.headline,
    activeHeadline,
    isEmptyHeadline: isEmpty && !decisions.empty,
    colour,
    ratio,
    reducedMotion,
    totalDuration,
    scenes,
    reading: {
      words: rawWords.length,
      neededSeconds: rawNeeded,
      baseSeconds: baseScene1,
      onScreenSeconds: scene1Duration,
      fitsTime: isEmpty ? false : rawNeeded <= scene1Duration || decisions.pace === 'shorten',
    },
    fits,
    layout,
    nuances,
    frame,
  };
}
