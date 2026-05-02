export type LyricsStyleId = 'apple' | 'minimal' | 'karaoke';

export type BackgroundMode = 'upload-image' | 'aceternity' | 'random-animated';

export type ProjectStatus = 'draft' | 'ready' | 'processing' | 'completed' | 'failed';

export type JobKind = 'preview' | 'final';

export type JobStatus = 'idle' | 'queued' | 'running' | 'completed' | 'failed';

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
  animatedPreset: 'aceternity' | 'aurora' | 'sunset-drift' | null;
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
