import React from 'react';
import { Composition } from 'remotion';
import { z } from 'zod';

import { prepareLyricData } from '../lib/prepare-lyric-data';
import { DEFAULT_FPS, FINAL_HEIGHT, FINAL_WIDTH } from '../lib/constants';
import { ANIMATED_PRESET_IDS, BACKGROUND_MODES, LYRICS_STYLE_IDS } from '../lib/types';
import { LyricVideo } from './LyricVideo';
const wordSchema = z.object({
  text: z.string(),
  start: z.number(),
  end: z.number(),
  startFrame: z.number(),
  endFrame: z.number(),
});

const lineSchema = z.object({
  id: z.string().optional(),
  kind: z.enum(['lyric', 'gap']).optional(),
  text: z.string(),
  group: z.number(),
  confidence: z.number(),
  start: z.number(),
  end: z.number(),
  startFrame: z.number(),
  endFrame: z.number(),
  words: z.array(wordSchema),
});

const lyricDataSchema = z.object({
  title: z.string(),
  audioFileName: z.string(),
  fps: z.number(),
  durationInFrames: z.number(),
  durationInSeconds: z.number(),
  lines: z.array(lineSchema),
});

export const renderPropsSchema = z.object({
  lyricData: lyricDataSchema,
  lyricsStyle: z.enum(LYRICS_STYLE_IDS),
  background: z.object({
    mode: z.enum(BACKGROUND_MODES),
    uploadedImageFileName: z.string().nullable(),
    animatedPreset: z.enum(ANIMATED_PRESET_IDS).nullable(),
  }),
  output: z.object({
    width: z.number(),
    height: z.number(),
  }),
});

type CompositionInputProps = z.infer<typeof renderPropsSchema>;

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="LyricVideo"
      component={LyricVideo}
      schema={renderPropsSchema}
      width={FINAL_WIDTH}
      height={FINAL_HEIGHT}
      fps={DEFAULT_FPS}
      durationInFrames={300}
      defaultProps={{
        lyricData: {
          title: 'Untitled Song',
          audioFileName: 'placeholder.wav',
          fps: DEFAULT_FPS,
          durationInFrames: 300,
          durationInSeconds: 10,
          lines: [],
        },
        lyricsStyle: 'apple',
        background: {
          mode: 'aceternity',
          uploadedImageFileName: null,
          animatedPreset: 'aceternity',
        },
        output: {
          width: FINAL_WIDTH,
          height: FINAL_HEIGHT,
        },
      }}
      calculateMetadata={({ props }: {props: CompositionInputProps}) => {
        const prepared = prepareLyricData(props.lyricData);

        return {
          durationInFrames: prepared.durationInFrames,
          fps: prepared.fps,
          width: props.output.width,
          height: props.output.height,
        };
      }}
    />
  );
};
