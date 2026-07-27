export const LYRICS_STYLE_IDS = ['apple', 'minimal', 'karaoke'] as const;
export const BACKGROUND_MODES = ['upload-image', 'aceternity', 'random-animated'] as const;
export const ANIMATED_PRESET_IDS = ['aceternity', 'aurora', 'sunset-drift'] as const;
export const PROJECT_STATUSES = ['draft', 'ready', 'processing', 'completed', 'failed'] as const;
export const JOB_KINDS = ['preview', 'final'] as const;
export const JOB_STATUSES = ['idle', 'queued', 'running', 'completed', 'failed'] as const;

export type LyricsStyleId = (typeof LYRICS_STYLE_IDS)[number];
export type BackgroundMode = (typeof BACKGROUND_MODES)[number];
export type AnimatedPresetId = (typeof ANIMATED_PRESET_IDS)[number];
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];
export type JobKind = (typeof JOB_KINDS)[number];
export type JobStatus = (typeof JOB_STATUSES)[number];

export type WordTiming = {
  text: string;
  start: number;
  end: number;
  startFrame: number;
  endFrame: number;
};

export type LyricLine = {
  id?: string;
  kind?: 'lyric' | 'gap';
  text: string;
  group: number;
  confidence: number;
  start: number;
  end: number;
  startFrame: number;
  endFrame: number;
  words: WordTiming[];
  layoutY?: number;
  layoutIndex?: number;
};

export type LyricData = {
  title: string;
  audioFileName: string;
  fps: number;
  durationInFrames: number;
  durationInSeconds: number;
  lines: LyricLine[];
};

export type BackgroundConfig = {
  mode: BackgroundMode;
  uploadedImageFileName: string | null;
  animatedPreset: AnimatedPresetId | null;
};

export type ProjectAssets = {
  audioFileName: string | null;
  lyricsFileName: string | null;
  backgroundImageFileName: string | null;
  generatedLyricsFileName: string | null;
  generatedDataFileName: string | null;
  transcriptFileName: string | null;
};

export type ExportArtifact = {
  fileName: string | null;
  relativePath: string | null;
  width: number;
  height: number;
  codec: 'h264';
  createdAt: string | null;
};

export type RenderJob = {
  kind: JobKind;
  status: JobStatus;
  startedAt: string | null;
  finishedAt: string | null;
  error: string | null;
};

export type ProjectRecord = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  status: ProjectStatus;
  hasLyricsFile: boolean;
  lyricsSource: 'uploaded' | 'transcribed';
  lyricsStyle: LyricsStyleId;
  background: BackgroundConfig;
  assets: ProjectAssets;
  lyricData: LyricData | null;
  preview: ExportArtifact;
  final: ExportArtifact;
  jobs: Record<JobKind, RenderJob>;
};

export type ProjectCreateInput = {
  title: string;
  lyricsStyle: LyricsStyleId;
  backgroundMode: BackgroundMode;
  animatedPreset: BackgroundConfig['animatedPreset'];
};

export type RenderInputProps = {
  lyricData: LyricData;
  lyricsStyle: LyricsStyleId;
  background: BackgroundConfig;
  output: {
    width: number;
    height: number;
  };
};
