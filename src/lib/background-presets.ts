import type { BackgroundConfig } from './types';

export const RANDOM_ANIMATED_PRESETS: NonNullable<BackgroundConfig['animatedPreset']>[] = [
  'aceternity',
  'aurora',
  'sunset-drift',
];

export const pickRandomAnimatedPreset = (seed: string) => {
  const value = seed.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return RANDOM_ANIMATED_PRESETS[value % RANDOM_ANIMATED_PRESETS.length];
};
