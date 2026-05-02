import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

import { prepareLyricData } from '../lib/prepare-lyric-data';
import { STYLE_PRESETS } from '../lib/style-presets';
import type { BackgroundConfig, LyricLine, LyricsStyleId, RenderInputProps, WordTiming } from '../lib/types';
import { BackgroundGradientAnimation } from './BackgroundGradientAnimation';

const DESIGN_WIDTH = 1920;
const VIEWPORT_HEIGHT = 1080;
const LETTER_WIDTH_FACTOR = 0.57;
const GAP_LETTER_WIDTH_FACTOR = 0.64;
const SCROLL_EASING = Easing.bezier(0.22, 1, 0.36, 1);
const EMPHASIS_EASING = Easing.bezier(0.24, 0.84, 0.23, 1);
const DESIGN_HEIGHT = 1080;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const getFocusIndex = (lines: LyricLine[], frame: number) => {
  let index = 0;

  for (let i = 0; i < lines.length; i += 1) {
    if (frame >= lines[i].startFrame - 8) {
      index = i;
      continue;
    }

    break;
  }

  return index;
};

const getFocusY = (lines: LyricLine[], frame: number, focusIndex: number) => {
  const current = lines[focusIndex];
  const next = lines[focusIndex + 1];

  if (!current || !next) {
    return current ? current.layoutY ?? 0 : 0;
  }

  const lineGap = Math.max(0, next.startFrame - current.endFrame);
  const travelStart = Math.max(current.startFrame, current.endFrame - 12);
  const travelEnd = next.startFrame + Math.min(28, Math.max(16, lineGap * 0.45));
  const progress = interpolate(frame, [travelStart, travelEnd], [0, 1], {
    easing: SCROLL_EASING,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return interpolate(progress, [0, 1], [current.layoutY ?? 0, next.layoutY ?? 0]);
};

const getWordProgress = (frame: number, word: WordTiming) => {
  return interpolate(frame, [word.startFrame, word.endFrame], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
};

const getLineActivation = (frame: number, line: LyricLine) => {
  return interpolate(frame, [line.startFrame - 10, line.startFrame + 14], [0, 1], {
    easing: EMPHASIS_EASING,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
};

const getLineOpacity = (distance: number, isGapLine: boolean) => {
  const baseOpacity = interpolate(distance, [0, 0.95, 1.95, 3.15, 4.8], [1, 0.88, 0.56, 0.18, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return isGapLine ? baseOpacity * 0.9 : baseOpacity;
};

const getLineScale = (distance: number, isActiveLine: boolean) => {
  return interpolate(distance, [0, 2.4, 4.8], [isActiveLine ? 1.012 : 1, 0.986, 0.964], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
};

const estimateLineWidth = (line: LyricLine, fontSize: number) => {
  const factor = line.kind === 'gap' ? GAP_LETTER_WIDTH_FACTOR : LETTER_WIDTH_FACTOR;
  return line.text.length * fontSize * factor;
};

const getLineFontSize = (line: LyricLine, styleId: LyricsStyleId) => {
  const preset = STYLE_PRESETS[styleId];
  const targetWidth = line.kind === 'gap' ? preset.gapFitWidth : preset.lineFitWidth;
  const baseSize = line.kind === 'gap' ? preset.gapFontSize : preset.baseFontSize;
  const minSize = line.kind === 'gap' ? preset.gapFontSize : preset.minLineFontSize;
  const estimatedWidth = estimateLineWidth(line, baseSize);

  if (estimatedWidth <= targetWidth) {
    return baseSize;
  }

  const fittedSize = Math.floor((targetWidth / estimatedWidth) * baseSize);
  return Math.max(minSize, fittedSize);
};

type BackgroundProps = {
  background: BackgroundConfig;
  backgroundImageFileName: string | null;
};

const Background: React.FC<BackgroundProps> = ({ background, backgroundImageFileName }) => {
  if (background.mode === 'upload-image' && backgroundImageFileName) {
    return (
      <AbsoluteFill>
        <Img
          src={staticFile(backgroundImageFileName)}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </AbsoluteFill>
    );
  }

  if (background.mode === 'aceternity' || background.animatedPreset === 'aceternity') {
    return <BackgroundGradientAnimation />;
  }

  if (background.animatedPreset === 'sunset-drift') {
    return (
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at 70% 68%, rgba(255,185,76,0.28) 0%, rgba(255,185,76,0.08) 18%, rgba(255,185,76,0) 42%), linear-gradient(180deg, rgb(22, 10, 28) 0%, rgb(73, 25, 52) 36%, rgb(168, 58, 62) 70%, rgb(245, 132, 78) 100%)',
        }}
      />
    );
  }

  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(circle at 24% 18%, rgba(120,150,255,0.22) 0%, rgba(120,150,255,0.04) 18%, rgba(120,150,255,0) 42%), radial-gradient(circle at 82% 26%, rgba(255,80,150,0.22) 0%, rgba(255,80,150,0.06) 18%, rgba(255,80,150,0) 42%), linear-gradient(180deg, rgb(5, 10, 24) 0%, rgb(15, 28, 59) 40%, rgb(14, 18, 46) 100%)',
      }}
    />
  );
};

type LyricWordProps = {
  word: WordTiming;
  isRevealLine: boolean;
  isLast: boolean;
  frame: number;
  isGapLine: boolean;
  styleId: LyricsStyleId;
};

const LyricWord: React.FC<LyricWordProps> = ({ word, isRevealLine, isLast, frame, isGapLine, styleId }) => {
  const preset = STYLE_PRESETS[styleId];
  const progress = isRevealLine ? getWordProgress(frame, word) : 0;
  const baseColor = isGapLine ? 'rgba(255, 255, 255, 0.18)' : isRevealLine ? 'rgba(255, 255, 255, 0.34)' : 'rgba(255, 255, 255, 0.2)';
  const activeColor = isGapLine ? preset.activeGapColor : 'rgba(255, 255, 255, 0.99)';
  const marginRight = isLast ? 0 : isGapLine ? '0.18em' : '0.28em';

  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-block',
        marginRight,
        paddingBottom: '0.04em',
        verticalAlign: 'top',
      }}
    >
      <span style={{ color: baseColor }}>{word.text}</span>
      {isRevealLine ? (
        <span
          style={{
            position: 'absolute',
            inset: 0,
            width: `${clamp(progress * 100, 0, 100)}%`,
            overflow: 'hidden',
            whiteSpace: 'nowrap',
            color: activeColor,
            textShadow: isGapLine ? '0 0 14px rgba(255,255,255,0.12)' : '0 0 18px rgba(255,255,255,0.16)',
          }}
        >
          {word.text}
        </span>
      ) : null}
    </span>
  );
};

