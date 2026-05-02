import path from 'node:path';
import { promisify } from 'node:util';
import { execFile as execFileCallback } from 'node:child_process';

import type { JobKind } from '../types';
import { DEFAULT_FPS, FINAL_OUT_NAME, PREVIEW_OUT_NAME } from '../constants';
import {
  copyArtifactToPublic,
  getFinalOutputPath,
  getPreviewOutputPath,
  getRelativePublicAssetPath,
  readProject,
  setJobState,
  setRenderArtifact,
} from './projects';
import { getRenderDimensions } from './render-config';
import { generateLyricsForProject } from './lyric-generation';
import { ensureDir, writeJson } from './fs';

const execFile = promisify(execFileCallback);

const PREVIEW_SECONDS = 30;

const isActiveJobStatus = (status: string) => status === 'queued' || status === 'running';
const getOtherJobKind = (kind: JobKind): JobKind => (kind === 'preview' ? 'final' : 'preview');

export const runProjectRenderJob = async (projectId: string, kind: JobKind) => {
  const project = await readProject(projectId);
  if (!project) {
    throw new Error(`Project not found: ${projectId}`);
  }

  const otherKind = getOtherJobKind(kind);
  if (isActiveJobStatus(project.jobs[otherKind].status)) {
    throw new Error(`${otherKind === 'preview' ? 'Preview' : 'Final'} render already in progress for this project.`);
  }

  await setJobState(projectId, kind, 'running');

  try {
    const hydratedProject = project.lyricData ? project : await generateLyricsForProject(project);
    const dimensions = getRenderDimensions(kind);
    const propsFilePath = path.join(process.cwd(), 'storage', 'projects', projectId, `${kind}-props.json`);
    await ensureDir(path.dirname(propsFilePath));
    await writeJson(propsFilePath, {
      lyricData: hydratedProject.lyricData
        ? {
            ...hydratedProject.lyricData,
            audioFileName: hydratedProject.assets.audioFileName
              ? getRelativePublicAssetPath(projectId, hydratedProject.assets.audioFileName).replace(/^\//, '')
              : hydratedProject.lyricData.audioFileName,
          }
        : hydratedProject.lyricData,
      lyricsStyle: hydratedProject.lyricsStyle,
      background: {
        ...hydratedProject.background,
        uploadedImageFileName: hydratedProject.assets.backgroundImageFileName
          ? getRelativePublicAssetPath(projectId, hydratedProject.assets.backgroundImageFileName).replace(/^\//, '')
          : null,
      },
      output: dimensions,
    });

    const outputPath = kind === 'preview' ? getPreviewOutputPath(projectId) : getFinalOutputPath(projectId);
    const outputName = kind === 'preview' ? PREVIEW_OUT_NAME : FINAL_OUT_NAME;
    const previewEndFrame = Math.max(
      0,
      Math.min(hydratedProject.lyricData?.durationInFrames ?? DEFAULT_FPS * PREVIEW_SECONDS, DEFAULT_FPS * PREVIEW_SECONDS) - 1
    );
    const frameRange = kind === 'preview' ? `0-${previewEndFrame}` : null;

    await execFile(
      'npx',
      [
        'remotion',
        'render',
        'src/remotion/index.ts',
        'LyricVideo',
        outputPath,
        '--codec',
        'h264',
        '--audio-codec',
        'aac',
        '--concurrency',
        '1',
        '--width',
        String(dimensions.width),
        '--height',
        String(dimensions.height),
        `--props=${propsFilePath}`,
        `--public-dir=${path.join(process.cwd(), 'public')}`,
        ...(frameRange ? [`--frames=${frameRange}`] : []),
      ],
      {
        cwd: process.cwd(),
        maxBuffer: 1024 * 1024 * 32,
      }
    );

    await copyArtifactToPublic(projectId, outputPath, outputName);
    await setRenderArtifact(projectId, kind, outputName);
    return readProject(projectId);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await setJobState(projectId, kind, 'failed', message);
    throw error;
  }
};

export const queueProjectRenderJob = async (projectId: string, kind: JobKind) => {
  const project = await readProject(projectId);
  if (!project) {
    throw new Error(`Project not found: ${projectId}`);
  }

  if (isActiveJobStatus(project.jobs[kind].status)) {
    return project;
  }

  const otherKind = getOtherJobKind(kind);
  if (isActiveJobStatus(project.jobs[otherKind].status)) {
    throw new Error(`${otherKind === 'preview' ? 'Preview' : 'Final'} render already in progress for this project.`);
  }

  await setJobState(projectId, kind, 'queued');

  const { spawn } = await import('node:child_process');
  const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const child = spawn(npmCommand, ['run', 'job', '--', projectId, kind], {
    cwd: process.cwd(),
    detached: true,
    stdio: 'ignore',
  });

  child.once('error', async (error) => {
    await setJobState(projectId, kind, 'failed', error.message);
  });

  child.unref();

  return readProject(projectId);
};
