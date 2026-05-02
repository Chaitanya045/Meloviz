import type { BackgroundConfig, LyricsStyleId } from './types';

export const APP_NAME = 'Meloviz';
export const STORAGE_ROOT = 'storage/projects';
export const PUBLIC_RUNTIME_ROOT = 'public/runtime/projects';
export const DEFAULT_FPS = 30;
export const PREVIEW_WIDTH = 1280;
export const PREVIEW_HEIGHT = 720;
export const FINAL_WIDTH = 1920;
export const FINAL_HEIGHT = 1080;
export const PREVIEW_CODEC = 'h264';
export const FINAL_CODEC = 'h264';
export const PREVIEW_OUT_NAME = 'preview.mp4';
export const FINAL_OUT_NAME = 'final.mp4';

export const LYRICS_STYLE_OPTIONS: Array<{id: LyricsStyleId; label: string; description: string}> = [
  {
    id: 'apple',
    label: 'Apple Music',
    description: 'Large cinematic lyrics with smooth scrolling and word reveal.',
  },
  {
    id: 'minimal',
    label: 'Minimal',
    description: 'Cleaner typography and softer emphasis.',
  },
  {
    id: 'karaoke',
    label: 'Bold Karaoke',
    description: 'More contrast and stronger active-line focus.',
  },
];

export const BACKGROUND_OPTIONS: Array<{
  id: BackgroundConfig['mode'];
  label: string;
  description: string;
}> = [
  {
    id: 'upload-image',
    label: 'Upload image',
    description: 'Use your own still image as the full video background.',
  },
  {
    id: 'aceternity',
    label: 'Aceternity animated',
    description: 'Use the animated gradient background preset.',
  },
  {
    id: 'random-animated',
    label: 'Random animated',
    description: 'Choose a random animated preset for quick iteration.',
  },
];