type LyricLineProps = {
  focusIndex: number;
  focusY: number;
  frame: number;
  line: LyricLine;
  viewportHeight: number;
  styleId: LyricsStyleId;
};

const LyricLineView: React.FC<LyricLineProps> = ({ focusIndex, focusY, frame, line, viewportHeight, styleId }) => {
  const preset = STYLE_PRESETS[styleId];
  const y = (line.layoutY ?? 0) - focusY + preset.focusY;
  const normalizedDistance = Math.abs(y - preset.focusY) / preset.lineDistance;
  const isFocusLine = line.layoutIndex === focusIndex;
  const isRevealLine = isFocusLine && frame >= line.startFrame - 2 && frame <= line.endFrame + 18;
  const activation = getLineActivation(frame, line);
  const fontSize = getLineFontSize(line, styleId);
  const opacity = getLineOpacity(normalizedDistance, line.kind === 'gap');
  const lineScale = getLineScale(normalizedDistance, isFocusLine);
  const x = interpolate(normalizedDistance, [0, 1.4, 4.5], [0, 18, 42], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const weight = interpolate(activation, [0, 1], [700, 760], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const textAlpha = interpolate(activation, [0, 1], preset.activeTextAlpha, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  if (y < -120 || y > viewportHeight + 120 || opacity <= 0.01) {
    return null;
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: preset.scrollerLeft,
        right: preset.scrollerRight,
        top: y,
        overflow: 'visible',
        opacity,
        transform: `translate3d(${x}px, -50%, 0) scale(${lineScale})`,
        transformOrigin: 'left center',
      }}
    >
      <div
        style={{
          position: 'relative',
          fontFamily: preset.fontStack,
          fontSize,
          fontWeight: line.kind === 'gap' ? 640 : Math.round(weight),
          letterSpacing: line.kind === 'gap' ? '0.12em' : '-0.05em',
          lineHeight: 1,
          whiteSpace: 'nowrap',
          maxWidth: line.kind === 'gap' ? preset.gapFitWidth : preset.lineFitWidth,
          overflow: 'visible',
          color: line.kind === 'gap' ? preset.inactiveGapColor : `rgba(255, 255, 255, ${textAlpha.toFixed(3)})`,
          textShadow: isFocusLine ? preset.activeGlow : 'none',
          WebkitFontSmoothing: 'antialiased',
        }}
      >
        {line.words.map((word, index) => (
          <LyricWord
            key={`${line.id}-${word.text}-${index}`}
            frame={frame}
            isGapLine={line.kind === 'gap'}
            isLast={index === line.words.length - 1}
            isRevealLine={isRevealLine}
            styleId={styleId}
            word={word}
          />
        ))}
      </div>
    </div>
  );
};

export const LyricVideo: React.FC<RenderInputProps> = ({ lyricData, lyricsStyle, background }) => {
  const prepared = prepareLyricData(lyricData);
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const resolvedWidth = width || DESIGN_WIDTH;
  const resolvedHeight = height || VIEWPORT_HEIGHT;
  const stageScale = Math.min(resolvedWidth / DESIGN_WIDTH, resolvedHeight / DESIGN_HEIGHT);
  const stageWidth = DESIGN_WIDTH * stageScale;
  const stageHeight = DESIGN_HEIGHT * stageScale;
  const lines = prepared.lines;
  const focusIndex = getFocusIndex(lines, frame);
  const focusY = getFocusY(lines, frame, focusIndex);

  return (
    <AbsoluteFill
      style={{
        overflow: 'hidden',
        background: '#04070f',
      }}
    >
      <Audio src={staticFile(prepared.audioFileName)} />
      <Background background={background} backgroundImageFileName={background.uploadedImageFileName} />

      <div
        style={{
          position: 'absolute',
          left: (resolvedWidth - stageWidth) / 2,
          top: (resolvedHeight - stageHeight) / 2,
          width: stageWidth,
          height: stageHeight,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: DESIGN_WIDTH,
            height: DESIGN_HEIGHT,
            overflow: 'hidden',
            transform: `scale(${stageScale})`,
            transformOrigin: 'top left',
          }}
        >
          {lines.map((line) => (
            <LyricLineView
              key={line.id}
              focusIndex={focusIndex}
              focusY={focusY}
              frame={frame}
              line={line}
              styleId={lyricsStyle}
              viewportHeight={DESIGN_HEIGHT}
            />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
