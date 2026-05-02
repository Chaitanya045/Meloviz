import { FINAL_HEIGHT, FINAL_WIDTH, PREVIEW_HEIGHT, PREVIEW_WIDTH } from '../constants';
import type { JobKind } from '../types';

export const getRenderDimensions = (kind: JobKind) => {
  if (kind === 'preview') {
    return {
      width: PREVIEW_WIDTH,
      height: PREVIEW_HEIGHT,
    };
  }

  return {
    width: FINAL_WIDTH,
    height: FINAL_HEIGHT,
  };
};
