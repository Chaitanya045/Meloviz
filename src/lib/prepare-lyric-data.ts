import type { LyricData, LyricLine, WordTiming } from './types';

const GAP_THRESHOLD_SECONDS = 2.8;
const MIN_GAP_LINE_DURATION = 1.0;
const LINE_STEP = 138;
const GAP_STEP = 112;
const STANZA_GAP = 40;

const toFrame = (seconds: number, fps: number) => Math.max(0, Math.round(seconds * fps));

const splitWords = (text: string) => {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean);
};

const getWordWeight = (word: string) => {
  if (word === '.') {
    return 1;
  }

  const clean = word.replace(/[^A-Za-z0-9']/g, '');
  const base = Math.max(clean.length, 1);
  const punctuationBonus = /[,.!?]+$/.test(word) ? 0.45 : 0;
  const ellipsisBonus = /\.{2,}$/.test(word) ? 0.9 : 0;

  return base + punctuationBonus + ellipsisBonus;
};

const distributeWordsAcrossLine = ({text, start, end, fps}: {text: string; start: number; end: number; fps: number}) => {
  const words = splitWords(text);
  const duration = Math.max(end - start, 0.45);

  if (words.length === 0) {
    return [];
  }

  const gapWeight = words.length > 1 ? 0.22 : 0;
  const weights = words.map((word) => getWordWeight(word));
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0) + gapWeight * (words.length - 1);
  const secondPerWeight = duration / totalWeight;
  let cursor = start;

  return words.map((word, index) => {
    const wordStart = cursor;
    const gapAfter = index === words.length - 1 ? 0 : gapWeight * secondPerWeight;
    const resolvedEnd = index === words.length - 1 ? end : Math.min(end, wordStart + weights[index] * secondPerWeight);
    cursor = resolvedEnd + gapAfter;

    return {
      text: word,
      start: Number(wordStart.toFixed(3)),
      end: Number(Math.max(resolvedEnd, wordStart + 0.06).toFixed(3)),
      startFrame: toFrame(wordStart, fps),
      endFrame: Math.max(toFrame(wordStart, fps) + 1, toFrame(resolvedEnd, fps)),
    } satisfies WordTiming;
  });
};

const createGapLine = ({start, end, fps, group, id}: {start: number; end: number; fps: number; group: number; id: string}) => {
  const safeEnd = Math.max(end, start + MIN_GAP_LINE_DURATION);
  const total = safeEnd - start;
  const third = total / 3;
  const words = ['.', '.', '.'].map((dot, index) => {
    const wordStart = start + third * index;
    const wordEnd = index === 2 ? safeEnd : start + third * (index + 1);

    return {
      text: dot,
      start: Number(wordStart.toFixed(3)),
      end: Number(wordEnd.toFixed(3)),
      startFrame: toFrame(wordStart, fps),
      endFrame: Math.max(toFrame(wordStart, fps) + 1, toFrame(wordEnd, fps)),
    } satisfies WordTiming;
  });

  return {
    id,
    kind: 'gap',
    text: '...',
    group,
    confidence: 1,
    start: Number(start.toFixed(3)),
    end: Number(safeEnd.toFixed(3)),
    startFrame: toFrame(start, fps),
    endFrame: Math.max(toFrame(start, fps) + 1, toFrame(safeEnd, fps)),
    words,
  } satisfies LyricLine;
};

const enrichLine = (line: LyricLine, fps: number, id: string) => {
  const words = Array.isArray(line.words) && line.words.length > 0
    ? line.words.map((word) => ({
        ...word,
        startFrame: word.startFrame ?? toFrame(word.start, fps),
        endFrame: word.endFrame ?? Math.max(toFrame(word.start, fps) + 1, toFrame(word.end, fps)),
      }))
    : distributeWordsAcrossLine({
        text: line.text,
        start: line.start,
        end: line.end,
        fps,
      });

  return {
    ...line,
    id,
    kind: line.kind ?? 'lyric',
    startFrame: line.startFrame ?? toFrame(line.start, fps),
    endFrame: line.endFrame ?? Math.max(toFrame(line.start, fps) + 1, toFrame(line.end, fps)),
    words,
  } satisfies LyricLine;
};

const insertGapLines = ({lines, durationInSeconds, fps}: {lines: LyricLine[]; durationInSeconds: number; fps: number}) => {
  const prepared: LyricLine[] = [];
  let id = 0;

  if (lines.length > 0 && lines[0].start >= GAP_THRESHOLD_SECONDS) {
    prepared.push(
      createGapLine({
        start: 0.35,
        end: Math.max(0.35 + MIN_GAP_LINE_DURATION, lines[0].start - 0.28),
        fps,
        group: -1,
        id: `gap-${id++}`,
      })
    );
  }

  lines.forEach((line, index) => {
    prepared.push(enrichLine(line, fps, `line-${id++}`));
    const next = lines[index + 1];

    if (!next) {
      return;
    }

    const gap = next.start - line.end;
    if (gap < GAP_THRESHOLD_SECONDS) {
      return;
    }

    const padding = Math.min(0.32, gap * 0.16);
    const gapStart = line.end + padding;
    const gapEnd = next.start - padding;

    if (gapEnd - gapStart < MIN_GAP_LINE_DURATION) {
      return;
    }

    prepared.push(
      createGapLine({
        start: gapStart,
        end: gapEnd,
        fps,
        group: line.group,
        id: `gap-${id++}`,
      })
    );
  });

  const last = lines[lines.length - 1];
  if (last && durationInSeconds - last.end >= GAP_THRESHOLD_SECONDS) {
    prepared.push(
      createGapLine({
        start: last.end + 0.28,
        end: Math.max(last.end + 1.4, durationInSeconds - 0.3),
        fps,
        group: last.group,
        id: `gap-${id++}`,
      })
    );
  }

  return prepared;
};

const addLayout = (lines: LyricLine[]) => {
  let cursorY = 0;

  return lines.map((line, index) => {
    if (index > 0) {
      const previous = lines[index - 1];
      const stanzaGap =
        line.kind === 'lyric' && previous.kind === 'lyric' && line.group !== previous.group ? STANZA_GAP : 0;

      cursorY += (line.kind === 'gap' || previous.kind === 'gap' ? GAP_STEP : LINE_STEP) + stanzaGap;
    }

    return {
      ...line,
      layoutY: cursorY,
      layoutIndex: index,
    } satisfies LyricLine;
  });
};

export const prepareLyricData = (rawLyricData: LyricData): LyricData => {
  const preparedLines = addLayout(
    insertGapLines({
      lines: rawLyricData.lines,
      durationInSeconds: rawLyricData.durationInSeconds,
      fps: rawLyricData.fps,
    })
  );

  return {
    ...rawLyricData,
    lines: preparedLines,
  };
};
