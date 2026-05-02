import type { LyricsStyleId } from './types';

export type VisualPreset = {
  fontStack: string;
  baseFontSize: number;
  gapFontSize: number;
  minLineFontSize: number;
  lineFitWidth: number;
  gapFitWidth: number;
  lineDistance: number;
  scrollerLeft: number;
  scrollerRight: number;
  focusY: number;
  activeTextAlpha: [number, number];
  inactiveGapColor: string;
  activeGapColor: string;
  activeGlow: string;
};

const sharedFontStack =
  '"SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';

export const STYLE_PRESETS: Record<LyricsStyleId, VisualPreset> = {
  apple: {
    fontStack: sharedFontStack,
    baseFontSize: 92,
    gapFontSize: 60,
    minLineFontSize: 68,
    lineFitWidth: 1460,
    gapFitWidth: 500,
    lineDistance: 138,
    scrollerLeft: 124,
    scrollerRight: 144,
    focusY: 496,
    activeTextAlpha: [0.24, 0.4],
    inactiveGapColor: 'rgba(255, 255, 255, 0.2)',
    activeGapColor: 'rgba(255, 255, 255, 0.84)',
    activeGlow: '0 0 16px rgba(255, 255, 255, 0.045)',
  },
  minimal: {
    fontStack: sharedFontStack,
    baseFontSize: 84,
    gapFontSize: 56,
    minLineFontSize: 64,
    lineFitWidth: 1440,
    gapFitWidth: 480,
    lineDistance: 130,
    scrollerLeft: 116,
    scrollerRight: 160,
    focusY: 508,
    activeTextAlpha: [0.2, 0.36],
    inactiveGapColor: 'rgba(255, 255, 255, 0.16)',
    activeGapColor: 'rgba(255, 255, 255, 0.76)',
    activeGlow: 'none',
  },
  karaoke: {
    fontStack: sharedFontStack,
    baseFontSize: 98,
    gapFontSize: 62,
    minLineFontSize: 72,
    lineFitWidth: 1500,
    gapFitWidth: 520,
    lineDistance: 142,
    scrollerLeft: 110,
    scrollerRight: 120,
    focusY: 500,
    activeTextAlpha: [0.28, 0.48],
    inactiveGapColor: 'rgba(255, 255, 255, 0.24)',
    activeGapColor: 'rgba(255, 255, 255, 0.92)',
    activeGlow: '0 0 24px rgba(255, 255, 255, 0.08)',
  },
};
