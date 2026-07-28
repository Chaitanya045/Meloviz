import path from 'node:path';
import { promisify } from 'node:util';
import { execFile as execFileCallback } from 'node:child_process';

import type { LyricData, ProjectRecord } from '../types';
import { DEFAULT_FPS } from '../constants';
import { getAssetPath, getDataDir, getDataPath, setProjectLyricData, updateProject } from './projects';
import { ensureDir, readJson } from './fs';
import { resolvePythonExecutable } from './runtime';

const execFile = promisify(execFileCallback);

export const generateLyricsForProject = async (project: ProjectRecord) => {
  const audioPath = getAssetPath(project.id, project.assets.audioFileName);
  if (!audioPath) {
    throw new Error('Audio file is required before generating lyrics.');
  }

  const dataDir = getDataDir(project.id);
  await ensureDir(dataDir);

  const outputFileName = 'lyric-data.json';
  const transcriptFileName = 'transcript.json';
  const outputPath = path.join(dataDir, outputFileName);
  const transcriptPath = path.join(dataDir, transcriptFileName);
  const lyricsPath = getAssetPath(project.id, project.assets.lyricsFileName);
  const scriptPath = path.join(process.cwd(), 'scripts', 'generate_lyric_data.py');

  const args = [
    scriptPath,
    '--audio',
    audioPath,
    '--output',
    outputPath,
    '--transcript',
    transcriptPath,
    '--fps',
    String(DEFAULT_FPS),
    '--title',
    project.title,
  ];

  if (lyricsPath) {
    args.push('--lyrics', lyricsPath);
  }

  const python = await resolvePythonExecutable();
  await execFile(python, args, {
    cwd: process.cwd(),
    maxBuffer: 1024 * 1024 * 32,
  });

  const lyricData = await readJson<LyricData & {lyricsSource?: ProjectRecord['lyricsSource']}>(outputPath);

  await updateProject(project.id, (current) => ({
    ...current,
    hasLyricsFile: Boolean(current.assets.lyricsFileName),
    assets: {
      ...current.assets,
      generatedDataFileName: outputFileName,
      transcriptFileName,
    },
  }));

  return setProjectLyricData(project.id, lyricData, lyricData.lyricsSource ?? (lyricsPath ? 'uploaded' : 'transcribed'));
};

export const getStoredLyricData = async (project: ProjectRecord) => {
  const dataPath = getDataPath(project.id, project.assets.generatedDataFileName);
  if (!dataPath) {
    return null;
  }

  return readJson<LyricData>(dataPath);
};
